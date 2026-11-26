// ═══════════════════════════════════════════════════════════
// NovelBlocks — Game menus editor: the GUI editor page opened with
// ?section=menus (gui-editor-renderer.js). Its values (gui.rpy defines
// and gui.about of options.rpy), the previews of Ren'Py's standard menu
// screens (save/load, preferences, history, about, confirmation, quick
// menu) and what can be dragged in them. Loaded in both sections, so each
// editor knows every value and writes only the ones it changed.
// ═══════════════════════════════════════════════════════════

Object.assign(DEFINES, {
  'menus.titleSize': 'gui.title_text_size', 'menus.labelSize': 'gui.label_text_size',
  'menus.navX': 'gui.navigation_xpos', 'menus.navSpacing': 'gui.navigation_spacing',
  'slots.cols': 'gui.file_slot_cols', 'slots.rows': 'gui.file_slot_rows',
  'slots.width': 'gui.slot_button_width', 'slots.height': 'gui.slot_button_height',
  'slots.textSize': 'gui.slot_button_text_size', 'slots.textXalign': 'gui.slot_button_text_xalign',
  'slots.idleColor': 'gui.slot_button_text_idle_color', 'slots.selectedColor': 'gui.slot_button_text_selected_idle_color',
  'slots.spacing': 'gui.slot_spacing', 'slots.pageSpacing': 'gui.page_spacing',
  'thumb.width': 'config.thumbnail_width', 'thumb.height': 'config.thumbnail_height',
  'prefs.spacing': 'gui.pref_spacing', 'prefs.buttonSpacing': 'gui.pref_button_spacing', 'prefs.sliderSize': 'gui.slider_size',
  'history.height': 'gui.history_height',
  'history.nameX': 'gui.history_name_xpos', 'history.nameY': 'gui.history_name_ypos',
  'history.nameWidth': 'gui.history_name_width', 'history.nameXalign': 'gui.history_name_xalign',
  'history.textX': 'gui.history_text_xpos', 'history.textY': 'gui.history_text_ypos',
  'history.textWidth': 'gui.history_text_width', 'history.textXalign': 'gui.history_text_xalign',
  'quick.textSize': 'gui.quick_button_text_size',
  'quick.idleColor': 'gui.quick_button_text_idle_color', 'quick.selectedColor': 'gui.quick_button_text_selected_color'
});

// What can be dragged in the menus' previews
Object.assign(DRAGS, {
  'nav': { keys: ['menus.navX'], apply: (v, dx) => [v[0] + dx] },
  'slot-size': { keys: ['slots.width', 'slots.height'], apply: (v, dx, dy) => [v[0] + dx, v[1] + dy] },
  'history-name': { keys: ['history.nameX', 'history.nameY'], apply: (v, dx, dy) => [v[0] + dx, v[1] + dy] },
  'history-text': { keys: ['history.textX', 'history.textY'], apply: (v, dx, dy) => [v[0] + dx, v[1] + dy] },
  'history-text-width': { keys: ['history.textWidth'], apply: (v, dx) => [v[0] + dx] },
  'history-height': { keys: ['history.height'], apply: (v, dx, dy) => [v[0] + dy] }
});

// Text of gui.about in options.rpy (_p: lines join, a blank line starts a paragraph).
// "[" and "{" are written doubled, so they show as they are and never break the game
const ABOUT_RE = /^([ \t]*define[ \t]+gui\.about[ \t]*=[ \t]*)_p\(\s*"""([\s\S]*?)"""\s*\)/m;
function readAbout(options) {
  const m = ABOUT_RE.exec(options);
  if (!m) return '';
  return m[2].replace(/^\n/, '').replace(/\s+$/, '').split('\n').map(l => l.trim()).join('\n')
    .replace(/\\"/g, '"').replace(/\\\\/g, '\\').replace(/\[\[/g, '[').replace(/\{\{/g, '{');
}
function aboutCode(text) {
  const body = text.replace(/\s+$/, '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\[/g, '[[').replace(/\{/g, '{{');
  return `_p("""\n${body}\n""")`;
}

// Borders(…) of a gui define, as [left, top, right, bottom]
function readBorders(name) {
  const raw = readDefineRaw(guiText, name);
  const m = raw && /^Borders\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(raw);
  return m ? m.slice(1, 5).map(Number) : null;
}

let gameInfo = { name: '', version: '' };

function loadMenuState(s, { num, options }) {
  const frac = (name, def) => { const v = readDefineValue(guiText, name); return typeof v === 'number' ? v : def; };
  const color = (name, def) => hex6(readDefineValue(guiText, name), def);
  s.menus = { titleSize: num('gui.title_text_size', 75), labelSize: num('gui.label_text_size', 36), navX: num('gui.navigation_xpos', 60), navSpacing: num('gui.navigation_spacing', 6) };
  s.slots = {
    cols: frac('gui.file_slot_cols', 3), rows: frac('gui.file_slot_rows', 2),
    width: num('gui.slot_button_width', 414), height: num('gui.slot_button_height', 309),
    textSize: num('gui.slot_button_text_size', 21), textXalign: frac('gui.slot_button_text_xalign', 0.5),
    idleColor: color('gui.slot_button_text_idle_color', '#888888'), selectedColor: color('gui.slot_button_text_selected_idle_color', '#ffffff'),
    spacing: num('gui.slot_spacing', 15), pageSpacing: num('gui.page_spacing', 0)
  };
  s.thumb = { width: num('config.thumbnail_width', 384), height: num('config.thumbnail_height', 216) };
  s.prefs = { spacing: num('gui.pref_spacing', 15), buttonSpacing: num('gui.pref_button_spacing', 0), sliderSize: num('gui.slider_size', 38) };
  s.history = {
    height: num('gui.history_height', 210),
    nameX: num('gui.history_name_xpos', 233), nameY: num('gui.history_name_ypos', 0), nameWidth: num('gui.history_name_width', 233), nameXalign: frac('gui.history_name_xalign', 1),
    textX: num('gui.history_text_xpos', 255), textY: num('gui.history_text_ypos', 3), textWidth: num('gui.history_text_width', 1110), textXalign: frac('gui.history_text_xalign', 0)
  };
  s.quick = { textSize: num('gui.quick_button_text_size', 21), idleColor: color('gui.quick_button_text_idle_color', '#888888'), selectedColor: color('gui.quick_button_text_selected_color', '#ffffff') };
  s.about = { text: readAbout(options) };
  const opt = (name) => { const m = new RegExp(`^\\s*define\\s+config\\.${name}\\s*=\\s*(?:_\\(\\s*)?["']([^"']*)["']`, 'm').exec(options); return m ? m[1] : ''; };
  gameInfo = { name: opt('name'), version: opt('version') };
}

// gui.about lives in options.rpy
async function saveMenuExtras() {
  if (state.about.text === loaded.about.text) return;
  let options = await window.guiApi.readFile(OPTIONS_FILE) || '';
  const code = aboutCode(state.about.text);
  options = ABOUT_RE.test(options) ? options.replace(ABOUT_RE, (all, start) => start + code)
    : options.replace(/\s*$/, '') + `\n\ndefine gui.about = ${code}\n`;
  if (!await window.guiApi.writeFile(OPTIONS_FILE, options)) throw new Error(OPTIONS_FILE);
}

// ── Drawn sliders: a bar (as a frame) and its thumb, normal and hovered ──
function sliderBorders() {
  const r = state.images.slider.radius;
  const b = Math.max(6, Math.min(r, Math.floor(state.prefs.sliderSize / 2)));
  return { x: b, y: b };
}
function drawSliderThumb(hover) {
  const img = state.images.slider;
  const h = Math.max(8, state.prefs.sliderSize), w = Math.max(10, Math.round(h * 0.45));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = rgba(hover ? img.hoverColor : img.thumbColor, 100);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(0, 0, w, h, Math.min(img.radius, w / 2)); else ctx.rect(0, 0, w, h);
  ctx.fill();
  return c;
}

// Background of a framed part: its borders from gui.rpy when it is an image of the project
function framedBackground(part, index = 0) {
  const img = state.images[part];
  const b = img.source !== 'generated' && readBorders(FRAMED_PARTS[part]);
  if (!b) return partBackground(part, index);
  const src = img.source === 'image' && img.files[index] ? fileURL(img.files[index]) : getGameFileURL(IMAGE_FILES[part][index]) + '?' + loadStamp;
  return `border-style: solid; border-color: transparent; border-width: ${b[1]}px ${b[2]}px ${b[3]}px ${b[0]}px; border-image: url('${src}') ${b[1]} ${b[2]} ${b[3]} ${b[0]} fill stretch;`;
}

function sliderHtml(value, hover) {
  const img = state.images.slider;
  const size = state.prefs.sliderSize;
  const u = project.height / 1080;
  const thumb = img.source === 'generated' ? drawSliderThumb(hover).toDataURL('image/png')
    : img.source === 'image' && img.files[hover ? 3 : 2] ? fileURL(img.files[hover ? 3 : 2])
      : getGameFileURL(IMAGE_FILES.slider[hover ? 3 : 2]) + '?' + loadStamp;
  return `<div class="gm-slider" style="width: ${Math.round(525 * u)}px; height: ${size}px;">
    <div class="gm-slider-bar" style="${framedBackground('slider', hover ? 1 : 0)}"></div>
    <img class="gm-slider-thumb" src="${thumb}" alt="" style="left: ${value}%; height: ${size}px;" onerror="this.remove()">
  </div>`;
}

// ── Previews ──

const textOf = (key) => escHtml(t(key));

// Ren'Py's game menu: background, overlay, navigation on the left, title and content
function gameMenuHtml(selected, titleKey, content) {
  const s = state, u = project.height / 1080;
  const nav = ['history', 'save', 'load', 'prefs', 'mainmenu', 'about', 'help', 'quit'];
  const navColor = (k, i) => k === selected ? s.colors.selected : i === 2 && k !== selected ? s.colors.hover : s.colors.idle;
  return `<div class="ge-gamemenu" style="${partBackground('gamemenu')}"></div>
    <div class="ge-gamemenu" style="${partBackground('menuoverlay')}"></div>
    <div class="gm-nav" data-drag="nav" title="${textOf('gui_drag_move')}" style="left: ${s.menus.navX}px; gap: ${s.menus.navSpacing}px;">
      ${nav.map((k, i) => `<div style="${textStyle(s.fonts.interface, s.sizes.interface, navColor(k, i))}">${textOf('gm_nav_' + k)}</div>`).join('')}
    </div>
    <div class="gm-return" style="left: ${s.menus.navX}px; bottom: ${Math.round(45 * u)}px; ${textStyle(s.fonts.interface, s.sizes.interface, s.colors.idle)}">${textOf('gm_nav_return')}</div>
    <div class="gm-title" style="left: ${Math.round(75 * u)}px; height: ${Math.round(180 * u)}px; ${textStyle(s.fonts.interface, s.menus.titleSize, s.colors.accent)}">${textOf(titleKey)}</div>
    <div class="gm-content" style="left: ${Math.round(480 * u)}px; top: ${Math.round(195 * u)}px; width: ${project.width - Math.round(510 * u)}px; height: ${project.height - Math.round(240 * u)}px;">${content}</div>`;
}

function labelHtml(key, extra = '') {
  return `<div class="gm-label" style="${textStyle(state.fonts.interface, state.menus.labelSize, state.colors.accent)} ${extra}">${textOf(key)}</div>`;
}

function commonPreview() {
  const s = state;
  const btn = (key, color) => `<div style="${textStyle(s.fonts.interface, s.sizes.interface, color)}">${textOf(key)}</div>`;
  return gameMenuHtml('prefs', 'gm_nav_prefs', `<div class="gm-column">
    ${labelHtml('gm_pref_display')}
    ${btn('gm_pref_window', s.colors.selected)}${btn('gm_pref_fullscreen', s.colors.hover)}
    ${labelHtml('gm_pref_skip', `margin-top: ${s.prefs.spacing}px;`)}
    ${btn('gm_pref_unseen', s.colors.idle)}
    <p style="${textStyle(s.fonts.interface, s.sizes.interface, s.colors.interface)} margin-top: ${s.prefs.spacing * 2}px;">${textOf('gm_common_sample')}</p>
  </div>`);
}

function saveLoadPreview() {
  const s = state, sl = s.slots, u = project.height / 1080;
  const i = document.getElementById('ge-bg').value;
  const bg = i !== '' && backgrounds[+i];
  const slot = (n) => {
    const hover = n === 1, filled = n < 3;
    const color = hover ? s.colors.hover : sl.idleColor;
    const text = textStyle(s.fonts.interface, sl.textSize, color) + ` text-align: ${['left', 'center', 'right'][Math.round(sl.textXalign * 2)]};`;
    return `<div class="gm-slot" style="width: ${sl.width}px; height: ${sl.height}px; ${framedBackground('slot', hover ? 1 : 0)}">
      <div class="gm-thumb" style="width: ${s.thumb.width}px; height: ${s.thumb.height}px;">${filled && bg ? `<img src="${getGameFileURL(bg.path)}" alt="" onerror="this.remove()">` : ''}</div>
      <div style="${text}">${filled ? textOf('gm_slot_time') : textOf('gm_slot_empty')}</div>
      ${filled ? `<div style="${text}">${textOf('gm_slot_name')}</div>` : ''}
      ${n === 0 ? `<div class="ge-handle gm-handle-corner" data-drag="slot-size" title="${textOf('gui_drag_size')}"></div>` : ''}
    </div>`;
  };
  const count = Math.max(1, sl.cols) * Math.max(1, sl.rows);
  const pages = ['<', 'A', 'Q', '1', '2', '3', '4', '5', '6', '7', '8', '9', '>'];
  return gameMenuHtml('save', 'gm_nav_save', `
    <div class="gm-page-label" style="${textStyle(s.fonts.interface, s.menus.labelSize, s.colors.accent)}">${textOf('gm_page_1')}</div>
    <div class="gm-slots" style="grid-template-columns: repeat(${sl.cols}, ${sl.width}px); gap: ${sl.spacing}px;">
      ${Array.from({ length: count }, (_, n) => slot(n)).join('')}
    </div>
    <div class="gm-pages" style="gap: ${sl.pageSpacing}px;">
      ${pages.map(p => `<div style="padding: ${Math.round(6 * u)}px ${Math.round(15 * u)}px; ${textStyle(s.fonts.interface, s.sizes.interface, p === '1' ? s.colors.selected : s.colors.idle)}">${p}</div>`).join('')}
    </div>`);
}

function prefsPreview() {
  const s = state, p = s.prefs, u = project.height / 1080;
  const fg = (kind, on) => getGameFileURL(`gui/button/${kind}_${on ? 'selected_' : ''}foreground.png`) + '?' + loadStamp;
  const button = (kind, key, on, hover) => `<div class="gm-pref-button" style="padding-left: ${Math.round(27 * u)}px; ${textStyle(s.fonts.interface, s.sizes.interface, on ? s.colors.selected : hover ? s.colors.hover : s.colors.idle)}">
    <img class="gm-fg" src="${fg(kind, on)}" alt="" onerror="this.remove()">${textOf(key)}</div>`;
  const label = (key) => labelHtml(key, `margin: ${p.spacing}px 0 3px;`);
  const box = (inner, width = 338) => `<div class="gm-pref-box" style="width: ${Math.round(width * u)}px; gap: ${p.buttonSpacing}px;">${inner}</div>`;
  const slider = (key, value, hover) => label(key) + sliderHtml(value, hover);
  return gameMenuHtml('prefs', 'gm_nav_prefs', `
    <div class="gm-pref-row">
      ${box(label('gm_pref_display') + button('radio', 'gm_pref_window', true) + button('radio', 'gm_pref_fullscreen', false, true))}
      ${box(label('gm_pref_skip') + button('check', 'gm_pref_unseen', false) + button('check', 'gm_pref_after_choices', false) + button('check', 'gm_pref_transitions', true))}
    </div>
    <div class="gm-pref-row" style="margin-top: ${p.spacing * 4}px;">
      ${box(slider('gm_pref_text_speed', 60, false) + slider('gm_pref_auto_forward', 35, false), 600)}
      ${box(slider('gm_pref_music', 80, true) + slider('gm_pref_sound', 70, false), 600)}
    </div>`);
}

function historyPreview() {
  const s = state, h = s.history;
  const entries = [['gui_sample_name', 'gm_history_1'], ['gm_history_name_2', 'gm_history_2'], ['gui_sample_name', 'gm_history_3']];
  return gameMenuHtml('history', 'gm_nav_history', entries.map(([name, text], i) => `
    <div class="gm-history" style="height: ${h.height}px;">
      <div class="gm-history-name" ${i ? '' : `data-drag="history-name" title="${textOf('gui_drag_move')}"`} style="left: ${h.nameX}px; top: ${h.nameY}px; width: ${h.nameWidth}px;
        transform: translateX(-${h.nameXalign * 100}%); text-align: ${['left', 'center', 'right'][Math.round(h.nameXalign * 2)]}; ${textStyle(s.fonts.name, s.menus.labelSize, s.colors.accent)}">${textOf(name)}</div>
      <div class="gm-history-text" ${i ? '' : `data-drag="history-text" title="${textOf('gui_drag_move')}"`} style="left: ${h.textX}px; top: ${h.textY}px; width: ${h.textWidth}px;
        transform: translateX(-${h.textXalign * 100}%); text-align: ${['left', 'center', 'right'][Math.round(h.textXalign * 2)]}; ${textStyle(s.fonts.text, s.sizes.text, s.colors.text)}">${textOf(text)}${i ? '' : `<div class="ge-handle ge-handle-right" data-drag="history-text-width" title="${textOf('gui_drag_width')}"></div>`}</div>
      ${i ? '' : `<div class="ge-handle gm-handle-bottom" data-drag="history-height" title="${textOf('gui_drag_height')}"></div>`}
    </div>`).join(''));
}

function aboutPreview() {
  const s = state;
  const text = (inner) => `<p style="${textStyle(s.fonts.text, s.sizes.text, s.colors.text)}">${inner}</p>`;
  const paragraphs = s.about.text.split(/\n\s*\n/).map(p => p.trim().replace(/\s*\n\s*/g, ' ')).filter(Boolean);
  return gameMenuHtml('about', 'gm_nav_about', `<div class="gm-column">
    <div class="gm-label" style="${textStyle(s.fonts.interface, s.menus.labelSize, s.colors.accent)}">${escHtml(gameInfo.name || t('gm_about_game'))}</div>
    ${text(escHtml(t('gm_about_version', gameInfo.version || '1.0')))}
    ${paragraphs.map(p => text(escHtml(p))).join('') || `<p class="gm-empty">${textOf('gm_about_empty')}</p>`}
    ${text(textOf('gm_about_renpy'))}
  </div>`);
}

function confirmPreview() {
  const s = state, u = project.height / 1080;
  return backgroundHtml() + `<div class="ge-gamemenu" style="${partBackground('confirmoverlay')}"></div>
    <div class="gm-confirm" style="gap: ${Math.round(45 * u)}px; ${framedBackground('frame')}">
      <div style="${textStyle(s.fonts.interface, s.sizes.interface, s.colors.interface)}">${textOf('gm_confirm_quit')}</div>
      <div class="gm-confirm-buttons" style="gap: ${Math.round(150 * u)}px;">
        <div style="${textStyle(s.fonts.interface, s.sizes.interface, s.colors.hover)}">${textOf('gm_yes')}</div>
        <div style="${textStyle(s.fonts.interface, s.sizes.interface, s.colors.idle)}">${textOf('gm_no')}</div>
      </div>
    </div>`;
}

function quickPreview() {
  const s = state, u = project.height / 1080;
  const items = ['back', 'history', 'skip', 'auto', 'save', 'qsave', 'qload', 'prefs'];
  return backgroundHtml() + `
    <div class="ge-textbox" style="height: ${s.textbox.height}px; ${partBackground('textbox')}">
      <div class="ge-dialogue" style="left: ${s.dialogue.xpos}px; top: ${s.dialogue.ypos}px; width: ${s.dialogue.width}px; ${textStyle(s.fonts.text, s.sizes.text, s.colors.text)}">${textOf('gui_sample_text')}</div>
    </div>
    <div class="gm-quick">
      ${items.map(k => `<div style="padding: ${Math.round(6 * u)}px ${Math.round(15 * u)}px 0; ${textStyle(s.fonts.interface, s.quick.textSize, k === 'auto' ? s.quick.selectedColor : k === 'save' ? s.colors.hover : s.quick.idleColor)}">${textOf('gm_quick_' + k)}</div>`).join('')}
    </div>`;
}

function renderMenuPreview(mode) {
  const previews = { common: commonPreview, saveload: saveLoadPreview, prefs: prefsPreview, history: historyPreview, about: aboutPreview, confirm: confirmPreview, quick: quickPreview };
  return (previews[mode] || commonPreview)();
}
