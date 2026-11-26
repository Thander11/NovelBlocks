// ═══════════════════════════════════════════════════════════
// NovelBlocks — Game menus editor: the inspector (the properties of the
// part selected in the preview) and the settings for the whole game
// (menu transitions, button sounds, mouse cursor).
// Each field names what it changes in data-gm:
//   s:<path>        a value of the state (gui.rpy)
//   e:<id>:<path>   the layout of an element (game_menus_custom.rpy)
//   g:<path>        the settings for the whole game
//   p:<id>:x|y      the position of an element
// ═══════════════════════════════════════════════════════════

let audioFiles = [];

function setDeep(root, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  const parents = [root];
  let o = root;
  for (const k of keys) { o = o[k] || (o[k] = {}); parents.push(o); }
  if (value === null || value === undefined || value === '') delete o[last]; else o[last] = value;
  for (let i = keys.length; i > 0; i--) if (!Object.keys(parents[i]).length) delete parents[i - 1][keys[i - 1]];
}

function gmGet(target) {
  const [kind, a, b] = target.split(':');
  if (kind === 's') return getPath(state, a);
  if (kind === 'g') return getPath(state.layout.global, a);
  if (kind === 'p') { const p = posOf(a); return p[b]; }
  return getPath(elOf(a), b);
}

function gmPut(target, value) {
  const [kind, a, b] = target.split(':');
  if (kind === 's') { setPath(state, a, value); syncControls(); }
  else if (kind === 'g') setDeep(state.layout.global, a, value);
  else if (kind === 'p') {
    const p = posOf(a);
    const node = document.querySelector(`#ge-stage [data-el="${a}"]`);
    const at = p.x != null && p.y != null ? p : (node ? measuredPos(a, node) : { x: 0, y: 0 });
    if (a === 'content') fixContentRect();
    setElPos(a, b === 'x' ? value : (p.x ?? at.x), b === 'y' ? value : (p.y ?? at.y));
    syncControls();
  } else setLayout(a, b, value);
}

// A field changed: its value goes to its place and the preview follows
function gmInput(el) {
  let v;
  if (el.type === 'checkbox') v = el.dataset.off !== undefined ? (el.checked ? null : false) : (el.checked ? true : null);
  else if (el.type === 'range' || el.type === 'number' || 'num' in el.dataset) v = el.value === '' ? null : Number(el.value);
  else v = el.value;
  if (el.dataset.default !== undefined && String(v) === el.dataset.default) v = null;
  gmPut(el.dataset.gm, v);
  const out = el.parentElement.querySelector('output');
  if (out) out.textContent = el.value;
  markDirty();
  renderPreview();
  if ('rerender' in el.dataset) { renderInspector(); renderGlobal(); }
}

// Fields show the current values again (after dragging or a change elsewhere)
function syncInspector() {
  document.querySelectorAll('#gm-inspector [data-gm], #gm-global [data-gm]').forEach(el => {
    if (el === document.activeElement) return;
    const v = gmGet(el.dataset.gm);
    if (el.type === 'checkbox') return;
    if (v === undefined || v === null) return;
    el.value = v;
    const out = el.parentElement.querySelector('output');
    if (out) out.textContent = v;
  });
}

// ── Field builders ──
const attr = (target, extra = '') => `data-gm="${target}" ${extra} oninput="gmInput(this)"`;
function fRange(target, label, min, max, value, step = 1, extra = '') {
  return `<div class="ge-range"><span>${escHtml(label)}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" ${attr(target, extra)}><output>${value}</output></div>`;
}
function fColor(target, label, value) {
  return `<label><input type="color" value="${escHtml(value || '#000000')}" ${attr(target)}><span>${escHtml(label)}</span></label>`;
}
function fNumber(target, label, value) {
  return `<label class="gm-num"><span>${escHtml(label)}</span><input class="form-input" type="number" value="${value ?? ''}" ${attr(target)}></label>`;
}
function fCheck(target, label, checked, extra = '') {
  return `<label class="gm-check"><input type="checkbox" ${checked ? 'checked' : ''} ${attr(target, extra)}><span>${escHtml(label)}</span></label>`;
}
function fSelect(target, label, options, value, extra = '') {
  return `<label class="ge-field"><span>${escHtml(label)}</span><select class="form-select" ${attr(target, extra)}>
    ${options.map(([v, l]) => `<option value="${escHtml(v)}" ${String(v) === String(value) ? 'selected' : ''}>${escHtml(l)}</option>`).join('')}</select></label>`;
}
const group = (title, inner) => `<div class="gm-group"><div class="ge-sub">${escHtml(title)}</div>${inner}</div>`;

function fontOptions(current) {
  const fonts = [DEFAULT_FONT, ...projectFonts.filter(f => f !== DEFAULT_FONT)];
  if (current && !fonts.includes(current)) fonts.push(current);
  const label = (f) => f === DEFAULT_FONT ? t('gui_font_default') : baseName(f).replace(/\.(ttf|otf|ttc)$/i, '').replace(/-Regular$/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
  return fonts.map(f => [f, label(f)]);
}

const STATE_LABELS = { color: 'gui_color_idle', hover: 'gui_color_hover', selected: 'gui_color_selected' };

function textFields(id, btn = null) {
  const d = GM_ELEMENTS[id].text;
  const tx = btn ? { ...textOfEl(id), ...(btnItem(id, btn).style || {}) } : textOfEl(id);
  const tg = (k) => btn ? `e:${id}:items.${btn}.style.${k}` : d.bind?.[k] ? `s:${d.bind[k]}` : `e:${id}:text.${k}`;
  const colors = ['color', ...(d.states || [])].map(k => fColor(tg(k), t(STATE_LABELS[k]), tx[k] || tx.color)).join('');
  return group(t('gm_text'), `
    ${fSelect(tg('font'), t('gm_font'), fontOptions(tx.font), tx.font)}
    ${fRange(tg('size'), t('gm_size'), 8, 200, tx.size)}
    <div class="ge-colors">${colors}</div>
    <div class="gm-checks">${fCheck(tg('bold'), t('gm_bold'), tx.bold)}${fCheck(tg('italic'), t('gm_italic'), tx.italic)}</div>
    ${fRange(tg('kerning'), t('gm_kerning'), -5, 30, tx.kerning || 0, 0.5)}
    ${fRange(tg('outline'), t('gm_outline'), 0, 12, tx.outline || 0)}
    <div class="ge-colors">${fColor(tg('outlineColor'), t('gm_outline_color'), tx.outlineColor || '#000000')}</div>
    ${fRange(tg('shadowX'), t('gm_shadow_x'), -20, 20, tx.shadowX || 0)}
    ${fRange(tg('shadowY'), t('gm_shadow_y'), -20, 20, tx.shadowY || 0)}
    <div class="ge-colors">${fColor(tg('shadowColor'), t('gm_shadow_color'), tx.shadowColor || '#000000')}</div>
    ${fRange(tg('shadowOpacity'), t('gm_shadow_opacity'), 0, 100, tx.shadowOpacity ?? 60)}`);
}

function bgFields(id, base = '') {
  const d = GM_ELEMENTS[id].bg;
  const g = elOf(id);
  const e = base ? (getPath(g, base.slice(0, -1)) || {}) : g, b = e.bg || {};
  const kind = b.kind || 'keep';
  const dp = defaultPadding(id);
  const P = (k) => `e:${id}:${base}${k}`;
  const radio = (v, key) => `<label class="ge-radio"><input type="radio" name="gm-bg-${id}-${base}" value="${v}" ${kind === v ? 'checked' : ''} onchange="setBgKind('${id}', this.value, '${base}')"><span>${escHtml(t(key))}</span></label>`;
  let detail = '';
  if (kind === 'color') {
    const states = ['color', ...(d.states || [])];
    detail = `<div class="ge-colors">${states.map(k => fColor(P(`bg.${k}`), t(STATE_LABELS[k]), b[k] || b.color || '#000000')).join('')}</div>
      ${fRange(P('bg.opacity'), t('gui_opacity'), 0, 100, b.opacity ?? 80)}
      ${fRange(P('bg.radius'), t('gui_radius'), 0, 60, b.radius || 0)}
      ${fRange(P('bg.borderWidth'), t('gm_border'), 0, 12, b.borderWidth || 0)}
      <div class="ge-colors">${fColor(P('bg.borderColor'), t('gm_border_color'), b.borderColor || '#ffffff')}${(d.states || []).includes('hover') ? fColor(P('bg.borderHover'), t('gm_border_hover'), b.borderHover || b.borderColor || '#ffffff') : ''}</div>`;
  } else if (kind === 'image') {
    detail = ['idle', ...(d.states || [])].map(st => `<div class="ge-file-row">
      <button class="btn btn-secondary btn-sm" onclick="pickBgImage('${id}', '${st}', '${base}')">${icon('image', 13)}${escHtml(t('gm_pick_' + st))}</button>
      <span class="ge-file-name">${escHtml(b.files?.[st] ? baseName(b.files[st]) : b.images?.[st] ? baseName(b.images[st]) : t('gui_image_none'))}</span></div>`).join('')
      + fRange(P('bg.borders'), t('gm_image_borders'), 0, 120, b.borders ?? 12)
      + `<p class="ge-hint">${textOf('gm_image_borders_hint')}</p>`;
  } else if (kind === 'keep') {
    detail = `<p class="ge-hint">${textOf('gm_bg_keep_hint')}</p>`;
  }
  return group(t('gm_background'), `<div class="ge-radios gm-radios" role="radiogroup">${radio('keep', 'gm_bg_keep')}${radio('none', 'gm_bg_none')}${radio('color', 'gui_image_generated')}${radio('image', 'gui_image_own')}</div>
    ${detail}
    ${fRange(P('padX'), t('gm_padding_x'), 0, 120, e.padX ?? g.padX ?? dp.x)}
    ${fRange(P('padY'), t('gm_padding_y'), 0, 120, e.padY ?? g.padY ?? dp.y)}
    ${id === 'content' ? '' : fRange(P('minWidth'), t('gm_min_width'), 0, 900, e.minWidth ?? g.minWidth ?? 0)}`);
}

function setBgKind(id, kind, base = '') {
  if (kind === 'keep') setLayout(id, base + 'bg', null);
  else {
    const b = { ...(getPath(elOf(id), base + 'bg') || {}), kind };
    if (kind === 'color' && !b.color) Object.assign(b, { color: '#000000', hover: state.colors.accent, opacity: 70, radius: 8 });
    setLayout(id, base + 'bg', b);
  }
  renderInspector();
  markDirty();
  renderPreview();
}

async function pickBgImage(id, st, base = '') {
  const file = await window.guiApi.selectMediaFile('image');
  if (!file) return;
  const b = { ...(getPath(elOf(id), base + 'bg') || {}), kind: 'image' };
  b.files = { ...(b.files || {}), [st]: file };
  setLayout(id, base + 'bg', b);
  renderInspector();
  markDirty();
  renderPreview();
}

function itemsFields(id) {
  const buttons = menuButtons(id);
  return group(t('gm_buttons'), `<p class="ge-hint">${textOf('gm_buttons_hint')}</p>` + buttons.map(b => `<div class="gm-item">
    <input type="checkbox" ${b.show ? 'checked' : ''} data-off ${attr(`e:${id}:items.${b.id}.show`)} title="${textOf('gm_show')}">
    <input class="form-input" value="${escHtml(elOf(id).items?.[b.id]?.text || '')}" placeholder="${escHtml(b.original)}" ${attr(`e:${id}:items.${b.id}.text`)}>
    <button class="btn btn-secondary btn-sm gm-item-edit${b.free ? ' gm-has-pos' : ''}" title="${textOf('gm_btn_edit')}" onclick="selectEl('${id}', '${b.id}')">${icon('edit', 12)}</button>
  </div>`).join('') + (id === 'nav' ? `<p class="ge-hint">${textOf('gm_nav_items_hint')}</p>` : ''));
}

function layoutFields(id) {
  const d = GM_ELEMENTS[id], e = elOf(id);
  const u = project.height / 1080;
  let html = '';
  if (d.pos || d.posBind) {
    if (d.screen && screenProblems[d.screen]) html += `<p class="ge-hint gm-warn">${escHtml(t('gm_screen_changed', d.screen))}</p>`;
    else {
      const p = posOf(id);
      const at = p.x != null && p.y != null ? p : (() => { const n = document.querySelector(`#ge-stage [data-el="${id}"]`); return n ? measuredPos(id, n) : { x: 0, y: 0 }; })();
      html += `<div class="gm-nums">${fNumber(`p:${id}:x`, t('gui_x'), p.x ?? at.x)}${fNumber(`p:${id}:y`, t('gui_y'), p.y ?? at.y)}</div>`;
      if (!d.posBind) html += `<button class="btn btn-secondary btn-sm" onclick="resetElPos('${id}')">${icon('arrow-left', 12)}${escHtml(t('gm_pos_reset'))}</button>`;
      html += `<p class="ge-hint">${textOf(d.pos === 'content' ? 'gm_pos_hint_content' : 'gm_pos_hint')}</p>`;
    }
  }
  if (d.rect) {
    const r = id === 'content' ? contentRect() : { w: e.w || 0, h: e.h || 0 };
    html += `<div class="gm-nums">${fNumber(`e:${id}:w`, t(d.rect === 'min' ? 'gm_min_width' : 'gui_width'), r.w)}${fNumber(`e:${id}:h`, t(d.rect === 'min' ? 'gm_min_height' : 'gm_height'), r.h)}</div>`;
    if (id === 'content') html += `<p class="ge-hint">${textOf('gm_content_hint')}</p>`;
  }
  if (d.orient && !(d.screen && screenProblems[d.screen])) {
    html += fSelect(`e:${id}:orient`, t('gm_orient'), [['v', t('gm_vertical')], ['h', t('gm_horizontal')]], e.orient || d.orient, `data-default="${d.orient}"`);
  }
  if (d.spacing) html += fRange(`s:${d.spacing}`, t('gui_choice_spacing'), 0, 120, getPath(state, d.spacing));
  if (d.layoutSpacing != null && !(d.screen && screenProblems[d.screen])) html += fRange(`e:${id}:spacing`, t('gui_choice_spacing'), 0, 400, e.spacing ?? Math.round(d.layoutSpacing * u));
  if (d.layoutGap != null && !screenProblems.confirm) html += fRange(`e:${id}:gap`, t('gm_gap_question'), 0, 300, e.gap ?? Math.round(d.layoutGap * u));
  if (d.canHide) html += fCheck(`e:${id}:show`, t('gm_show'), e.show !== false, 'data-off');
  if (id === 'slider') html += fRange('s:prefs.sliderSize', t('gm_height'), 10, 80, state.prefs.sliderSize);
  return html ? group(t('gm_layout'), html) : '';
}

function resetElPos(id) {
  setLayout(id, 'y', null);
  if (!GM_ELEMENTS[id].bindX) setLayout(id, 'x', null);
  if (id === 'content') { setLayout(id, 'w', null); setLayout(id, 'h', null); }
  layoutChanged();
  renderInspector();
}

function resetEl(id) {
  delete state.layout.els[id];
  markDirty();
  renderPreview();
  renderInspector();
}

// Inspector of one button of a group: its text, image, own place and own look
function buttonPanel(id, btn) {
  const b = menuButtons(id).find(x => x.id === btn);
  if (!b) return '';
  const it = btnItem(id, btn);
  const P = (k) => `e:${id}:items.${btn}.${k}`;
  const image = it.kind === 'image';
  const pick = (st) => `<div class="ge-file-row"><button class="btn btn-secondary btn-sm" onclick="pickButtonImage('${id}', '${btn}', '${st}')">${icon('image', 13)}${escHtml(t('gm_pick_' + st))}</button>
    <span class="ge-file-name">${escHtml(it.files?.[st] ? baseName(it.files[st]) : it.images?.[st] ? baseName(it.images[st]) : t(st === 'hover' ? 'gm_btn_hover_auto' : 'gui_image_none'))}</span></div>`;
  return `<div class="gm-insp-head"><span class="gm-insp-title">${escHtml(t('gm_btn_title', b.text))}</span>
      ${elOf(id).items?.[btn] ? `<button class="btn btn-secondary btn-sm" onclick="resetButton('${id}', '${btn}')">${escHtml(t('gm_reset_el'))}</button>` : ''}</div>
    <button class="btn btn-secondary btn-sm gm-back" onclick="selectEl('${id}')">${icon('arrow-left', 12)}${escHtml(t('gm_btn_back', t('gm_el_' + id)))}</button>
    ${group(t('gm_btn_button'), `
      ${fCheck(P('show'), t('gm_show'), b.show, 'data-off data-rerender')}
      <label class="ge-field"><span>${escHtml(t('gm_btn_label'))}</span><input class="form-input" value="${escHtml(it.text || '')}" placeholder="${escHtml(b.original)}" ${attr(P('text'))}></label>
      ${fSelect(P('kind'), t('gm_btn_kind'), [['text', t('gm_btn_kind_text')], ['image', t('gm_btn_kind_image')]], it.kind || 'text', 'data-default="text" data-rerender')}
      ${image ? pick('idle') + pick('hover') + fRange(P('zoom'), t('gm_zoom'), 10, 300, it.zoom ?? 100) : ''}`)}
    ${group(t('gm_layout'), `
      <label class="gm-check"><input type="checkbox" ${it.free ? 'checked' : ''} onchange="setButtonFree('${id}', '${btn}', this.checked)"><span>${escHtml(t('gm_btn_own_position'))}</span></label>
      ${it.free ? `<div class="gm-nums">${fNumber(P('x'), t('gui_x'), it.x ?? 0)}${fNumber(P('y'), t('gui_y'), it.y ?? 0)}</div>` : ''}
      <p class="ge-hint">${textOf(it.free ? 'gm_btn_free_hint' : 'gm_btn_group_hint')}</p>`)}
    ${image ? '' : `<p class="ge-hint">${textOf('gm_btn_style_hint')}</p>${textFields(id, btn)}${bgFields(id, `items.${btn}.`)}`}`;
}

async function pickButtonImage(id, btn, st) {
  const file = await window.guiApi.selectMediaFile('image');
  if (!file) return;
  setLayout(id, `items.${btn}.kind`, 'image');
  setLayout(id, `items.${btn}.files.${st}`, file);
  markDirty();
  renderPreview();
  renderInspector();
}

function resetButton(id, btn) {
  setLayout(id, `items.${btn}`, null);
  markDirty();
  renderPreview();
  renderInspector();
}

const PART_NAMES = { gamemenu: 'gui_menu_background', menuoverlay: 'gm_overlay', slot: 'gm_slot_background', frame: 'gm_frame', confirmoverlay: 'gm_confirm_overlay', slider: 'gm_sliders' };

function renderInspector() {
  const box = document.getElementById('gm-inspector');
  if (!box || !state?.layout) return;
  const ids = Object.keys(GM_ELEMENTS).filter(id => GM_ELEMENTS[id].tabs.includes(previewMode));
  // Tabs without parts to select (dialogue, choice) have no inspector
  box.hidden = !ids.length;
  if (!ids.length) return;
  const chips = `<div class="gm-chips">${ids.map(id => `<button class="gm-chip${id === selectedEl ? ' active' : ''}" onclick="selectEl('${id}')">${escHtml(t('gm_el_' + id))}</button>`).join('')}</div>`;
  if (selectedEl && selectedBtn) {
    box.innerHTML = buttonPanel(selectedEl, selectedBtn) || '';
    return;
  }
  if (!selectedEl) {
    box.innerHTML = `<div class="gm-insp-head"><span class="gm-insp-title">${textOf('gm_inspector')}</span></div>${chips}<p class="ge-hint">${textOf('gm_inspector_hint')}</p>`;
    return;
  }
  const d = GM_ELEMENTS[selectedEl];
  const parts = (d.parts || []).map(p => `<div class="ge-sub">${escHtml(t(PART_NAMES[p]))}</div><div class="ge-image" data-image="${p}"></div>`).join('');
  box.innerHTML = `<div class="gm-insp-head"><span class="gm-insp-title">${escHtml(t('gm_el_' + selectedEl))}</span>
      ${state.layout.els[selectedEl] ? `<button class="btn btn-secondary btn-sm" onclick="resetEl('${selectedEl}')">${escHtml(t('gm_reset_el'))}</button>` : ''}</div>
    ${chips}
    ${layoutFields(selectedEl)}
    ${d.items && !(d.screen && screenProblems[d.screen]) ? itemsFields(d.items) : ''}
    ${d.text ? textFields(selectedEl) : ''}
    ${d.bg ? bgFields(selectedEl) : ''}
    ${parts}`;
  for (const p of d.parts || []) renderImageControl(p);
}

// ── The whole game: transitions, sounds, cursor ──

const TRANSITION_KINDS = ['keep', 'none', 'dissolve', 'fade', 'pixellate', 'wipeleft', 'slideleft', 'slideup'];

function renderGlobal() {
  const box = document.getElementById('gm-global');
  if (!box || !state?.layout) return;
  const g = state.layout.global;
  const tr = (k) => {
    const cur = g.transitions?.[k];
    return `<div class="gm-trans">${fSelect(`g:transitions.${k}.kind`, t('gm_trans_' + k), TRANSITION_KINDS.map(v => [v === 'keep' ? '' : v, t('gm_tr_' + v)]), cur?.kind || '', 'data-rerender')}
      ${cur && cur.kind !== 'none' ? fRange(`g:transitions.${k}.time`, t('gm_seconds'), 0.1, 2, cur.time ?? 0.3, 0.1) : ''}</div>`;
  };
  const sound = (k, key) => `<div class="gm-sound">${fSelect(`g:${k}`, t(key), [['', t('gm_sound_none')], ...audioFiles.map(f => [f, f])], g[k] || '')}
    <button class="btn btn-secondary btn-sm" title="${textOf('gm_play')}" onclick="playSound('${k}')" ${g[k] ? '' : 'disabled'}>${icon('play', 11)}</button></div>`;
  const c = g.cursor || {};
  const cursorName = c.file ? baseName(c.file) : c.image ? baseName(c.image) : t('gm_cursor_default');
  box.innerHTML = `
    ${group(t('gm_transitions'), `<p class="ge-hint">${textOf('gm_transitions_hint')}</p>${tr('enter')}${tr('intra')}${tr('exit')}
      <button class="btn btn-secondary btn-sm" onclick="playMenuTransition(true)">${icon('play', 11)}${escHtml(t('gm_try_transition'))}</button>`)}
    ${group(t('gm_sounds'), `<p class="ge-hint">${textOf('gm_sounds_hint')}</p>${sound('hoverSound', 'gm_sound_hover')}${sound('clickSound', 'gm_sound_click')}`)}
    ${group(t('gm_cursor'), `<p class="ge-hint">${textOf('gm_cursor_hint')}</p>
      <div class="ge-file-row"><button class="btn btn-secondary btn-sm" onclick="pickCursor()">${icon('image', 13)}${escHtml(t('gm_cursor_pick'))}</button>
        <span class="ge-file-name">${escHtml(cursorName)}</span>
        ${c.file || c.image ? `<button class="btn btn-secondary btn-sm" onclick="clearCursor()">${escHtml(t('gm_cursor_clear'))}</button>` : ''}</div>
      ${c.file || c.image ? fRange('g:cursor.x', t('gm_cursor_x'), 0, 128, c.x || 0) + fRange('g:cursor.y', t('gm_cursor_y'), 0, 128, c.y || 0) : ''}`)}`;
  applyCursorPreview();
}

async function pickCursor() {
  const file = await window.guiApi.selectMediaFile('image');
  if (!file) return;
  setDeep(state.layout.global, 'cursor.file', file);
  markDirty();
  renderGlobal();
}
function clearCursor() {
  setDeep(state.layout.global, 'cursor', null);
  markDirty();
  renderGlobal();
}
function applyCursorPreview() {
  const c = state.layout.global.cursor;
  const src = c?.file ? fileURL(c.file) : c?.image ? getGameFileURL(c.image) : '';
  document.getElementById('ge-stage').style.cursor = src ? `url('${src}') ${c.x || 0} ${c.y || 0}, auto` : '';
}

function playSound(key) {
  const f = state.layout.global[key];
  if (f) new Audio(getGameFileURL(f)).play().catch(() => {});
}

// The preview changes tab with the transition between menus
function playMenuTransition(force) {
  if (SECTION !== 'menus' || !state?.layout) return;
  const tr = state.layout.global.transitions?.intra;
  if (!tr || tr.kind === 'none') { if (force) notify(t('gm_no_transition'), 'ok'); return; }
  const stage = document.getElementById('ge-stage');
  const ms = (tr.time ?? 0.3) * 1000;
  const frames = {
    dissolve: [{ opacity: 0 }, { opacity: 1 }],
    fade: [{ filter: 'brightness(1)' }, { filter: 'brightness(0)' }, { filter: 'brightness(1)' }],
    pixellate: [{ filter: 'blur(14px)' }, { filter: 'blur(0)' }],
    wipeleft: [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }],
    slideleft: [{ translate: '100% 0' }, { translate: '0 0' }],
    slideup: [{ translate: '0 100%' }, { translate: '0 0' }]
  }[tr.kind];
  if (frames) stage.animate(frames, { duration: ms, easing: 'ease-in-out' });
}

async function initMenusPanels() {
  if (window.guiApi.listAudioFiles) audioFiles = await window.guiApi.listAudioFiles() || [];
  setupMenuSelection();
  renderInspector();
  renderGlobal();
}
