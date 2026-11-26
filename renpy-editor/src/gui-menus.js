// ═══════════════════════════════════════════════════════════
// NovelBlocks — Game menus editor: the GUI editor page opened with
// ?section=menus (gui-editor-renderer.js). Its values (gui.rpy defines,
// gui.about of options.rpy and the free layout of game_menus_custom.rpy,
// gui-menus-code.js), the previews of Ren'Py's menu screens, and the
// parts of them that can be selected and dragged (the inspector is
// gui-menus-inspector.js). Loaded in both sections, so each editor knows
// every value and writes only the ones it changed.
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

// Handles that resize (moving is done by selecting and dragging the parts, below)
Object.assign(DRAGS, {
  'slot-size': { keys: ['slots.width', 'slots.height'], apply: (v, dx, dy) => [v[0] + dx, v[1] + dy] },
  'history-text-width': { keys: ['history.textWidth'], apply: (v, dx) => [v[0] + dx] },
  'history-height': { keys: ['history.height'], apply: (v, dx, dy) => [v[0] + dy] }
});

const r2 = (n) => Math.round(n * 100) / 100;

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

// gui.about lives in options.rpy; the free layout in game_menus_custom.rpy
async function saveMenuExtras() {
  if (state.about.text !== loaded.about.text) {
    let options = await window.guiApi.readFile(OPTIONS_FILE) || '';
    const code = aboutCode(state.about.text);
    options = ABOUT_RE.test(options) ? options.replace(ABOUT_RE, (all, start) => start + code)
      : options.replace(/\s*$/, '') + `\n\ndefine gui.about = ${code}\n`;
    if (!await window.guiApi.writeFile(OPTIONS_FILE, options)) throw new Error(OPTIONS_FILE);
  }
  await saveMenuLayout();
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

// ═══ The parts of the menus that can be selected ═══
// pos: where its position is measured from ('screen' or the 'content' area); posBind: a
// position kept in gui.rpy; text/bg: the Ren'Py styles its text and background change;
// bind: text values kept in gui.rpy; parts: images of the GUI editor it uses

const GAME_TABS = ['common', 'saveload', 'prefs', 'history', 'about'];
const buttonText = (s, size) => ({ font: s.fonts.interface, size: size ?? s.sizes.interface, color: s.colors.idle, hover: s.colors.hover, selected: s.colors.selected });
const labelText = (s) => ({ font: s.fonts.interface, size: s.menus.labelSize, color: s.colors.accent });

const GM_ELEMENTS = {
  background: { tabs: GAME_TABS, parts: ['gamemenu', 'menuoverlay'] },
  title: { tabs: GAME_TABS, pos: 'screen', canHide: true,
    text: { style: 'game_menu_label_text', defaults: s => ({ font: s.fonts.interface, size: s.menus.titleSize, color: s.colors.accent }), bind: { size: 'menus.titleSize' } } },
  nav: { tabs: GAME_TABS, pos: 'screen', bindX: 'menus.navX', orient: 'v', spacing: 'menus.navSpacing', items: 'nav', screen: 'navigation',
    text: { style: 'navigation_button_text', states: ['hover', 'selected'], defaults: s => buttonText(s) },
    bg: { style: 'navigation_button', states: ['hover', 'selected'] } },
  return: { tabs: GAME_TABS, pos: 'screen',
    text: { style: 'return_button_text', states: ['hover'], defaults: s => buttonText(s) },
    bg: { style: 'return_button', states: ['hover'] } },
  content: { tabs: GAME_TABS, pos: 'screen', rect: true,
    bg: { style: 'game_menu_content_frame', states: [] } },
  pageLabel: { tabs: ['saveload'], pos: 'content', screen: 'file_slots',
    text: { style: 'page_label_text', states: ['hover'], defaults: s => ({ ...labelText(s), hover: s.colors.hover }) } },
  slots: { tabs: ['saveload'], pos: 'content', screen: 'file_slots', parts: ['slot'],
    text: { style: 'slot_button_text', states: ['hover', 'selected'], bind: { size: 'slots.textSize', color: 'slots.idleColor', selected: 'slots.selectedColor' },
      defaults: s => ({ font: s.fonts.interface, size: s.slots.textSize, color: s.slots.idleColor, hover: s.colors.hover, selected: s.slots.selectedColor }) } },
  pages: { tabs: ['saveload'], pos: 'content', screen: 'file_slots', spacing: 'slots.pageSpacing',
    text: { style: 'page_button_text', states: ['hover', 'selected'], defaults: s => buttonText(s) },
    bg: { style: 'page_button', states: ['hover', 'selected'] } },
  prefLabel: { tabs: ['prefs'], text: { style: 'pref_label_text', defaults: labelText } },
  prefButton: { tabs: ['prefs'],
    text: { style: ['radio_button_text', 'check_button_text'], states: ['hover', 'selected'], defaults: s => buttonText(s) },
    bg: { style: ['radio_button', 'check_button'], states: ['hover', 'selected'] } },
  slider: { tabs: ['prefs'], parts: ['slider'] },
  historyName: { tabs: ['history'], posBind: { x: 'history.nameX', y: 'history.nameY' },
    text: { style: 'history_name_text', defaults: s => ({ font: s.fonts.name, size: s.menus.labelSize, color: s.colors.accent }) } },
  historyText: { tabs: ['history'], posBind: { x: 'history.textX', y: 'history.textY' },
    text: { style: 'history_text', defaults: s => ({ font: s.fonts.text, size: s.sizes.text, color: s.colors.text }) } },
  aboutTitle: { tabs: ['about'], text: { style: 'about_label_text', defaults: labelText } },
  aboutText: { tabs: ['about'], text: { style: 'about_text', defaults: s => ({ font: s.fonts.text, size: s.sizes.text, color: s.colors.text }) } },
  confirmFrame: { tabs: ['confirm'], pos: 'screen', rect: 'min', parts: ['frame', 'confirmoverlay'] },
  confirmText: { tabs: ['confirm'], text: { style: 'confirm_prompt_text', defaults: s => ({ font: s.fonts.interface, size: s.sizes.interface, color: s.colors.interface }) } },
  confirmButtons: { tabs: ['confirm'], screen: 'confirm', layoutSpacing: 150, layoutGap: 45,
    text: { style: 'confirm_button_text', states: ['hover'], defaults: s => buttonText(s) },
    bg: { style: 'confirm_button', states: ['hover'] } },
  quick: { tabs: ['quick'], pos: 'screen', orient: 'h', layoutSpacing: 0, items: 'quick', screen: 'quick_menu',
    text: { style: 'quick_button_text', states: ['hover', 'selected'], bind: { size: 'quick.textSize', color: 'quick.idleColor', selected: 'quick.selectedColor' },
      defaults: s => ({ font: s.fonts.interface, size: s.quick.textSize, color: s.quick.idleColor, hover: s.colors.hover, selected: s.quick.selectedColor }) },
    bg: { style: 'quick_button', states: ['hover', 'selected'] } }
};

const elOf = (id) => state.layout.els[id] || {};
function setLayout(id, path, value) {
  const e = state.layout.els[id] || (state.layout.els[id] = {});
  const keys = path.split('.');
  const last = keys.pop();
  const parents = [e];
  let o = e;
  for (const k of keys) { o = o[k] || (o[k] = {}); parents.push(o); }
  if (value === null || value === undefined || value === '') delete o[last]; else o[last] = value;
  // Empty objects go, so an untouched element leaves nothing in the file
  for (let i = keys.length; i > 0; i--) if (!Object.keys(parents[i]).length) delete parents[i - 1][keys[i - 1]];
  if (!Object.keys(e).length) delete state.layout.els[id];
}

// Text look of an element: its defaults, the gui.rpy values it uses and the user's changes
function textOfEl(id) {
  const d = GM_ELEMENTS[id].text;
  const out = d.defaults(state);
  const o = elOf(id).text || {};
  for (const [k, v] of Object.entries(o)) if (!d.bind?.[k]) out[k] = v;
  for (const [k, p] of Object.entries(d.bind || {})) out[k] = getPath(state, p);
  return out;
}

function gmTextCss(t, st = 'idle') {
  const color = st === 'idle' ? t.color : (t[st] || t.color);
  const sh = [];
  if (t.outline > 0) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) sh.push(`${x * t.outline}px ${y * t.outline}px 0 ${t.outlineColor || '#000000'}`);
  if (t.shadowX || t.shadowY) sh.push(`${t.shadowX || 0}px ${t.shadowY || 0}px 0 ${rgba(t.shadowColor || '#000000', t.shadowOpacity ?? 60)}`);
  return `font-family: ${fontFamily(t.font)}; font-size: ${t.size}px; color: ${color};${sh.length ? ` text-shadow: ${sh.join(', ')};` : ''}${t.bold ? ' font-weight: bold;' : ''}${t.italic ? ' font-style: italic;' : ''}${t.kerning ? ` letter-spacing: ${t.kerning}px;` : ''}`;
}
const elText = (id, st) => gmTextCss(textOfEl(id), st);
// A button of a group (navigation, quick menu): the group's text with the button's changes
const btnItem = (id, btn) => elOf(id).items?.[btn] || {};
const btnText = (id, btn, st) => gmTextCss({ ...textOfEl(id), ...(btnItem(id, btn).style || {}) }, st);

function defaultPadding(id) {
  const u = project.height / 1080;
  if (id === 'content') return { x: 0, y: 0 };
  if (id === 'quick' || id === 'pages') return { x: Math.round(15 * u), y: Math.round(6 * u) };
  if (id === 'prefButton') return { x: Math.round(27 * u), y: Math.round(6 * u) };
  return { x: Math.round(6 * u), y: Math.round(6 * u) };
}

// Background and padding of an element's buttons in the preview (btn: one button, with its own changes)
function elBox(id, st = 'idle', btn = null) {
  const g = elOf(id), it = btn ? btnItem(id, btn) : {};
  const e = { padX: it.padX ?? g.padX, padY: it.padY ?? g.padY, minWidth: it.minWidth ?? g.minWidth };
  const b = it.bg || g.bg;
  const dp = defaultPadding(id);
  let css = `padding: ${e.padY ?? dp.y}px ${e.padX ?? dp.x}px;${e.minWidth ? ` min-width: ${e.minWidth}px;` : ''}`;
  if (b?.kind === 'color') {
    const color = st === 'hover' ? (b.hover || b.color) : st === 'selected' ? (b.selected || b.hover || b.color) : b.color;
    css += ` background: ${rgba(color || '#000000', b.opacity ?? 80)}; border-radius: ${b.radius || 0}px;`;
    if (b.borderWidth) css += ` box-shadow: inset 0 0 0 ${b.borderWidth}px ${st === 'hover' ? (b.borderHover || b.borderColor || '#ffffff') : (b.borderColor || '#ffffff')};`;
  } else if (b?.kind === 'image') {
    const src = (b.files?.[st] && fileURL(b.files[st])) || (b.images?.[st] && getGameFileURL(b.images[st]))
      || (b.files?.idle && fileURL(b.files.idle)) || (b.images?.idle && getGameFileURL(b.images.idle));
    const n = Math.round(b.borders ?? 12);
    if (src) css += ` border-image: url('${src}') ${n} fill / ${n}px stretch;`;
  }
  return css;
}

// Position of an element: { x, y } in game pixels, null for "where Ren'Py puts it"
function posOf(id) {
  const d = GM_ELEMENTS[id];
  if (d.posBind) return { x: getPath(state, d.posBind.x), y: getPath(state, d.posBind.y) };
  const e = elOf(id);
  if (d.bindX) return { x: getPath(state, d.bindX), y: e.y ?? null };
  return { x: e.x ?? null, y: e.y ?? null };
}
const movable = (id) => !!(GM_ELEMENTS[id]?.pos || GM_ELEMENTS[id]?.posBind) && !(GM_ELEMENTS[id].screen && screenProblems[GM_ELEMENTS[id].screen]);

function contentRect() {
  const u = project.height / 1080;
  const e = elOf('content');
  const def = { x: Math.round(480 * u), y: Math.round(195 * u) };
  const x = e.x ?? def.x, y = e.y ?? def.y;
  return { x, y, w: e.w ?? project.width - Math.round(30 * u) - def.x, h: e.h ?? project.height - Math.round(45 * u) - def.y };
}

// Buttons of the navigation / quick menu shown in the game, with the user's names
function menuButtons(kind) {
  const fallback = kind === 'nav' ? ['history', 'save', 'load', 'prefs', 'mainmenu', 'about', 'help', 'quit'] : ['back', 'history', 'skip', 'auto', 'save', 'qsave', 'qload', 'prefs'];
  const list = screenButtons[kind].length ? screenButtons[kind] : fallback.map(id => ({ id, text: t((kind === 'nav' ? 'gm_nav_' : 'gm_quick_') + id) }));
  const items = elOf(kind).items || {};
  return list.map(b => ({ id: b.id, text: items[b.id]?.text || b.text, show: items[b.id]?.show !== false, original: b.text, free: !!items[b.id]?.free }));
}

// One button of a group: text or image, in the group or at its own place
function buttonHtml(id, b, st) {
  const it = btnItem(id, b.id);
  const place = b.free ? ` gm-free" style="left: ${it.x ?? 0}px; top: ${it.y ?? 0}px;` : '" style="';
  if (it.kind === 'image') {
    const src = (st === 'hover' && (it.files?.hover || it.images?.hover)) ? (it.files?.hover ? fileURL(it.files.hover) : getGameFileURL(it.images.hover))
      : it.files?.idle ? fileURL(it.files.idle) : it.images?.idle ? getGameFileURL(it.images.idle) : '';
    const z = (it.zoom ?? 100) / 100;
    const img = src ? `<img src="${src}" alt="" onload="this.style.width = this.naturalWidth * ${z} + 'px'"${st === 'hover' && !(it.files?.hover || it.images?.hover) ? ' class="gm-img-hover"' : ''}>` : `<span class="gm-img-missing">${escHtml(b.text)}</span>`;
    return `<div class="gm-button gm-image-button${place}" data-el="${id}" data-btn="${b.id}">${img}</div>`;
  }
  return `<div class="gm-button${place} ${elBox(id, st, b.id)} ${btnText(id, b.id, st)}" data-el="${id}" data-btn="${b.id}">${escHtml(b.text)}</div>`;
}

// ═══ Previews ═══

const textOf = (key) => escHtml(t(key));
const atPos = (p, fallback) => p.x != null && p.y != null ? `left: ${p.x}px; top: ${p.y}px;` : fallback;

// Ren'Py's game menu: background, overlay, navigation, title, return button and content
function gameMenuHtml(selected, titleKey, content) {
  const s = state, u = project.height / 1080;
  const nav = posOf('nav');
  const navItems = menuButtons('nav').filter(b => b.show && b.id !== 'start' && b.id !== 'replay');
  const horizontal = elOf('nav').orient === 'h';
  const titlePos = posOf('title'), retPos = posOf('return');
  const r = contentRect();
  const hovered = navItems.find(b => b.id !== selected && b.id !== 'history')?.id;
  return `<div class="ge-gamemenu" style="${partBackground('gamemenu')}"></div>
    <div class="ge-gamemenu" style="${partBackground('menuoverlay')}"></div>
    <div class="gm-content" data-el="content" style="left: ${r.x}px; top: ${r.y}px; width: ${r.w}px; height: ${r.h}px; ${elBox('content')}">
      <div class="gm-content-inner" style="inset: ${elOf('content').padY ?? 0}px ${elOf('content').padX ?? 0}px;">${content}</div>
      <div class="ge-handle gm-handle-corner" data-resize="content" title="${textOf('gui_drag_size')}"></div>
    </div>
    <div class="gm-nav${horizontal ? ' gm-row' : ''}" data-el="nav" style="left: ${nav.x}px; ${nav.y != null ? `top: ${nav.y}px;` : 'top: 50%; transform: translateY(-50%);'} gap: ${s.menus.navSpacing}px;">${gripHtml()}
      ${navItems.filter(b => !b.free).map(b => buttonHtml('nav', b, b.id === selected ? 'selected' : b.id === hovered ? 'hover' : 'idle')).join('')}
    </div>
    ${navItems.filter(b => b.free).map(b => buttonHtml('nav', b, b.id === selected ? 'selected' : b.id === hovered ? 'hover' : 'idle')).join('')}
    <div class="gm-return" data-el="return" style="${atPos(retPos, `left: ${nav.x}px; bottom: ${Math.round(45 * u)}px;`)} ${elBox('return')} ${elText('return')}">${textOf('gm_nav_return')}</div>
    <div class="gm-title" data-el="title" style="${atPos(titlePos, `left: ${Math.round(75 * u)}px; top: 0; height: ${Math.round(180 * u)}px;`)} ${elText('title')}${elOf('title').show === false ? ' opacity: .25;' : ''}">${textOf(titleKey)}</div>`;
}

function labelHtml(id, key, extra = '') {
  return `<div class="gm-label" data-el="${id}" style="${elText(id)} ${extra}">${textOf(key)}</div>`;
}

function commonPreview() {
  const s = state;
  return gameMenuHtml('prefs', 'gm_nav_prefs', `<div class="gm-column">
    <p style="${textStyle(s.fonts.interface, s.sizes.interface, s.colors.interface)}">${textOf('gm_common_sample')}</p>
  </div>`);
}

function saveLoadPreview() {
  const s = state, sl = s.slots;
  const i = document.getElementById('ge-bg').value;
  const bg = i !== '' && backgrounds[+i];
  const slot = (n) => {
    const st = n === 1 ? 'hover' : 'idle', filled = n < 3;
    const text = elText('slots', st) + ` text-align: ${['left', 'center', 'right'][Math.round(sl.textXalign * 2)]};`;
    return `<div class="gm-slot" style="width: ${sl.width}px; height: ${sl.height}px; ${framedBackground('slot', n === 1 ? 1 : 0)}">
      <div class="gm-thumb" style="width: ${s.thumb.width}px; height: ${s.thumb.height}px;">${filled && bg ? `<img src="${getGameFileURL(bg.path)}" alt="" onerror="this.remove()">` : ''}</div>
      <div style="${text}">${filled ? textOf('gm_slot_time') : textOf('gm_slot_empty')}</div>
      ${filled ? `<div style="${text}">${textOf('gm_slot_name')}</div>` : ''}
      ${n === 0 ? `<div class="ge-handle gm-handle-corner" data-drag="slot-size" title="${textOf('gui_drag_size')}"></div>` : ''}
    </div>`;
  };
  const count = Math.max(1, sl.cols) * Math.max(1, sl.rows);
  const pages = ['<', 'A', 'Q', '1', '2', '3', '4', '5', '6', '7', '8', '9', '>'];
  const lp = posOf('pageLabel'), gp = posOf('slots'), pp = posOf('pages');
  return gameMenuHtml('save', 'gm_nav_save', `
    <div class="gm-page-label" data-el="pageLabel" style="${atPos(lp, 'left: 50%; top: 0; transform: translateX(-50%);')} ${elText('pageLabel')}">${textOf('gm_page_1')}</div>
    <div class="gm-slots" data-el="slots" style="${atPos(gp, 'left: 50%; top: 50%; transform: translate(-50%, -50%);')} grid-template-columns: repeat(${sl.cols}, ${sl.width}px); gap: ${sl.spacing}px;">
      ${Array.from({ length: count }, (_, n) => slot(n)).join('')}
    </div>
    <div class="gm-pages" data-el="pages" style="${atPos(pp, 'left: 50%; bottom: 0; transform: translateX(-50%);')} gap: ${sl.pageSpacing}px;">
      ${pages.map(p => { const st = p === '1' ? 'selected' : p === '2' ? 'hover' : 'idle'; return `<div class="gm-button" style="${elBox('pages', st)} ${elText('pages', st)}">${p}</div>`; }).join('')}
    </div>`);
}

function sliderHtml(value, hover) {
  const img = state.images.slider;
  const size = state.prefs.sliderSize;
  const u = project.height / 1080;
  const thumb = img.source === 'generated' ? drawSliderThumb(hover).toDataURL('image/png')
    : img.source === 'image' && img.files[hover ? 3 : 2] ? fileURL(img.files[hover ? 3 : 2])
      : getGameFileURL(IMAGE_FILES.slider[hover ? 3 : 2]) + '?' + loadStamp;
  return `<div class="gm-slider" data-el="slider" style="width: ${Math.round(525 * u)}px; height: ${size}px;">
    <div class="gm-slider-bar" style="${framedBackground('slider', hover ? 1 : 0)}"></div>
    <img class="gm-slider-thumb" src="${thumb}" alt="" style="left: ${value}%; height: ${size}px;" onerror="this.remove()">
  </div>`;
}

function prefsPreview() {
  const p = state.prefs, u = project.height / 1080;
  const fg = (kind, on) => getGameFileURL(`gui/button/${kind}_${on ? 'selected_' : ''}foreground.png`) + '?' + loadStamp;
  const button = (kind, key, st) => `<div class="gm-pref-button" data-el="prefButton" style="${elBox('prefButton', st)} ${elText('prefButton', st)}">
    <img class="gm-fg" src="${fg(kind, st === 'selected')}" alt="" onerror="this.remove()">${textOf(key)}</div>`;
  const label = (key) => labelHtml('prefLabel', key, `margin: ${p.spacing}px 0 3px;`);
  const box = (inner, width = 338) => `<div class="gm-pref-box" style="width: ${Math.round(width * u)}px; gap: ${p.buttonSpacing}px;">${inner}</div>`;
  const slider = (key, value, hover) => label(key) + sliderHtml(value, hover);
  return gameMenuHtml('prefs', 'gm_nav_prefs', `
    <div class="gm-pref-row">
      ${box(label('gm_pref_display') + button('radio', 'gm_pref_window', 'selected') + button('radio', 'gm_pref_fullscreen', 'hover'))}
      ${box(label('gm_pref_skip') + button('check', 'gm_pref_unseen', 'idle') + button('check', 'gm_pref_after_choices', 'idle') + button('check', 'gm_pref_transitions', 'selected'))}
    </div>
    <div class="gm-pref-row" style="margin-top: ${p.spacing * 4}px;">
      ${box(slider('gm_pref_text_speed', 60, false) + slider('gm_pref_auto_forward', 35, false), 600)}
      ${box(slider('gm_pref_music', 80, true) + slider('gm_pref_sound', 70, false), 600)}
    </div>`);
}

function historyPreview() {
  const h = state.history;
  const align = (a) => ['left', 'center', 'right'][Math.round(a * 2)];
  const entries = [['gui_sample_name', 'gm_history_1'], ['gm_history_name_2', 'gm_history_2'], ['gui_sample_name', 'gm_history_3']];
  return gameMenuHtml('history', 'gm_nav_history', entries.map(([name, text], i) => `
    <div class="gm-history" style="height: ${h.height}px;">
      <div class="gm-history-name" data-el="historyName" style="left: ${h.nameX}px; top: ${h.nameY}px; width: ${h.nameWidth}px;
        transform: translateX(-${h.nameXalign * 100}%); text-align: ${align(h.nameXalign)}; ${elText('historyName')}">${textOf(name)}</div>
      <div class="gm-history-text" data-el="historyText" style="left: ${h.textX}px; top: ${h.textY}px; width: ${h.textWidth}px;
        transform: translateX(-${h.textXalign * 100}%); text-align: ${align(h.textXalign)}; ${elText('historyText')}">${textOf(text)}${i ? '' : `<div class="ge-handle ge-handle-right" data-drag="history-text-width" title="${textOf('gui_drag_width')}"></div>`}</div>
      ${i ? '' : `<div class="ge-handle gm-handle-bottom" data-drag="history-height" title="${textOf('gui_drag_height')}"></div>`}
    </div>`).join(''));
}

function aboutPreview() {
  const text = (inner) => `<p data-el="aboutText" style="${elText('aboutText')}">${inner}</p>`;
  const paragraphs = state.about.text.split(/\n\s*\n/).map(p => p.trim().replace(/\s*\n\s*/g, ' ')).filter(Boolean);
  return gameMenuHtml('about', 'gm_nav_about', `<div class="gm-column">
    <div class="gm-label" data-el="aboutTitle" style="${elText('aboutTitle')}">${escHtml(gameInfo.name || t('gm_about_game'))}</div>
    ${text(escHtml(t('gm_about_version', gameInfo.version || '1.0')))}
    ${paragraphs.map(p => text(escHtml(p))).join('') || `<p class="gm-empty">${textOf('gm_about_empty')}</p>`}
    ${text(textOf('gm_about_renpy'))}
  </div>`);
}

function confirmPreview() {
  const u = project.height / 1080;
  const e = elOf('confirmFrame'), cb = elOf('confirmButtons');
  const p = posOf('confirmFrame');
  return backgroundHtml() + `<div class="ge-gamemenu" style="${partBackground('confirmoverlay')}"></div>
    <div class="gm-confirm" data-el="confirmFrame" style="${atPos(p, 'left: 50%; top: 50%; transform: translate(-50%, -50%);')} gap: ${cb.gap ?? Math.round(45 * u)}px;
      ${e.w ? `min-width: ${e.w}px;` : ''} ${e.h ? `min-height: ${e.h}px;` : ''} ${framedBackground('frame')}">
      <div data-el="confirmText" style="${elText('confirmText')}">${textOf('gm_confirm_quit')}</div>
      <div class="gm-confirm-buttons" data-el="confirmButtons" style="gap: ${cb.spacing ?? Math.round(150 * u)}px;">
        <div class="gm-button" style="${elBox('confirmButtons', 'hover')} ${elText('confirmButtons', 'hover')}">${textOf('gm_yes')}</div>
        <div class="gm-button" style="${elBox('confirmButtons')} ${elText('confirmButtons')}">${textOf('gm_no')}</div>
      </div>
      <div class="ge-handle gm-handle-corner" data-resize="confirmFrame" title="${textOf('gui_drag_size')}"></div>
    </div>`;
}

function quickPreview() {
  const s = state, e = elOf('quick');
  const p = posOf('quick');
  const vertical = e.orient === 'v';
  const shown = menuButtons('quick').filter(b => b.show);
  const stOf = (b) => b.id === 'auto' ? 'selected' : b.id === 'save' ? 'hover' : 'idle';
  return backgroundHtml() + `
    <div class="ge-textbox" style="height: ${s.textbox.height}px; ${partBackground('textbox')}">
      <div class="ge-dialogue" style="left: ${s.dialogue.xpos}px; top: ${s.dialogue.ypos}px; width: ${s.dialogue.width}px; ${textStyle(s.fonts.text, s.sizes.text, s.colors.text)}">${textOf('gui_sample_text')}</div>
    </div>
    <div class="gm-quick${vertical ? ' gm-col' : ''}" data-el="quick" style="${atPos(p, 'left: 50%; bottom: 0; transform: translateX(-50%);')} gap: ${e.spacing ?? 0}px;">${gripHtml()}
      ${shown.filter(b => !b.free).map(b => buttonHtml('quick', b, stOf(b))).join('')}
    </div>
    ${shown.filter(b => b.free).map(b => buttonHtml('quick', b, stOf(b))).join('')}`;
}

function renderMenuPreview(mode) {
  const previews = { common: commonPreview, saveload: saveLoadPreview, prefs: prefsPreview, history: historyPreview, about: aboutPreview, confirm: confirmPreview, quick: quickPreview };
  return (previews[mode] || commonPreview)();
}

// ═══ Selecting and dragging ═══

let selectedEl = null;
let selectedBtn = null;   // a button of the selected group (navigation, quick menu)

function selectEl(id, btn = null) {
  if (id && !GM_ELEMENTS[id]?.tabs.includes(previewMode)) id = null;
  if (!id || !GM_ELEMENTS[id].items) btn = null;
  if (id === selectedEl && btn === selectedBtn) return;
  selectedEl = id;
  selectedBtn = btn;
  markSelected();
  renderInspector();
}

function markSelected() {
  document.querySelectorAll('#ge-stage .gm-sel').forEach(n => n.classList.remove('gm-sel'));
  if (!selectedEl) return;
  const sel = selectedBtn ? `#ge-stage [data-el="${selectedEl}"][data-btn="${selectedBtn}"]` : `#ge-stage [data-el="${selectedEl}"]:not([data-btn])`;
  document.querySelectorAll(sel).forEach(n => n.classList.add('gm-sel'));
  document.querySelectorAll('#ge-stage .gm-grip-on').forEach(n => n.classList.remove('gm-grip-on'));
  if (GM_ELEMENTS[selectedEl].items) document.querySelector(`#ge-stage [data-el="${selectedEl}"]:not([data-btn])`)?.classList.add('gm-grip-on');
}

// Handle to drag a whole group of buttons
const gripHtml = () => `<div class="gm-grip" title="${escHtml(t('gm_grip'))}">${icon('move', 20)}</div>`;

// After each redraw: the selection stays marked
function afterMenuPreview() {
  if (selectedEl && !GM_ELEMENTS[selectedEl].tabs.includes(previewMode)) { selectedEl = null; selectedBtn = null; renderInspector(); }
  markSelected();
}

// A button gets its own place (where it is now, so it doesn't jump), or goes back to its group
function setButtonFree(id, btn, free) {
  if (free) {
    const node = document.querySelector(`#ge-stage [data-el="${id}"][data-btn="${btn}"]`);
    const stage = document.getElementById('ge-stage');
    const a = node ? node.getBoundingClientRect() : null, b = stage.getBoundingClientRect();
    setLayout(id, `items.${btn}.x`, a ? Math.round((a.left - b.left) / previewScale) : 0);
    setLayout(id, `items.${btn}.y`, a ? Math.round((a.top - b.top) / previewScale) : 0);
    setLayout(id, `items.${btn}.free`, true);
  } else {
    for (const k of ['free', 'x', 'y']) setLayout(id, `items.${btn}.${k}`, null);
  }
  markDirty();
  renderPreview();
  renderInspector();
}

// Top-left corner of an element in game pixels, from the container its position is measured in
function measuredPos(id, node) {
  const stage = document.getElementById('ge-stage');
  const box = GM_ELEMENTS[id].pos === 'content' ? stage.querySelector('.gm-content-inner') : stage;
  const a = node.getBoundingClientRect(), b = box.getBoundingClientRect();
  return { x: Math.round((a.left - b.left) / previewScale), y: Math.round((a.top - b.top) / previewScale) };
}

function setElPos(id, x, y) {
  const d = GM_ELEMENTS[id];
  if (d.posBind) {
    setPath(state, d.posBind.x, clampToControl(d.posBind.x, x));
    setPath(state, d.posBind.y, clampToControl(d.posBind.y, y));
  } else if (d.bindX) {
    setPath(state, d.bindX, Math.round(clamp(x, 0, project.width)));
    setLayout(id, 'y', Math.round(clamp(y, 0, project.height)));
  } else {
    setLayout(id, 'x', Math.round(clamp(x, -2000, project.width)));
    setLayout(id, 'y', Math.round(clamp(y, -2000, project.height)));
  }
}

function layoutChanged() {
  markDirty();
  renderPreview();
  syncInspector();
}

// The content area keeps its size once it is moved or resized
function fixContentRect() {
  const r = contentRect();
  for (const k of ['x', 'y', 'w', 'h']) setLayout('content', k, r[k]);
}

function setupMenuSelection() {
  const stage = document.getElementById('ge-stage');
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const node = e.target.closest('[data-el]');
    const id = node ? node.dataset.el : (GAME_TABS.includes(previewMode) ? 'background' : null);
    const btn = node?.dataset.btn || null;
    selectEl(id, btn);
    if (e.target.closest('[data-drag]')) return;   // a resize handle of the GUI editor
    const resize = e.target.closest('[data-resize]');
    if (resize) {
      e.preventDefault();
      const rid = resize.dataset.resize;
      const host = resize.parentElement.getBoundingClientRect();
      drag = { resize: rid, x: e.clientX, y: e.clientY, w: host.width / previewScale, h: host.height / previewScale, moved: false };
      selectEl(rid);
      return;
    }
    // A button moves alone, wherever it is dropped (it leaves its group); the group moves by
    // its handle or the space between its buttons
    if (btn) {
      if (screenProblems[GM_ELEMENTS[id].screen]) return;
      e.preventDefault();
      const it = btnItem(id, btn);
      drag = { id, btn, node, x: e.clientX, y: e.clientY, start: it.free ? { x: it.x ?? 0, y: it.y ?? 0 } : null, moved: false };
      return;
    }
    if (!node || !movable(id)) return;
    e.preventDefault();
    const p = posOf(id);
    const at = p.x != null && p.y != null ? p : measuredPos(id, node);
    drag = { id, x: e.clientX, y: e.clientY, start: { x: p.x ?? at.x, y: p.y ?? at.y }, moved: false };
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.x) / previewScale, dy = (e.clientY - drag.y) / previewScale;
    if (!drag.moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 3) return;
    drag.moved = true;
    document.body.classList.add('ge-dragging');
    if (drag.resize === 'content') {
      fixContentRect();
      const r = contentRect();
      setLayout('content', 'w', Math.round(clamp(drag.w + dx, 100, project.width - r.x)));
      setLayout('content', 'h', Math.round(clamp(drag.h + dy, 60, project.height - r.y)));
    } else if (drag.resize) {
      setLayout(drag.resize, 'w', Math.round(clamp(drag.w + dx, 60, project.width)));
      setLayout(drag.resize, 'h', Math.round(clamp(drag.h + dy, 40, project.height)));
    } else if (drag.btn) {
      if (!drag.start) {
        // First move of a button in its group: it leaves the group from where it is now
        const a = drag.node.getBoundingClientRect(), b = document.getElementById('ge-stage').getBoundingClientRect();
        drag.start = { x: Math.round((a.left - b.left) / previewScale), y: Math.round((a.top - b.top) / previewScale) };
        setLayout(drag.id, `items.${drag.btn}.free`, true);
        drag.freed = true;
      }
      setLayout(drag.id, `items.${drag.btn}.x`, Math.round(clamp(drag.start.x + dx, -500, project.width)));
      setLayout(drag.id, `items.${drag.btn}.y`, Math.round(clamp(drag.start.y + dy, -500, project.height)));
    } else {
      if (drag.id === 'content') fixContentRect();
      setElPos(drag.id, drag.start.x + dx, drag.start.y + dy);
    }
    syncControls();
    layoutChanged();
  });
  document.addEventListener('pointerup', () => {
    if (drag?.freed) renderInspector();
    drag = null;
    document.body.classList.remove('ge-dragging');
  });
  // Arrow keys move the selected part (Shift: 10 pixels)
  document.addEventListener('keydown', (e) => {
    if (!selectedEl || !e.key.startsWith('Arrow') || e.target.closest('input, select, textarea')) return;
    const n = e.shiftKey ? 10 : 1;
    if (selectedBtn && btnItem(selectedEl, selectedBtn).free) {
      e.preventDefault();
      const it = btnItem(selectedEl, selectedBtn);
      setLayout(selectedEl, `items.${selectedBtn}.x`, (it.x ?? 0) + ({ ArrowLeft: -n, ArrowRight: n }[e.key] || 0));
      setLayout(selectedEl, `items.${selectedBtn}.y`, (it.y ?? 0) + ({ ArrowUp: -n, ArrowDown: n }[e.key] || 0));
      layoutChanged();
      return;
    }
    if (!movable(selectedEl)) return;
    e.preventDefault();
    const node = document.querySelector(`#ge-stage [data-el="${selectedEl}"]:not([data-btn])`);
    const p = posOf(selectedEl);
    const at = p.x != null && p.y != null ? p : measuredPos(selectedEl, node);
    const dx = { ArrowLeft: -n, ArrowRight: n }[e.key] || 0, dy = { ArrowUp: -n, ArrowDown: n }[e.key] || 0;
    if (selectedEl === 'content') fixContentRect();
    setElPos(selectedEl, (p.x ?? at.x) + dx, (p.y ?? at.y) + dy);
    syncControls();
    layoutChanged();
  });
}
