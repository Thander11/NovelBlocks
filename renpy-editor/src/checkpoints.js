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
// "$ name = …" changes without declaring it. Also every literal value the story
// gives them or compares them with, to offer those values.
// → Map name → { initial, note, declared, values: Set }
const STORY_VAR_SKIP = /^(_|quick_menu$|config\.|gui\.|renpy\.|preferences\.|build\.|store\._|style\.)/;
const LITERAL = String.raw`(-?\d+(?:\.\d+)?|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|True|False|None)`;

function collectStoryVariables(text, vars = new Map()) {
  const get = (name) => {
    if (!vars.has(name)) vars.set(name, { initial: '', note: '', declared: false, values: new Set() });
    return vars.get(name);
  };
  let inScreen = false;
  const seen = [];
  for (const line of (text || '').split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    // A line at the left edge opens a new top-level block
    if (!/^\s/.test(line)) inScreen = /^screen\s/.test(line);
    if (inScreen) continue;
    const d = /^\s*default\s+([A-Za-z_][\w.]*)\s*=\s*(.+?)\s*(?:#\s*(.*))?$/.exec(line);
    if (d) {
      if (STORY_VAR_SKIP.test(d[1])) continue;
      Object.assign(get(d[1]), { initial: d[2], note: (d[3] || '').trim(), declared: true });
      continue;
    }
    const a = /^\s*\$\s*([A-Za-z_][\w.]*)\s*(?:[-+*/]?=)(?!=)\s*(.+?)\s*$/.exec(line);
    if (a && !STORY_VAR_SKIP.test(a[1])) {
      const v = get(a[1]);
      const lit = new RegExp('^' + LITERAL + '$').exec(a[2]);
      if (lit && /^\s*\$\s*[\w.]+\s*=/.test(line)) v.values.add(lit[1]);
    }
    // var == literal, var != literal (in ifs and menus)
    for (const m of line.matchAll(new RegExp(String.raw`\b([A-Za-z_][\w.]*)\s*(?:==|!=)\s*` + LITERAL, 'g'))) seen.push([m[1], m[2]]);
  }
  for (const [name, value] of seen) if (vars.has(name)) vars.get(name).values.add(value);
  return vars;
}

// number, bool, text or other, from the initial value and the values the story uses
function checkpointVarType(v) {
  const all = [v.initial, ...(v.values || [])].filter(x => x && x !== 'None');
  if (!all.length) return 'other';
  if (all.every(x => /^-?\d+(\.\d+)?$/.test(x))) return 'number';
  if (all.every(x => /^(True|False)$/.test(x))) return 'bool';
  if (all.every(x => /^["']/.test(x))) return 'text';
  return 'other';
}

const unquote = (lit) => /^["']/.test(lit) ? JSON.parse('"' + lit.slice(1, -1).replace(/\\'/g, "'").replace(/"/g, '\\"') + '"') : lit;

async function loadCheckpointDefaults() {
  const vars = new Map();
  for (const file of await window.api.listRpyFiles()) collectStoryVariables(await window.api.readFile(file), vars);
  // Declared ones first, then the rest, each group in alphabetical order
  checkpointDefaults = new Map([...vars].sort((a, b) => (b[1].declared - a[1].declared) || a[0].localeCompare(b[0])));
  const dl = document.getElementById('cp-var-list');
  if (dl) dl.innerHTML = [...checkpointDefaults].map(([name, v]) => `<option value="${escHtml(name)}">${escHtml(v.initial || v.note)}</option>`).join('');
  // Rows written before the variables were known get their field now
  document.querySelectorAll('#cp-vars .cp-var').forEach(row => setCheckpointValueField(row, row.querySelector('.cp-var-value').value));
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

// The value's field depends on the variable: a number box, Yes/No, the texts
// the story uses (plus "Other…"), or free text when it isn't known
function checkpointValueField(name, value = '') {
  const v = checkpointDefaults.get(name);
  const common = `aria-label="${escHtml(t('checkpoint_value'))}"`;
  const type = v ? checkpointVarType(v) : 'other';
  const values = v ? [...new Set([v.initial, ...v.values].filter(x => x && x !== 'None'))] : [];
  if (type === 'number') {
    const nums = values.map(Number).sort((a, b) => a - b);
    const used = nums.length > 1 ? t('checkpoint_used_values', nums.join(', ')) : '';
    return `<span class="cp-val">
      <input type="number" step="any" class="form-input game-mono cp-var-value" value="${escHtml(value || v.initial || '')}" list="cp-num-${escHtml(name)}" ${common}>
      <datalist id="cp-num-${escHtml(name)}">${nums.map(n => `<option value="${n}">`).join('')}</datalist>
      ${used ? `<span class="cp-val-hint">${escHtml(used)}</span>` : ''}</span>`;
  }
  if (type === 'bool') {
    const cur = value || v.initial;
    return `<select class="form-select cp-var-value" ${common}>
      <option value="True" ${cur === 'True' ? 'selected' : ''}>${escHtml(t('checkpoint_true'))}</option>
      <option value="False" ${cur === 'False' ? 'selected' : ''}>${escHtml(t('checkpoint_false'))}</option></select>`;
  }
  if (type === 'text') {
    const opts = [...new Set([...values, ...(value && /^["']/.test(value) ? [value] : [])])];
    const cur = value || v.initial;
    const label = (lit) => unquote(lit) === '' ? t('checkpoint_empty_text') : unquote(lit);
    return `<select class="form-select cp-var-value" ${common} onchange="if (this.value === '__other') setCheckpointValueField(this.closest('.cp-var'), '', true)">
      ${opts.map(o => `<option value="${escHtml(o)}" ${o === cur ? 'selected' : ''}>${escHtml(label(o))}</option>`).join('')}
      <option value="__other">${escHtml(t('checkpoint_other_text'))}</option></select>`;
  }
  return `<input class="form-input game-mono cp-var-value" spellcheck="false" value="${escHtml(value)}" placeholder="${escHtml((v && v.initial) || t('checkpoint_value_ph'))}" ${common}>`;
}

function setCheckpointValueField(row, value, free = false) {
  const name = row.querySelector('.cp-var-name').value.trim();
  const holder = row.querySelector('.cp-val-slot');
  holder.innerHTML = free
    ? `<input class="form-input game-mono cp-var-value" spellcheck="false" placeholder="${escHtml(t('checkpoint_value_ph'))}" aria-label="${escHtml(t('checkpoint_value'))}">`
    : checkpointValueField(name, value);
  if (free) holder.querySelector('input').focus();
}

// Fills the first empty row, or adds one, with the variable and its initial value
function addCheckpointVar(name) {
  const rows = [...document.querySelectorAll('#cp-vars .cp-var')];
  const existing = rows.find(r => r.querySelector('.cp-var-name').value.trim() === name);
  if (existing) { existing.querySelector('.cp-var-value').focus(); return; }
  let row = rows.find(r => !r.querySelector('.cp-var-name').value.trim());
  if (!row) {
    document.getElementById('cp-vars').insertAdjacentHTML('beforeend', checkpointVarRow());
    row = document.getElementById('cp-vars').lastElementChild;
  }
  row.querySelector('.cp-var-name').value = name;
  setCheckpointValueField(row, '');
  const field = row.querySelector('.cp-var-value');
  field.focus();
  if (field.select) field.select();
  renderCheckpointVarChips();
}

function checkpointVarRow(v = {}) {
  return `<div class="cp-var">
    <input class="form-input game-mono cp-var-name" list="cp-var-list" spellcheck="false" value="${escHtml(v.name || '')}"
      placeholder="${escHtml(t('checkpoint_var_ph'))}" aria-label="${escHtml(t('checkpoint_var'))}" onchange="onCheckpointVarName(this)">
    <span class="cp-eq">=</span>
    <span class="cp-val-slot">${checkpointValueField(v.name, v.value || '')}</span>
    <button type="button" class="btn btn-secondary btn-icon" onclick="this.closest('.cp-var').remove(); renderCheckpointVarChips()" title="${escHtml(t('btn_delete'))}" aria-label="${escHtml(t('btn_delete'))}">${icon('trash', 14)}</button>
  </div>`;
}

// A variable typed by hand gets its field too
function onCheckpointVarName(input) {
  setCheckpointValueField(input.closest('.cp-var'), '');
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
    const field = row.querySelector('.cp-var-value');
    const raw = field.value === '__other' ? '' : field.value;
    if (!varName && !raw.trim()) continue;
    if (!/^[A-Za-z_][\w.]*$/.test(varName)) { notify(t('checkpoint_bad_var', varName), 'err'); return null; }
    // An empty text chosen from the list ("") is a value; an empty box isn't
    if (!raw.trim()) { notify(t('checkpoint_no_value', varName), 'err'); return null; }
    vars.push({ name: varName, value: (field.tagName === 'SELECT' ? raw : checkpointValue(raw)).replace(/[\r\n]/g, ' ') });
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
