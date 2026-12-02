// ═══════════════════════════════════════════════════════════
// NovelBlocks — Languages window: translating the novel with Ren'Py's
// system (game/tl/<language>/, src/translations.js). Lists the
// languages with their progress, edits the texts side by side with the
// original, checks which translations are old (their line changed),
// exports / imports a table for translators, asks the AI to translate,
// and writes game/languages_custom.rpy: the language selector of the
// game's Preferences, the language at start and a font per language.
// ═══════════════════════════════════════════════════════════

const T = window.Translations;
const LANG_FILE = 'languages_custom.rpy';
const LANG_MARKER = '## renpy-editor:languages ';
const PAGE = 120;

let gamePath = '';
let translations = {};
let appLanguage = 'es';
let languages = [];              // folders of tl/
let current = '';                // language shown
const data = {};                 // language → { files: [file], entries: [entry] }
const currentIds = {};           // language → Set of the ids the story has now (null while checking)
const edits = new Map();         // "language|key" → text not saved yet
let filter = 'pending';
let group = '';                  // '' all, a label, or '__strings'
let search = '';
let shown = PAGE;
let settings = null, settingsLoaded = '';
let characterNames = {};         // variable → name, for "who" of the lines
let projectFonts = [];
let screensText = '';
let charactersText = '';
let busy = '';

// ── I18N and small helpers ──
async function loadI18n(lang) {
  try { translations = parseTranslations(await window.tlApi.readI18n(lang)); document.documentElement.lang = lang; } catch (e) { translations = {}; }
}
function t(key, ...args) {
  let s = translations[key] || key;
  args.forEach((a, i) => { s = s.replace(`{${i}}`, a); });
  return s;
}
function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => { const k = el.getAttribute('data-i18n'); if (translations[k]) el.textContent = t(k); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { const k = el.getAttribute('data-i18n-placeholder'); if (translations[k]) el.placeholder = t(k); });
  document.title = 'NovelBlocks — ' + t('tl_title');
}
function notify(msg, type = 'ok') {
  const n = document.getElementById('notif');
  n.textContent = msg;
  n.className = 'notification show ' + type;
  clearTimeout(n._timer);
  n._timer = setTimeout(() => n.classList.remove('show'), 3200);
}
const escHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const baseName = (p) => (p || '').split(/[\\/]/).pop();
const keyOf = (e) => e.kind === 'dialogue' ? e.id : T.stringKey(e.original);
const groupOf = (e) => e.kind === 'dialogue' ? e.id.replace(/_[0-9a-f]{8}(_\d+)?$/, '') : '__strings';
const editKey = (lang, key) => lang + '|' + key;

function setBusy(text) {
  busy = text || '';
  document.body.classList.toggle('tl-busy', !!busy);
  renderStatus();
}

// ── Settings: game/languages_custom.rpy ──
function defaultSettings() {
  // The novel's language: the one of the app, as a guess
  const guess = { es: 'spanish', en: 'english', de: 'german', fr: 'french', it: 'italian', 'pt-BR': 'portuguese', ru: 'russian', 'zh-CN': 'simplified_chinese', 'zh-TW': 'traditional_chinese', ja: 'japanese' }[appLanguage] || 'english';
  return { version: 1, source: guess, names: {}, fonts: {}, selector: { show: false, label: '' }, start: 'original' };
}
async function loadSettings() {
  const text = await window.tlApi.readFile(LANG_FILE) || '';
  const line = text.split(/\r?\n/).find(l => l.startsWith(LANG_MARKER));
  settings = defaultSettings();
  try { if (line) settings = { ...settings, ...JSON.parse(line.slice(LANG_MARKER.length)) }; } catch (e) { /* damaged: defaults */ }
  settingsLoaded = JSON.stringify(settings);
}
const displayName = (lang) => settings.names[lang] || T.languageInfo(lang).name;
const sourceName = () => settings.names.__source || T.languageInfo(settings.source).name;

// ── Loading the languages and their texts ──
async function loadLanguage(lang) {
  const files = (await window.tlApi.listFiles('tl/' + lang)).filter(f => f !== 'common.rpy');
  files.sort((a, b) => (a === 'script.rpy' ? -1 : b === 'script.rpy' ? 1 : a.localeCompare(b)));
  const entries = [];
  for (const f of files) {
    const parsed = T.parseTlFile(await window.tlApi.readFile(`tl/${lang}/${f}`) || '', f);
    entries.push(...parsed.entries);
  }
  data[lang] = { files, entries: T.storyOrder(entries) };
}

async function loadAll() {
  languages = await window.tlApi.languages();
  for (const l of languages) await loadLanguage(l);
  if (!languages.includes(current)) current = languages[0] || '';
  charactersText = await window.tlApi.readFile('characters.rpy') || '';
  characterNames = {};
  for (const m of charactersText.matchAll(/define\s+(\w+)\s*=\s*Character\s*\(\s*(?:_\(\s*)?"([^"]*)"/g)) characterNames[m[1]] = m[2];
  screensText = await window.tlApi.readFile('screens.rpy') || '';
  projectFonts = await window.tlApi.listProjectFonts();
}

// The text a line has now in a language (with what is not saved yet)
function translationOf(lang, e) {
  const k = editKey(lang, keyOf(e));
  if (edits.has(k)) return edits.get(k);
  return T.isTranslated(e) ? e.translation : '';
}
function stateOf(lang, e) {
  const ids = currentIds[lang];
  if (e.kind === 'dialogue' && ids && !ids.has(e.id)) return 'old';
  return translationOf(lang, e) && translationOf(lang, e) !== e.original ? 'done' : 'pending';
}
function stats(lang) {
  const entries = data[lang]?.entries || [];
  let total = 0, done = 0, old = 0;
  for (const e of entries) {
    const s = stateOf(lang, e);
    if (s === 'old') { old++; continue; }
    total++;
    if (s === 'done') done++;
  }
  const ids = currentIds[lang];
  const known = new Set(entries.filter(e => e.kind === 'dialogue').map(e => e.id));
  const missing = ids ? [...ids].filter(id => !known.has(id)).length : 0;
  return { total, done, old, missing, pct: total ? Math.floor((done / total) * 100) : 0 };
}

// ── Checking the story: which lines exist now (Ren'Py's "dialogue" command) ──
async function checkStory(lang) {
  if (!lang || currentIds[lang] === null) return;
  currentIds[lang] = null;
  setBusy(t('tl_checking'));
  let r = await window.tlApi.currentIds(lang);
  // Another Ren'Py command was running: once more
  if (!r.ok && r.error === 'busy') { await new Promise(res => setTimeout(res, 3000)); r = await window.tlApi.currentIds(lang); }
  if (r.ok) currentIds[lang] = new Set(r.ids);
  else { delete currentIds[lang]; notify(t('tl_check_error'), 'err'); }
  setBusy('');
  renderAll();
}

// ── Rendering ──
function renderLanguages() {
  const box = document.getElementById('tl-langs');
  if (!languages.length) { box.innerHTML = `<p class="tl-hint">${escHtml(t('tl_no_languages'))}</p>`; return; }
  box.innerHTML = languages.map(l => {
    const s = stats(l);
    return `<button class="tl-lang${l === current ? ' active' : ''}" onclick="selectLanguage('${l}')">
      <span class="tl-lang-name">${escHtml(displayName(l))}</span><span class="tl-lang-id">${escHtml(l)}</span>
      <span class="tl-bar"><span style="width: ${s.pct}%"></span></span><span class="tl-pct">${s.pct}%</span>
    </button>`;
  }).join('');
}

function renderGroups() {
  const box = document.getElementById('tl-groups');
  const entries = data[current]?.entries || [];
  const groups = new Map();
  for (const e of entries) {
    const g = groupOf(e);
    if (!groups.has(g)) groups.set(g, { pending: 0, total: 0 });
    const s = stateOf(current, e);
    if (s === 'old') continue;
    groups.get(g).total++;
    if (s === 'pending') groups.get(g).pending++;
  }
  const item = (g, label, n) => `<button class="tl-group${g === group ? ' active' : ''}" onclick="selectGroup('${g}')"><span>${escHtml(label)}</span>${n ? `<span class="tl-count">${n}</span>` : ''}</button>`;
  const all = [...groups.values()].reduce((a, v) => a + v.pending, 0);
  box.innerHTML = item('', t('tl_all_parts'), all) + [...groups.entries()].map(([g, v]) => item(g, g === '__strings' ? t('tl_strings') : g, v.pending)).join('');
}

function renderFilters() {
  const s = stats(current);
  const f = (id, n) => `<button role="tab" aria-selected="${filter === id}" onclick="setFilter('${id}')">${escHtml(t('tl_filter_' + id))}${n != null ? ` <span class="tl-count">${n}</span>` : ''}</button>`;
  document.getElementById('tl-filters').innerHTML = f('pending', s.total - s.done) + f('done', s.done) + f('all') + (s.old ? f('old', s.old) : '');
}

function renderStatus() {
  const box = document.getElementById('tl-status');
  if (!box) return;
  if (!current) { box.innerHTML = ''; return; }
  const s = stats(current);
  const parts = [t('tl_progress', s.done, s.total, displayName(current))];
  if (currentIds[current] === undefined) parts.push(t('tl_not_checked'));
  if (s.missing) parts.push(`<b>${escHtml(t('tl_missing', s.missing))}</b>`);
  if (s.old) parts.push(escHtml(t('tl_old', s.old)));
  box.innerHTML = (busy ? `<span class="tl-spinner"></span><b>${escHtml(busy)}</b> · ` : '') + parts.join(' · ');
}

// Rows of the list: what the filter, the part and the search leave
function visibleEntries() {
  const q = search.toLowerCase();
  return (data[current]?.entries || []).filter(e => {
    const s = stateOf(current, e);
    if (filter === 'old' ? s !== 'old' : s === 'old') return false;
    if (filter === 'pending' && s !== 'pending') return false;
    if (filter === 'done' && s !== 'done') return false;
    if (group && groupOf(e) !== group) return false;
    if (q && !(e.original.toLowerCase().includes(q) || translationOf(current, e).toLowerCase().includes(q) || (e.who || '').toLowerCase().includes(q))) return false;
    return true;
  });
}

// An old translation of the same part with an original alike: offered for a line that changed
function suggestionFor(e) {
  if (e.kind !== 'dialogue' || !currentIds[current]) return null;
  let best = null, score = 0.55;
  for (const o of data[current].entries) {
    if (o.kind !== 'dialogue' || stateOf(current, o) !== 'old' || groupOf(o) !== groupOf(e) || !translationOf(current, o)) continue;
    const s = T.similarity(o.original, e.original);
    if (s > score) { score = s; best = o; }
  }
  return best;
}

function rowHtml(e) {
  const key = keyOf(e);
  const s = stateOf(current, e);
  const who = e.kind === 'string' ? t('tl_kind_string') : e.who ? (characterNames[e.who] || e.who) : t('tl_narrator');
  const value = translationOf(current, e);
  const sug = s === 'pending' ? suggestionFor(e) : null;
  return `<div class="tl-row tl-${s}" data-key="${escHtml(key)}">
    <div class="tl-who">${escHtml(who)}</div>
    <div class="tl-orig">${escHtml(e.original).replace(/\n/g, '<br>')}</div>
    <div class="tl-edit">
      <textarea class="form-input tl-input" rows="${Math.min(6, Math.max(2, Math.ceil(e.original.length / 70)))}" placeholder="${escHtml(t('tl_placeholder'))}" ${s === 'old' ? 'readonly' : ''} oninput="onEdit(this)">${escHtml(value)}</textarea>
      ${sug ? `<div class="tl-sug">${escHtml(t('tl_suggestion'))} «${escHtml(translationOf(current, sug))}» <button class="btn btn-secondary btn-sm" onclick="useSuggestion(this, ${JSON.stringify(translationOf(current, sug)).replace(/"/g, '&quot;')})">${escHtml(t('tl_use'))}</button></div>` : ''}
    </div>
    <span class="tl-state">${escHtml(t('tl_state_' + s))}</span>
  </div>`;
}

function renderList() {
  const list = document.getElementById('tl-list');
  if (!current) { list.innerHTML = ''; return; }
  const rows = visibleEntries();
  if (filter === 'old' && rows.length) {
    list.innerHTML = `<div class="tl-old-head"><p class="tl-hint">${escHtml(t('tl_old_hint'))}</p>
      <button class="btn btn-secondary btn-sm" onclick="removeOld()">${icon('trash', 12)}${escHtml(t('tl_remove_old', rows.length))}</button></div>`
      + rows.slice(0, shown).map(rowHtml).join('');
  } else {
    list.innerHTML = rows.length ? rows.slice(0, shown).map(rowHtml).join('') : `<p class="tl-hint tl-none">${escHtml(t(filter === 'pending' ? 'tl_none_pending' : 'tl_none'))}</p>`;
  }
  if (rows.length > shown) list.insertAdjacentHTML('beforeend', `<button class="btn btn-secondary tl-more" onclick="showMore()">${escHtml(t('tl_more', rows.length - shown))}</button>`);
}

function renderAll() {
  const empty = document.getElementById('tl-empty');
  const work = document.getElementById('tl-work');
  const settingsOpen = !document.getElementById('tl-settings').hidden;
  empty.hidden = !!current || settingsOpen;
  work.hidden = !current || settingsOpen;
  if (!current) empty.innerHTML = `<h2>${escHtml(t('tl_intro_title'))}</h2><p>${escHtml(t('tl_intro'))}</p><button class="btn btn-primary" onclick="toggleAddLanguage(true)">${icon('plus', 13)}${escHtml(t('tl_add'))}</button>`;
  renderLanguages();
  renderGroups();
  renderFilters();
  renderStatus();
  renderList();
  hydrateIcons();
}

// ── Actions ──
function markDirty() {
  const dirty = edits.size > 0 || JSON.stringify(settings) !== settingsLoaded;
  window.dirty = dirty;
  document.getElementById('tl-dirty').classList.toggle('show', dirty);
  document.getElementById('tl-discard').disabled = !dirty;
}

function onEdit(area) {
  const key = area.closest('.tl-row').dataset.key;
  const e = (data[current].entries).find(x => keyOf(x) === key);
  const k = editKey(current, key);
  const saved = T.isTranslated(e) ? e.translation : '';
  if (area.value === saved) edits.delete(k); else edits.set(k, area.value);
  const row = area.closest('.tl-row');
  const s = stateOf(current, e);
  row.className = `tl-row tl-${s}`;
  row.querySelector('.tl-state').textContent = t('tl_state_' + s);
  markDirty();
  renderStatus();
  renderLanguages();
}

function useSuggestion(btn, text) {
  const area = btn.closest('.tl-row').querySelector('textarea');
  area.value = text;
  onEdit(area);
  btn.closest('.tl-sug').remove();
}

async function selectLanguage(lang) {
  current = lang;
  shown = PAGE;
  group = '';
  document.getElementById('tl-settings').hidden = true;
  renderAll();
  if (currentIds[lang] === undefined) await checkStory(lang);
}
function selectGroup(g) { group = g; shown = PAGE; renderAll(); }
function setFilter(f) { filter = f; shown = PAGE; renderAll(); }
function showMore() { shown += PAGE; renderList(); }
let searchTimer;
function onSearch() { clearTimeout(searchTimer); searchTimer = setTimeout(() => { search = document.getElementById('tl-search').value.trim(); shown = PAGE; renderList(); }, 200); }

// ── Adding a language ──
function toggleAddLanguage(force) {
  const box = document.getElementById('tl-add-box');
  box.hidden = force === true ? false : !box.hidden;
  if (box.hidden) return;
  const free = T.LANGUAGES.filter(l => !languages.includes(l.id) && l.id !== settings.source);
  box.innerHTML = `<label class="tl-field"><span>${escHtml(t('tl_add_which'))}</span>
      <select class="form-select" id="tl-add-select" onchange="document.getElementById('tl-add-custom').hidden = this.value !== '__other'">
        ${free.map(l => `<option value="${l.id}">${escHtml(l.name)}</option>`).join('')}<option value="__other">${escHtml(t('tl_add_other'))}</option>
      </select></label>
    <input class="form-input" id="tl-add-custom" hidden placeholder="${escHtml(t('tl_add_custom'))}">
    <p class="tl-hint">${escHtml(t('tl_add_hint'))}</p>
    <button class="btn btn-primary btn-sm" onclick="addLanguage()">${escHtml(t('tl_add_go'))}</button>`;
}

async function addLanguage() {
  let lang = document.getElementById('tl-add-select').value;
  if (lang === '__other') lang = document.getElementById('tl-add-custom').value.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (!T.LANGUAGE_ID_RE.test(lang) || lang === 'none') { notify(t('tl_bad_name'), 'err'); return; }
  document.getElementById('tl-add-box').hidden = true;
  setBusy(t('tl_creating', T.languageInfo(lang).name));
  const r = await window.tlApi.generate(lang);
  setBusy('');
  if (!r.ok) { notify(t('tl_generate_error'), 'err'); return; }
  await loadAll();
  current = lang;
  filter = 'pending';
  notify(t('tl_added', displayName(lang)), 'ok');
  renderAll();
  checkStory(lang);
}

// New lines of the story to the language, and which translations are old now
async function updateFromStory() {
  if (!current) return;
  if (edits.size && !await saveAll()) return;
  setBusy(t('tl_updating'));
  const r = await window.tlApi.generate(current);
  setBusy('');
  if (!r.ok) { notify(t('tl_generate_error'), 'err'); return; }
  await loadLanguage(current);
  delete currentIds[current];
  renderAll();
  await checkStory(current);
  notify(t('tl_updated'), 'ok');
}

// The old translations (lines that changed or are gone) leave the files
async function removeOld() {
  const old = data[current].entries.filter(e => stateOf(current, e) === 'old');
  if (!old.length || !await showConfirm(t('tl_remove_old_confirm', old.length), { danger: true })) return;
  if (edits.size && !await saveAll()) return;
  for (const f of data[current].files) {
    const ids = old.filter(e => e.file === f).map(e => e.id);
    if (!ids.length) continue;
    const parsed = T.parseTlFile(await window.tlApi.readFile(`tl/${current}/${f}`) || '', f);
    T.removeBlocks(parsed, ids);
    await window.tlApi.writeFile(`tl/${current}/${f}`, T.serialize(parsed));
  }
  await loadLanguage(current);
  filter = 'pending';
  renderAll();
  notify(t('tl_removed', old.length), 'ok');
}

// ── Saving ──
async function saveAll() {
  try {
    // Each language: its files read again (the AI may have written them) and the edits put in
    const langs = new Set([...edits.keys()].map(k => k.split('|')[0]));
    for (const lang of langs) {
      const mine = new Map([...edits].filter(([k]) => k.startsWith(lang + '|')).map(([k, v]) => [k.slice(lang.length + 1), v]));
      for (const f of data[lang].files) {
        const parsed = T.parseTlFile(await window.tlApi.readFile(`tl/${lang}/${f}`) || '', f);
        let n = 0;
        for (const e of parsed.entries) if (mine.has(keyOf(e)) && T.setTranslation(parsed, e, mine.get(keyOf(e)))) n++;
        if (n && !await window.tlApi.writeFile(`tl/${lang}/${f}`, T.serialize(parsed))) throw new Error(f);
      }
      await loadLanguage(lang);
    }
    edits.clear();
    if (JSON.stringify(settings) !== settingsLoaded) {
      const code = await languagesCode();
      if (!await window.tlApi.writeFile(LANG_FILE, code)) throw new Error(LANG_FILE);
      settingsLoaded = JSON.stringify(settings);
    }
    markDirty();
    renderAll();
    if (!document.getElementById('tl-settings').hidden) renderSettings();
    notify(t('tl_saved'), 'ok');
    return true;
  } catch (e) {
    notify(t('save_error', e.message), 'err');
    return false;
  }
}

async function discardChanges() {
  if (!await showConfirm(t('discard_confirm'), { danger: true, okText: t('discard_changes') })) return;
  edits.clear();
  await loadSettings();
  markDirty();
  renderAll();
  if (!document.getElementById('tl-settings').hidden) renderSettings();
}

// ── Testing, exporting, importing, the AI ──
async function testInLanguage() {
  if ((edits.size || JSON.stringify(settings) !== settingsLoaded) && !await saveAll()) return;
  const r = await window.tlApi.testGame(current);
  notify(r.ok ? t('tl_testing', displayName(current)) : t('tl_test_error'), r.ok ? 'ok' : 'err');
}

async function exportCsv() {
  const rows = data[current].entries.filter(e => stateOf(current, e) !== 'old').map(e => ({
    id: keyOf(e), file: e.file, character: e.kind === 'string' ? '' : (characterNames[e.who] || e.who || ''),
    original: e.original, translation: translationOf(current, e)
  }));
  const where = await window.tlApi.exportFile(`${current}.csv`, T.toCsv(rows));
  if (where) notify(t('tl_exported', rows.length, baseName(where)), 'ok');
}

async function importCsv() {
  const text = await window.tlApi.importFile();
  if (text != null) applyCsv(text);
}

// The translations of a table go in as edits (checked and saved by the user)
function applyCsv(text) {
  const rows = T.parseCsv(text);
  if (!rows) { notify(t('tl_import_bad'), 'err'); return; }
  const entries = data[current].entries;
  const byKey = new Map(entries.map(e => [keyOf(e), e]));
  let n = 0, unknown = 0;
  for (const r of rows) {
    const e = byKey.get(r.id) || entries.find(x => x.original === r.original);
    if (!e) { unknown++; continue; }
    const text = r.translation.trim() ? r.translation : '';
    if (text === translationOf(current, e)) continue;
    const saved = T.isTranslated(e) ? e.translation : '';
    if (text === saved) edits.delete(editKey(current, keyOf(e))); else edits.set(editKey(current, keyOf(e)), text);
    n++;
  }
  markDirty();
  renderAll();
  notify(t('tl_imported', n) + (unknown ? ' ' + t('tl_import_unknown', unknown) : ''), n ? 'ok' : 'err');
}

async function translateWithAi() {
  if (edits.size && !await saveAll()) return;
  const s = stats(current);
  if (s.done >= s.total) { notify(t('tl_none_pending'), 'ok'); return; }
  const scene = group && group !== '__strings' ? group : '';
  const text = scene ? t('tl_ai_prompt_scene', displayName(current), current, scene) : t('tl_ai_prompt', displayName(current), current, s.total - s.done);
  if (!await showConfirm(t('tl_ai_confirm'), { detail: text, okText: t('tl_ai') })) return;
  if (await window.tlApi.askAi(text)) notify(t('tl_ai_sent'), 'ok');
}

// The AI wrote translations: read again, keeping what is being edited here
window.tlApi.onChanged(async (lang) => {
  if (!data[lang]) return;
  await loadLanguage(lang);
  renderAll();
});

// ═══ Settings of the languages ═══
function toggleSettings(force) {
  const box = document.getElementById('tl-settings');
  box.hidden = force === undefined ? !box.hidden : !force;
  document.getElementById('tl-settings-btn').classList.toggle('active', !box.hidden);
  if (!box.hidden) renderSettings();
  renderAll();
}

function setSetting(path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  const o = keys.reduce((a, k) => (a[k] = a[k] || {}), settings);
  if (value === '' || value == null) delete o[last]; else o[last] = value;
  markDirty();
}

function namesReady() {
  const all = [...charactersText.matchAll(/define\s+\w+\s*=\s*Character\s*\(\s*(_\(\s*)?"/g)];
  return { total: all.length, ready: all.filter(m => m[1]).length };
}

function renderSettings() {
  const box = document.getElementById('tl-settings');
  const fontOptions = (lang) => [['', t('tl_font_same')], ...projectFonts.map(f => [f, baseName(f)])]
    .map(([v, l]) => `<option value="${escHtml(v)}" ${(settings.fonts[lang] || '') === v ? 'selected' : ''}>${escHtml(l)}</option>`).join('');
  const names = namesReady();
  const selectorOk = !!preferencesBlock();
  box.innerHTML = `
    <h2>${escHtml(t('tl_settings'))}</h2>
    <section class="tl-card">
      <h3>${escHtml(t('tl_source'))}</h3>
      <label class="tl-field"><span>${escHtml(t('tl_source_lang'))}</span>
        <select class="form-select" onchange="setSetting('source', this.value); renderSettings()">${T.LANGUAGES.map(l => `<option value="${l.id}" ${settings.source === l.id ? 'selected' : ''}>${escHtml(l.name)}</option>`).join('')}</select></label>
      <p class="tl-hint">${escHtml(t('tl_source_hint'))}</p>
    </section>
    <section class="tl-card">
      <h3>${escHtml(t('tl_in_game'))}</h3>
      <label class="tl-check"><input type="checkbox" ${settings.selector.show ? 'checked' : ''} ${selectorOk ? '' : 'disabled'} onchange="setSetting('selector.show', this.checked)"><span>${escHtml(t('tl_selector'))}</span></label>
      ${selectorOk ? '' : `<p class="tl-hint tl-warn">${escHtml(t('tl_selector_cant'))}</p>`}
      <label class="tl-field"><span>${escHtml(t('tl_selector_label'))}</span><input class="form-input" value="${escHtml(settings.selector.label || '')}" placeholder="${escHtml(t('tl_selector_label_default'))}" oninput="setSetting('selector.label', this.value.trim())"></label>
      <label class="tl-field"><span>${escHtml(t('tl_start'))}</span>
        <select class="form-select" onchange="setSetting('start', this.value)">
          <option value="original" ${settings.start === 'original' ? 'selected' : ''}>${escHtml(t('tl_start_original', sourceName()))}</option>
          <option value="detect" ${settings.start === 'detect' ? 'selected' : ''}>${escHtml(t('tl_start_detect'))}</option>
          ${languages.map(l => `<option value="${l}" ${settings.start === l ? 'selected' : ''}>${escHtml(displayName(l))}</option>`).join('')}
        </select></label>
      <p class="tl-hint">${escHtml(t('tl_start_hint'))}</p>
    </section>
    <section class="tl-card">
      <h3>${escHtml(t('tl_each_language'))}</h3>
      <div class="tl-lang-settings">
        <div class="tl-ls-row tl-ls-head"><span></span><span>${escHtml(t('tl_shown_as'))}</span><span>${escHtml(t('tl_font'))}</span></div>
        <div class="tl-ls-row"><span>${escHtml(t('tl_original'))}</span><input class="form-input" value="${escHtml(settings.names.__source || '')}" placeholder="${escHtml(T.languageInfo(settings.source).name)}" oninput="setSetting('names.__source', this.value.trim())"><span class="tl-hint">—</span></div>
        ${languages.map(l => `<div class="tl-ls-row"><span>${escHtml(l)}</span>
          <input class="form-input" value="${escHtml(settings.names[l] || '')}" placeholder="${escHtml(T.languageInfo(l).name)}" oninput="setSetting('names.${l}', this.value.trim())">
          <select class="form-select" onchange="setSetting('fonts.${l}', this.value)">${fontOptions(l)}</select></div>
          ${T.languageInfo(l).cjk && !settings.fonts[l] ? `<p class="tl-hint tl-warn">${escHtml(t('tl_font_cjk', displayName(l)))}</p>` : ''}`).join('')}
      </div>
      <button class="btn btn-secondary btn-sm" onclick="addFont()">${icon('plus', 12)}${escHtml(t('gui_font_add'))}</button>
      <p class="tl-hint">${escHtml(t('tl_font_hint'))}</p>
    </section>
    <section class="tl-card">
      <h3>${escHtml(t('tl_names'))}</h3>
      <p>${escHtml(t('tl_names_state', names.ready, names.total))}</p>
      <p class="tl-hint">${escHtml(t('tl_names_hint'))}</p>
      ${names.ready < names.total ? `<button class="btn btn-secondary btn-sm" onclick="prepareNames()">${escHtml(t('tl_names_prepare'))}</button>` : ''}
    </section>`;
  hydrateIcons(box);
}

async function addFont() {
  const file = await window.tlApi.selectMediaFile('font');
  if (!file) return;
  if (!await window.tlApi.copyFileToProject(file, 'fonts/' + baseName(file))) { notify(t('gui_font_error'), 'err'); return; }
  projectFonts = await window.tlApi.listProjectFonts();
  renderSettings();
}

// Character("Name") → Character(_("Name")): names that Ren'Py translates
async function prepareNames() {
  if (!await showConfirm(t('tl_names_confirm'))) return;
  const text = await window.tlApi.readFile('characters.rpy') || '';
  const out = text.replace(/(define\s+\w+\s*=\s*Character\s*\(\s*)("(?:[^"\\]|\\.)*")/g, '$1_($2)');
  if (out !== text && !await window.tlApi.writeFile('characters.rpy', out)) { notify(t('save_error', 'characters.rpy'), 'err'); return; }
  charactersText = out;
  renderSettings();
  notify(t('tl_names_done'), 'ok');
}

// ── game/languages_custom.rpy ──
// The preferences screen of screens.rpy (without a variant): its lines, or null
function preferencesBlock() {
  const lines = screensText.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!/^screen\s+preferences\s*\(/.test(lines[i])) continue;
    let j = i + 1;
    while (j < lines.length && (!lines[j].trim() || /^\s/.test(lines[j]))) j++;
    const block = lines.slice(i, j);
    while (block.length && !block[block.length - 1].trim()) block.pop();
    if (block.some(l => /^\s+variant\s/.test(l))) continue;
    const at = block.findIndex((l, k) => /^\s+vbox:\s*$/.test(l) && /style_prefix\s+"check"/.test(block[k + 1] || ''));
    return at < 0 ? null : { block, at };
  }
  return null;
}
const rpyStr = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\[/g, '[[').replace(/\{/g, '{{')}"`;
const pyStr = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

async function languagesCode() {
  const out = [LANG_MARKER + JSON.stringify(settings), '##', '## ' + t('tl_code_header'), '', 'init offset = 1', ''];
  const py = [];
  if (settings.start === 'detect') py.push('config.enable_language_autodetect = True');
  else if (settings.start && settings.start !== 'original' && languages.includes(settings.start)) py.push(`config.default_language = ${pyStr(settings.start)}`);
  if (py.length) out.push('init python:', ...py.map(l => '    ' + l), '');
  // A font per language: the gui fonts change when the game is in that language
  for (const l of languages) {
    const f = settings.fonts[l];
    if (!f) continue;
    out.push(`translate ${l} python:`, ...['text_font', 'name_text_font', 'interface_text_font'].map(k => `    gui.${k} = ${pyStr(f)}`), '');
  }
  // The language selector: a group of buttons after "Skip" in Preferences
  const pref = settings.selector.show && languages.length && preferencesBlock();
  if (pref) {
    const lines = pref.block.slice();
    const ind = /^\s*/.exec(lines[pref.at])[0];
    let end = pref.at + 1;
    while (end < lines.length && (!lines[end].trim() || /^\s*/.exec(lines[end])[0].length > ind.length)) end++;
    while (end > pref.at + 1 && !lines[end - 1].trim()) end--;
    const label = settings.selector.label || t('tl_selector_label_default');
    lines.splice(end, 0, `${ind}vbox:`, `${ind}    style_prefix "radio"`, `${ind}    label _(${rpyStr(label)})`,
      `${ind}    textbutton ${rpyStr(sourceName())} action Language(None)`,
      ...languages.map(l => `${ind}    textbutton ${rpyStr(displayName(l))} action Language(${pyStr(l)})`));
    out.push(lines.join('\n'), '');
  }
  return out.join('\n').replace(/\n*$/, '\n');
}

// ── Start ──
(async function init() {
  const s = await window.tlApi.getSettings();
  applyTheme(s);
  appLanguage = s.language || 'es';
  await loadI18n(appLanguage);
  applyI18n();
  hydrateIcons();
  gamePath = await window.tlApi.getGamePath();
  if (!gamePath) { notify(t('mm_no_project'), 'err'); return; }
  await loadSettings();
  await loadAll();
  renderAll();
  if (current) checkStory(current);
  window.tlApi.onSettingsChanged(async (ns) => {
    applyTheme(ns);
    if (ns.language) { appLanguage = ns.language; await loadI18n(ns.language); applyI18n(); renderAll(); if (!document.getElementById('tl-settings').hidden) renderSettings(); }
  });
})();
