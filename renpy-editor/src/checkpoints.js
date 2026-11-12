// ═══════════════════════════════════════════════════════════
// NovelBlocks — Checkpoints: a point of the story to test from,
// with the variables set as the user chose (friendship = 3, weapon
// = "Sword"…). In the script it's only a comment:
//
//   ## checkpoint: Duel | friendship = 3; weapon = "Sword"
//
// so the game never runs it and nothing of it is compiled. Testing
// starts Ren'Py right at the next statement (Ren'Py's own "warp")
// and sets the variables first; no save slot is used.
// ═══════════════════════════════════════════════════════════

const CHECKPOINT_RE = /^##\s*checkpoint:\s*(.*?)\s*(?:\|\s*(.*))?$/;
let checkpointDefaults = new Map();   // variables of the project (default …) and their initial values

// ── The marker in the script ──

function checkpointMarker(b) {
  const vars = (b.vars || []).map(v => `${v.name} = ${v.value}`).join('; ');
  return `## checkpoint: ${b.name}${vars ? ' | ' + vars : ''}`;
}

// "a = 3; b = "x;y"" → [{ name, value }], splitting only on ; outside quotes and brackets
function splitCheckpointVars(text) {
  const parts = [];
  let cur = '', quote = '', depth = 0;
  for (const ch of text || '') {
    if (quote) { if (ch === quote) quote = ''; cur += ch; continue; }
    if (ch === '"' || ch === "'") quote = ch;
    else if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth--;
    if (ch === ';' && !depth) { parts.push(cur); cur = ''; continue; }
    cur += ch;
  }
  parts.push(cur);
  return parts.map(p => {
    const m = /^\s*([A-Za-z_][\w.]*)\s*=\s*(.+?)\s*$/.exec(p);
    return m ? { name: m[1], value: m[2] } : null;
  }).filter(Boolean);
}

function parseCheckpointMarker(line) {
  const m = CHECKPOINT_RE.exec(line.trim());
  return m ? { type: 'checkpoint', name: m[1], vars: splitCheckpointVars(m[2]) } : null;
}

function checkpointDesc(b) {
  const vars = (b.vars || []).map(v => `${v.name} = ${v.value}`).join(', ');
  return vars ? `${b.name} · ${vars}` : b.name;
}

// A copy of a checkpoint gets a name of its own
function uniqueCheckpointName(name) {
  const taken = new Set(blocks.filter(x => x.type === 'checkpoint').map(x => x.name));
  if (!taken.has(name)) return name;
  const base = name.replace(/\s+\d+$/, '');
  let n = 2;
  while (taken.has(`${base} ${n}`)) n++;
  return `${base} ${n}`;
}

// What the user types becomes Python: numbers, True/False and quoted text stay
// as they are; anything else is text (Sword → "Sword")
function checkpointValue(raw) {
  const v = (raw || '').trim();
  if (!v) return '';
  if (/^-?\d+(\.\d+)?$/.test(v) || /^(True|False|None)$/.test(v) || /^["'[{(]/.test(v)) return v;
  if (/^(true|false)$/i.test(v)) return v[0].toUpperCase() + v.slice(1).toLowerCase();
  return JSON.stringify(v);
}

// ── The block's form ──

// The story's variables in a script: "default" anywhere (also indented, inside a
// label) except inside screens, whose defaults are the screen's own; and what
// "$ name = …" changes without declaring it. → Map name → { initial, note, declared }
const STORY_VAR_SKIP = /^(_|quick_menu$|config\.|gui\.|renpy\.|preferences\.|build\.|store\._|style\.)/;

function collectStoryVariables(text, vars = new Map()) {
  let inScreen = false;
  for (const line of (text || '').split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    // A line at the left edge opens a new top-level block
    if (!/^\s/.test(line)) inScreen = /^screen\s/.test(line);
    if (inScreen) continue;
    const d = /^\s*default\s+([A-Za-z_][\w.]*)\s*=\s*(.+?)\s*(?:#\s*(.*))?$/.exec(line);
    if (d && !STORY_VAR_SKIP.test(d[1])) {
      vars.set(d[1], { initial: d[2], note: (d[3] || '').trim(), declared: true });
      continue;
    }
    const a = /^\s*\$\s*([A-Za-z_][\w.]*)\s*(?:[-+*/]?=)(?!=)\s*(.+?)\s*$/.exec(line);
    if (a && !STORY_VAR_SKIP.test(a[1]) && !vars.has(a[1])) vars.set(a[1], { initial: '', note: '', declared: false });
  }
  return vars;
}

async function loadCheckpointDefaults() {
  const vars = new Map();
  for (const file of await window.api.listRpyFiles()) collectStoryVariables(await window.api.readFile(file), vars);
  // Declared ones first, then the rest, each group in alphabetical order
  checkpointDefaults = new Map([...vars].sort((a, b) => (b[1].declared - a[1].declared) || a[0].localeCompare(b[0])));
  const dl = document.getElementById('cp-var-list');
  if (dl) dl.innerHTML = [...checkpointDefaults].map(([name, v]) => `<option value="${escHtml(name)}">${escHtml(v.initial || v.note)}</option>`).join('');
  renderCheckpointVarChips();
}

// Every variable of the novel as a button: a click adds it with its initial value
function renderCheckpointVarChips() {
  const box = document.getElementById('cp-var-chips');
  if (!box) return;
  if (!checkpointDefaults.size) { box.innerHTML = `<span class="settings-hint">${t('checkpoint_no_vars')}</span>`; return; }
  const used = new Set([...document.querySelectorAll('#cp-vars .cp-var-name')].map(i => i.value.trim()));
  box.innerHTML = [...checkpointDefaults].map(([name, v]) => {
    const tip = [v.initial && `${t('checkpoint_initial')}: ${v.initial}`, v.note].filter(Boolean).join(' — ');
    return `<button type="button" class="cp-chip${used.has(name) ? ' used' : ''}" title="${escHtml(tip)}" onclick="addCheckpointVar(${escHtml(JSON.stringify(name))})">
      <span class="cp-chip-name">${escHtml(name)}</span>${v.initial ? `<span class="cp-chip-val">${escHtml(v.initial)}</span>` : ''}</button>`;
  }).join('');
}

// Fills the first empty row, or adds one, with the variable and its initial value
function addCheckpointVar(name) {
  const existing = [...document.querySelectorAll('#cp-vars .cp-var')].find(r => r.querySelector('.cp-var-name').value.trim() === name);
  if (existing) { existing.querySelector('.cp-var-value').focus(); return; }
  let row = [...document.querySelectorAll('#cp-vars .cp-var')].find(r => !r.querySelector('.cp-var-name').value.trim() && !r.querySelector('.cp-var-value').value.trim());
  if (!row) {
    document.getElementById('cp-vars').insertAdjacentHTML('beforeend', checkpointVarRow());
    row = document.getElementById('cp-vars').lastElementChild;
  }
  const v = checkpointDefaults.get(name) || {};
  row.querySelector('.cp-var-name').value = name;
  const value = row.querySelector('.cp-var-value');
  value.value = v.initial || '';
  value.placeholder = v.initial || t('checkpoint_value_ph');
  value.select();
  value.focus();
  renderCheckpointVarChips();
}

function checkpointVarRow(v = {}) {
  const def = (checkpointDefaults.get(v.name) || {}).initial;
  return `<div class="cp-var">
    <input class="form-input game-mono cp-var-name" list="cp-var-list" spellcheck="false" value="${escHtml(v.name || '')}"
      placeholder="${escHtml(t('checkpoint_var_ph'))}" aria-label="${escHtml(t('checkpoint_var'))}" oninput="onCheckpointVarName(this)">
    <span class="cp-eq">=</span>
    <input class="form-input game-mono cp-var-value" spellcheck="false" value="${escHtml(v.value || '')}"
      placeholder="${escHtml(def || t('checkpoint_value_ph'))}" aria-label="${escHtml(t('checkpoint_value'))}">
    <button type="button" class="btn btn-secondary btn-icon" onclick="this.closest('.cp-var').remove(); renderCheckpointVarChips()" title="${escHtml(t('btn_delete'))}" aria-label="${escHtml(t('btn_delete'))}">${icon('trash', 14)}</button>
  </div>`;
}

// The project's initial value is shown as a hint
function onCheckpointVarName(input) {
  const def = (checkpointDefaults.get(input.value.trim()) || {}).initial;
  input.closest('.cp-var').querySelector('.cp-var-value').placeholder = def || t('checkpoint_value_ph');
  renderCheckpointVarChips();
}

function addCheckpointVarRow() {
  const list = document.getElementById('cp-vars');
  list.insertAdjacentHTML('beforeend', checkpointVarRow());
  list.lastElementChild.querySelector('.cp-var-name').focus();
}

function checkpointFormHtml(b) {
  setTimeout(loadCheckpointDefaults);
  const vars = b.vars && b.vars.length ? b.vars : [{}];
  return `
    <div class="form-group">
      <label class="form-label" for="f-cp-name">${t('checkpoint_name')}</label>
      <input class="form-input" id="f-cp-name" spellcheck="true" value="${escHtml(b.name || '')}" placeholder="${escHtml(t('checkpoint_name_ph'))}">
    </div>
    <div class="form-group">
      <div class="form-label">${t('checkpoint_vars')}</div>
      <p class="settings-hint">${t('checkpoint_vars_hint')}</p>
      <div class="cp-chips-title">${t('checkpoint_novel_vars')}</div>
      <div class="cp-chips" id="cp-var-chips"><span class="settings-hint">…</span></div>
      <div class="cp-vars" id="cp-vars">${vars.map(checkpointVarRow).join('')}</div>
      <button type="button" class="btn btn-secondary btn-sm cp-add" onclick="addCheckpointVarRow()">${icon('plus', 14)}${t('checkpoint_add_var')}</button>
      <datalist id="cp-var-list"></datalist>
    </div>
    <p class="patch-steam">${icon('info', 15)}<span>${t('checkpoint_note')}</span></p>`;
}

function readCheckpointForm() {
  const name = (document.getElementById('f-cp-name')?.value || '').replace(/[|\r\n]/g, ' ').trim();
  if (!name) { notify(t('checkpoint_name_empty'), 'err'); return null; }
  const vars = [];
  for (const row of document.querySelectorAll('#cp-vars .cp-var')) {
    const varName = row.querySelector('.cp-var-name').value.trim();
    const raw = row.querySelector('.cp-var-value').value;
    if (!varName && !raw.trim()) continue;
    if (!/^[A-Za-z_][\w.]*$/.test(varName)) { notify(t('checkpoint_bad_var', varName), 'err'); return null; }
    if (!raw.trim()) { notify(t('checkpoint_no_value', varName), 'err'); return null; }
    vars.push({ name: varName, value: checkpointValue(raw).replace(/[\r\n]/g, ' ') });
  }
  return { name, vars };
}

// ── Testing from a checkpoint ──

const CHECKPOINT_ERRORS = ['not-found', 'no-next', 'after-warp', 'no-renpy', 'launch-failed', 'bad-var'];

function notifyCheckpointResult(r, name) {
  if (r && r.ok) { notify(t('checkpoint_launched', name), 'ok'); return; }
  const err = r && CHECKPOINT_ERRORS.includes(r.error) ? r.error : 'launch-failed';
  notify(t('checkpoint_error_' + err.replace(/-/g, '_'), (r && r.detail) || ''), 'err');
}

async function testCheckpoint(i) {
  const b = blocks[i];
  if (!b || !gamePath) { notify(t('open_project_first'), 'err'); return; }
  // Ren'Py starts from the saved script, so the scene is saved first
  if (hasUnsavedBlocks()) {
    if (!await showConfirm(t('checkpoint_save_first'), { okText: t('save_to_file') })) return;
    await appendToScript();
    if (hasUnsavedBlocks()) return;
  }
  notifyCheckpointResult(await window.api.checkpointTest({ file: activeRpyFile, name: b.name, vars: b.vars || [] }), b.name);
}

// ── Every checkpoint of the project, to test or delete them ──

async function openCheckpointList() {
  if (!gamePath) { notify(t('open_project_first'), 'err'); return; }
  document.getElementById('checkpoints-overlay').classList.add('open');
  await renderCheckpointList();
}

function closeCheckpointList() {
  document.getElementById('checkpoints-overlay').classList.remove('open');
}

async function renderCheckpointList() {
  const body = document.getElementById('checkpoints-body');
  const list = await window.api.checkpointList();
  if (!list.length) {
    body.innerHTML = `<p class="settings-hint cp-empty">${t('checkpoint_list_empty')}</p>`;
    return;
  }
  body.innerHTML = `<p class="settings-hint">${t('checkpoint_list_hint')}</p><ul class="cp-list">${list.map((c, k) => `
    <li class="cp-item">
      <span class="cp-item-icon">${icon('flag', 16)}</span>
      <span class="cp-item-text">
        <span class="cp-item-name">${escHtml(c.name)}</span>
        <span class="cp-item-where">${escHtml(c.label ? `label ${c.label}` : c.file)} · ${escHtml(c.file)}:${c.line + 1}</span>
        ${c.vars.length ? `<span class="cp-item-vars">${escHtml(c.vars.map(v => `${v.name} = ${v.value}`).join(', '))}</span>` : ''}
      </span>
      <span class="cp-item-actions">
        <button class="btn btn-primary btn-sm" onclick="testListedCheckpoint(${k})">${icon('play', 12)}${t('checkpoint_test')}</button>
        <button class="btn btn-secondary btn-sm btn-icon" onclick="deleteListedCheckpoint(${k})" title="${escHtml(t('btn_delete'))}" aria-label="${escHtml(t('btn_delete'))}">${icon('trash', 14)}</button>
      </span>
    </li>`).join('')}</ul>`;
  body.dataset.list = JSON.stringify(list);
}

const listedCheckpoint = (k) => JSON.parse(document.getElementById('checkpoints-body').dataset.list || '[]')[k];

async function testListedCheckpoint(k) {
  const c = listedCheckpoint(k);
  if (!c) return;
  // An open scene with unsaved changes would be tested as it was saved
  if (hasUnsavedBlocks() && blocks.some(b => b.type === 'checkpoint' && b.name === c.name)) {
    notify(t('checkpoint_unsaved_scene'), 'err');
  }
  notifyCheckpointResult(await window.api.checkpointTest({ file: c.file, name: c.name, vars: c.vars }), c.name);
}

async function deleteListedCheckpoint(k) {
  const c = listedCheckpoint(k);
  if (!c || !await showConfirm(t('checkpoint_confirm_delete', c.name), { danger: true })) return;
  const r = await window.api.checkpointDelete({ file: c.file, line: c.line, name: c.name });
  if (!r.ok) { notify(t('checkpoint_error_not_found'), 'err'); return; }
  // If it's in the open scene, the block goes too (and the scene stays as saved)
  const wasSaved = !hasUnsavedBlocks();
  const i = blocks.findIndex(b => b.type === 'checkpoint' && b.name === c.name);
  if (i >= 0 && c.file === activeRpyFile) {
    blocks.splice(i, 1);
    if (wasSaved) labelLoadedCode = blocksSnapshot();
    renderBlocks(); updateCodePreview();
  }
  notify(t('checkpoint_deleted', c.name), 'ok');
  await renderCheckpointList();
}
