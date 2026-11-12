// ═══════════════════════════════════════════════════════════
// NovelBlocks — Declarations › Variables: the story's variables
// (friendship, weapon…) declared without writing code. A new one
// is a "default" line in game/variables.rpy; those declared in
// other files are edited where they are.
// ═══════════════════════════════════════════════════════════

const VARIABLES_FILE = 'variables.rpy';

function escHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
const VAR_TYPES = ['number', 'bool', 'text', 'other'];
// Names a variable can't take: Python's words and Ren'Py's own objects
const RESERVED_NAMES = new Set(('False None True and as assert async await break class continue def del elif else except finally for from global if import in is ' +
  'lambda nonlocal not or pass raise return try while with yield config store renpy persistent gui style build preferences audio im ui layout director ' +
  'character narrator extend centered vcentered adv nvl menu label jump call screen image scene show hide define default transform init python').split(' '));

let storyVars = new Map();     // name → { initial, note, declared, values, file, line, indent }
let storyTexts = {};           // file → text, to count where each variable is used
let takenNames = new Set();    // define … names (characters and the rest)
let editingVar = null;         // name of the variable being edited, or null for a new one

async function loadVariables() {
  storyVars = new Map();
  storyTexts = {};
  takenNames = new Set();
  for (const file of await window.declApi.listRpyFiles()) {
    const text = await window.declApi.readFile(file) || '';
    storyTexts[file] = text;
    collectStoryVariables(text, storyVars, file);
    for (const m of text.matchAll(/^\s*define\s+([A-Za-z_][\w.]*)\s*=/gm)) takenNames.add(m[1]);
  }
  renderVariableList();
}

// Lines that use the variable, apart from its own declaration
function variableUses(name) {
  const escaped = name.replace(/\./g, '\\.');
  const re = new RegExp(`(^|[^\\w.])${escaped}(?![\\w])`);
  // Shown inside a line of dialogue: "… [friendship] …"
  const shown = new RegExp(`\\[${escaped}[\\].!:]`);
  let n = 0;
  for (const [file, text] of Object.entries(storyTexts)) {
    text.split(/\r?\n/).forEach((line, i) => {
      const v = storyVars.get(name);
      if (v && v.declared && v.file === file && v.line === i) return;
      // The word inside the text of a dialogue isn't the variable
      const code = line.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""').replace(/#.*$/, '');
      if (re.test(code) || shown.test(line)) n++;
    });
  }
  return n;
}

const typeLabel = (type) => t('var_type_' + type);
const showValue = (v) => {
  const type = storyVarType(v);
  if (type === 'bool') return v.initial === 'True' ? t('var_yes') : t('var_no');
  if (type === 'text') return unquote(v.initial) === '' ? t('var_empty_text') : `“${unquote(v.initial)}”`;
  return v.initial;
};

function renderVariableList() {
  const list = document.getElementById('var-list');
  const declared = [...storyVars].filter(([, v]) => v.declared).sort((a, b) => a[0].localeCompare(b[0]));
  const undeclared = [...storyVars].filter(([, v]) => !v.declared).sort((a, b) => a[0].localeCompare(b[0]));
  if (!declared.length && !undeclared.length) {
    list.innerHTML = `<div class="empty-msg">${t('var_none')}</div>`;
    return;
  }
  const row = ([name, v]) => {
    const uses = variableUses(name);
    return `<div class="item-row var-row">
      <span class="var-main">
        <span class="var-name">${escHtml(name)}</span>
        <span class="var-type">${escHtml(typeLabel(storyVarType(v)))}</span>
        ${v.declared ? `<span class="var-value">${escHtml(t('var_starts_at', showValue(v)))}</span>` : ''}
        ${v.note ? `<span class="var-note">${escHtml(v.note)}</span>` : ''}
      </span>
      <span class="item-detail">${v.declared ? escHtml(v.file) + ' · ' : ''}${escHtml(t(uses === 1 ? 'var_used_once' : 'var_used', uses))}</span>
      <span class="item-actions">
        ${v.declared
          ? `<button onclick="showVarForm(${escHtml(JSON.stringify(name))})" title="${t('edit_item')}" aria-label="${t('edit_item')}">${icon('edit', 14)}</button>
             <button onclick="deleteVariable(${escHtml(JSON.stringify(name))})" title="${t('delete_item')}" aria-label="${t('delete_item')}">${icon('trash', 14)}</button>`
          : `<button class="btn btn-secondary btn-sm var-declare" onclick="showVarForm(${escHtml(JSON.stringify(name))})">${t('var_declare')}</button>`}
      </span>
    </div>`;
  };
  list.innerHTML = declared.map(row).join('') + (undeclared.length ? `
    <div class="var-group-title">${t('var_undeclared_title')}</div>
    <p class="var-group-hint">${t('var_undeclared_hint')}</p>
    ${undeclared.map(row).join('')}` : '');
}

// ── The form ──

function varValueField(type, value) {
  if (type === 'number') return `<input class="form-input" id="vf-value" type="number" step="any" value="${escHtml(value || '0')}">`;
  if (type === 'bool') return `<select class="form-select" id="vf-value">
    <option value="False" ${value !== 'True' ? 'selected' : ''}>${t('var_no')}</option>
    <option value="True" ${value === 'True' ? 'selected' : ''}>${t('var_yes')}</option></select>`;
  if (type === 'text') return `<input class="form-input" id="vf-value" value="${escHtml(value || '')}" placeholder="${escHtml(t('var_text_ph'))}">`;
  return `<input class="form-input var-code" id="vf-value" spellcheck="false" value="${escHtml(value || '')}" placeholder="[]">`;
}

function onVarTypeChange() {
  document.getElementById('vf-value-slot').innerHTML = varValueField(document.getElementById('vf-type').value, '');
  document.getElementById('vf-value-hint').textContent = t('var_value_hint_' + document.getElementById('vf-type').value);
}

// Shows how the name will be written: no spaces or accents
function cleanVarName(s) {
  return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().replace(/\s+/g, '_').replace(/[^A-Za-z0-9_]/g, '');
}

function onVarNameInput() {
  const input = document.getElementById('vf-name');
  const clean = cleanVarName(input.value);
  document.getElementById('vf-name-hint').textContent = clean && clean !== input.value.trim() ? t('var_name_becomes', clean) : '';
}

function showVarForm(name) {
  editingVar = name && storyVars.get(name) && storyVars.get(name).declared ? name : null;
  const v = name ? storyVars.get(name) : null;
  // An undeclared variable gets a sensible start for its type
  const type = v ? storyVarType(v) : 'number';
  const persistent = !!name && name.startsWith('persistent.');
  const bare = name ? name.replace(/^persistent\./, '') : '';
  let value = '';
  if (v && v.declared) value = type === 'text' ? unquote(v.initial) : v.initial;
  else if (v) value = { number: '0', bool: 'False', text: '', other: 'None' }[type];
  const uses = editingVar ? variableUses(editingVar) : 0;
  const form = document.getElementById('var-form');
  form.style.display = '';
  form.innerHTML = `
    <div class="var-form-title">${t(editingVar ? 'var_editing' : 'var_new')}</div>
    <div class="form-row">
      <div class="form-group">
        <label for="vf-name">${t('var_name')}</label>
        <input class="form-input" id="vf-name" spellcheck="false" value="${escHtml(bare)}" placeholder="${escHtml(t('var_name_ph'))}" oninput="onVarNameInput()" ${editingVar && uses ? 'disabled' : ''}>
        <span class="var-hint" id="vf-name-hint">${editingVar && uses ? escHtml(t('var_name_locked', uses)) : ''}</span>
      </div>
      <div class="form-group">
        <label for="vf-type">${t('var_type')}</label>
        <select class="form-select" id="vf-type" onchange="onVarTypeChange()">
          ${VAR_TYPES.map(tp => `<option value="${tp}" ${tp === type ? 'selected' : ''}>${typeLabel(tp)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label for="vf-value">${t('var_initial')}</label>
        <span id="vf-value-slot">${varValueField(type, value)}</span>
        <span class="var-hint" id="vf-value-hint">${t('var_value_hint_' + type)}</span>
      </div>
    </div>
    <div class="form-group" style="margin-top:8px;">
      <label for="vf-note">${t('var_note')}</label>
      <input class="form-input" id="vf-note" spellcheck="true" value="${escHtml(v ? v.note : '')}" placeholder="${escHtml(t('var_note_ph'))}">
    </div>
    <label class="var-check">
      <input type="checkbox" id="vf-persistent" ${persistent ? 'checked' : ''} ${editingVar && uses ? 'disabled' : ''}>
      <span><strong>${t('var_persistent')}</strong> — ${t('var_persistent_hint')}</span>
    </label>
    <div class="form-actions">
      <button class="btn btn-primary" onclick="saveVariable()">${t('save')}</button>
      <button class="btn btn-secondary" onclick="hideVarForm()">${t('cancel')}</button>
    </div>`;
  form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  document.getElementById(editingVar && uses ? 'vf-value' : 'vf-name').focus();
}

function hideVarForm() {
  document.getElementById('var-form').style.display = 'none';
  editingVar = null;
}

// The value as Ren'Py code, or null (and a notice) when it isn't valid
function readVarValue(type) {
  const raw = document.getElementById('vf-value').value;
  if (type === 'number') {
    if (!/^-?\d+(\.\d+)?$/.test(raw.trim())) { notify(t('var_error_number'), 'err'); return null; }
    return raw.trim();
  }
  if (type === 'bool') return raw === 'True' ? 'True' : 'False';
  if (type === 'text') return JSON.stringify(raw);
  if (!raw.trim()) { notify(t('var_error_code'), 'err'); return null; }
  return raw.trim();
}

async function saveVariable() {
  const type = document.getElementById('vf-type').value;
  const bare = cleanVarName(document.getElementById('vf-name').value);
  const persistent = document.getElementById('vf-persistent').checked;
  const name = (persistent ? 'persistent.' : '') + bare;
  const note = document.getElementById('vf-note').value.replace(/[\r\n]+/g, ' ').trim();
  if (!bare) { notify(t('var_error_name_empty'), 'err'); return; }
  if (/^\d/.test(bare)) { notify(t('var_error_name_digit'), 'err'); return; }
  if (RESERVED_NAMES.has(bare)) { notify(t('var_error_reserved', bare), 'err'); return; }
  if (name !== editingVar && (storyVars.get(name)?.declared || takenNames.has(name))) { notify(t('var_error_exists', name), 'err'); return; }
  const value = readVarValue(type);
  if (value === null) return;
  const line = (indent) => `${indent}default ${name} = ${value}${note ? '  # ' + note : ''}`;

  if (editingVar) {
    // Rewritten where it is, with its indentation
    const v = storyVars.get(editingVar);
    const text = await window.declApi.readFile(v.file) || '';
    const eol = text.includes('\r\n') ? '\r\n' : '\n';
    const lines = text.split(/\r?\n/);
    const at = new RegExp(`^\\s*default\\s+${editingVar.replace(/\./g, '\\.')}\\s*=`).test(lines[v.line] || '')
      ? v.line : lines.findIndex(l => new RegExp(`^\\s*default\\s+${editingVar.replace(/\./g, '\\.')}\\s*=`).test(l));
    if (at < 0) { notify(t('var_error_moved'), 'err'); await loadVariables(); return; }
    lines[at] = line(v.indent || '');
    await window.declApi.writeFile(v.file, lines.join(eol));
  } else {
    // New ones go to variables.rpy
    const text = await window.declApi.readFile(VARIABLES_FILE) || '';
    const eol = text.includes('\r\n') ? '\r\n' : '\n';
    const body = text.trim()
      ? text.replace(/\s*$/, '')
      : '## Variables of the story. NovelBlocks adds here the ones created in\n## Declarations › Variables; this file can also be edited by hand.\n';
    await window.declApi.writeFile(VARIABLES_FILE, body + eol + line('') + eol);
  }
  hideVarForm();
  notifyMainReload();
  notify(t(editingVar ? 'var_edited' : 'var_added', name), 'ok');
  await loadVariables();
}

async function deleteVariable(name) {
  const v = storyVars.get(name);
  if (!v || !v.declared) return;
  const uses = variableUses(name);
  const message = uses ? t('var_confirm_delete_used', name, uses) : t('var_confirm_delete', name);
  if (!await showConfirm(message, { danger: true })) return;
  const text = await window.declApi.readFile(v.file) || '';
  const parts = text.match(/[^\n]*\n|[^\n]+$/g) || [];
  const re = new RegExp(`^\\s*default\\s+${name.replace(/\./g, '\\.')}\\s*=`);
  const at = re.test(parts[v.line] || '') ? v.line : parts.findIndex(l => re.test(l));
  if (at < 0) { notify(t('var_error_moved'), 'err'); await loadVariables(); return; }
  parts.splice(at, 1);
  await window.declApi.writeFile(v.file, parts.join(''));
  notifyMainReload();
  notify(t('var_deleted', name), 'ok');
  await loadVariables();
}
