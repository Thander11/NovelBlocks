// ═══════════════════════════════════════════════════════════
// NovelBlocks — Game menus editor: the Ren'Py code of the free layout.
// game/game_menus_custom.rpy (like main_menu_custom.rpy) holds, at init
// offset 1, the styles the user changed and, only when a position or the
// buttons need it, copies of the project's own screens (from screens.rpy,
// so its texts and changes stay) with those lines changed. Deleting the
// file brings the standard menus back.
// ═══════════════════════════════════════════════════════════

const LAYOUT_FILE = 'game_menus_custom.rpy';
const LAYOUT_MARKER = '## renpy-editor:game_menus ';
const LAYOUT_IMAGES = 'gui/novelblocks/';

let screensText = '';
// Buttons of the navigation and quick menu as the project has them: [{ id, text }]
let screenButtons = { nav: [], quick: [] };
// Screens of screens.rpy that are changed too much to be patched: { name: true }
let screenProblems = {};

const NAV_IDS = [[/^Start\(/, 'start'], [/^ShowMenu\(\s*["']history/, 'history'], [/^ShowMenu\(\s*["']save/, 'save'], [/^ShowMenu\(\s*["']load/, 'load'],
  [/^ShowMenu\(\s*["']preferences/, 'prefs'], [/^EndReplay/, 'replay'], [/^MainMenu/, 'mainmenu'], [/^ShowMenu\(\s*["']about/, 'about'],
  [/^ShowMenu\(\s*["']help/, 'help'], [/^Quit/, 'quit']];
const QUICK_IDS = [[/^Rollback/, 'back'], [/^ShowMenu\(\s*["']history/, 'history'], [/^Skip/, 'skip'], [/^Preference\(\s*["']auto-forward/, 'auto'],
  [/^ShowMenu\(\s*["']save/, 'save'], [/^QuickSave/, 'qsave'], [/^QuickLoad/, 'qload'], [/^ShowMenu\(\s*["']preferences/, 'prefs'], [/^ShowMenu\(\s*\)/, 'menu']];
const BUTTON_RE = /^(\s*)textbutton\s+_\("((?:[^"\\]|\\.)*)"\)(\s+action\s+(.*))$/;
const indentOf = (l) => /^\s*/.exec(l)[0].length;

// Lines of "screen name(...)" in screens.rpy (the one without a variant), or null
function screenBlock(name) {
  const lines = screensText.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!new RegExp(`^screen\\s+${name}\\s*\\(`).test(lines[i])) continue;
    let j = i + 1;
    while (j < lines.length && (!lines[j].trim() || /^\s/.test(lines[j]))) j++;
    const block = lines.slice(i, j);
    while (block.length && !block[block.length - 1].trim()) block.pop();
    if (block.some(l => /^\s+variant\s/.test(l))) continue;
    return block;
  }
  return null;
}

function buttonId(action, ids) {
  const a = action.trim();
  return ids.find(([re]) => re.test(a))?.[1] || null;
}

// Buttons of a screen: id, text, and the line they are on
function screenButtonList(block, ids) {
  const out = [];
  (block || []).forEach((l, i) => {
    const m = BUTTON_RE.exec(l);
    const id = m && buttonId(m[4], ids);
    if (id && !out.some(b => b.id === id)) out.push({ id, text: m[2].replace(/\\(.)/g, '$1'), line: i });
  });
  return out;
}

function readScreens(text) {
  screensText = text || '';
  screenButtons = { nav: screenButtonList(screenBlock('navigation'), NAV_IDS), quick: screenButtonList(screenBlock('quick_menu'), QUICK_IDS) };
  screenProblems = {};
  for (const name of ['navigation', 'file_slots', 'quick_menu', 'confirm']) {
    if (!screenBlock(name)) screenProblems[name] = true;
  }
}

// Line of a container ("vbox:", "grid …:") whose properties match propRe
function findContainer(lines, headerRe, propRe) {
  for (let i = 0; i < lines.length; i++) {
    if (!headerRe.test(lines[i])) continue;
    if (!propRe) return i;
    const ind = indentOf(lines[i]);
    for (let j = i + 1; j < lines.length && j < i + 8; j++) {
      if (!lines[j].trim()) continue;
      if (indentOf(lines[j]) <= ind) break;
      if (propRe.test(lines[j])) return i;
    }
  }
  return -1;
}

// Changes the properties right under a container line: removes some, adds others
const PROP_RE = /^\s*(style_prefix|style|xalign|yalign|xpos|ypos|xanchor|yanchor|align|pos|spacing|xoffset|yoffset|order_reverse|key_events|box_wrap|xmaximum)\b/;
function patchContainer(lines, at, { kind, remove = [], add = [] }) {
  if (at < 0) return false;
  if (kind) lines[at] = lines[at].replace(/\b(vbox|hbox)\b/, kind);
  const ind = indentOf(lines[at]);
  let i = at + 1, last = at, childInd = null;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    const li = indentOf(l);
    if (li <= ind) break;
    if (childInd === null) childInd = li;
    if (li !== childInd || !PROP_RE.test(l)) break;
    if (remove.includes(PROP_RE.exec(l)[1])) { lines.splice(i, 1); continue; }
    last = i; i++;
  }
  const pad = ' '.repeat(childInd ?? ind + 4);
  lines.splice(last + 1, 0, ...add.map(a => pad + a));
  return true;
}

// Text for _("…"): quotes escaped, and [ and { doubled so they show as written
function rpyLabel(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\[/g, '[[').replace(/\{/g, '{{');
}

// The condition a line is under inside a container (the if / elif / else above it), or ''
function conditionOf(lines, at, i) {
  const conds = [];
  let ind = indentOf(lines[i]);
  const top = indentOf(lines[at]);
  for (let j = i - 1; j > at; j--) {
    const l = lines[j];
    if (!l.trim()) continue;
    const li = indentOf(l);
    if (li >= ind || li <= top) continue;
    const m = /^\s*(if|elif|else)\b\s*(.*?):\s*$/.exec(l);
    if (!m) { ind = li; continue; }
    // elif / else: the branches before it were false
    const before = [];
    for (let k = j - 1; k > at && m[1] !== 'if'; k--) {
      const lk = lines[k];
      if (!lk.trim() || indentOf(lk) > li) continue;
      if (indentOf(lk) < li) break;
      const mk = /^\s*(if|elif)\b\s*(.*?):\s*$/.exec(lk);
      if (!mk) break;
      before.unshift(`not (${mk[2]})`);
      if (mk[1] === 'if') break;
    }
    conds.unshift([...before, ...(m[1] === 'else' ? [] : [`(${m[2]})`])].join(' and '));
    ind = li;
  }
  return conds.filter(Boolean).join(' and ');
}

// Style names of a group's button with its own look
const btnStyle = (id, btn) => `nb_${id}_${btn}`;
const needsOwnStyle = (it) => !!(it.style && Object.keys(it.style).length) || !!it.bg || it.padX != null || it.padY != null || it.minWidth != null;

function imagePath(it, st) { return it.images?.[st]; }
function imageButtonLines(it, label) {
  const z = (it.zoom ?? 100) / 100;
  const img = (p, extra = '') => (z !== 1 || extra) ? `Transform(${rpyStr(p)}${z !== 1 ? `, zoom=${r2(z)}` : ''}${extra})` : rpyStr(p);
  const idle = imagePath(it, 'idle'), hover = imagePath(it, 'hover');
  if (!idle) return null;
  return ['imagebutton:', `    idle ${img(idle)}`, `    hover ${hover ? img(hover) : img(idle, ', matrixcolor=BrightnessMatrix(0.2)')}`, `    alt _("${rpyLabel(label)}")`];
}

// Buttons of the container at "at": renamed, hidden ("pass" keeps its block valid), with their
// own style or image, or taken out of the container to their own place (with the condition they had)
function patchBoxButtons(lines, at, ids, group, items) {
  if (at < 0 || !items) return lines;
  const top = indentOf(lines[at]);
  let end = at + 1;
  while (end < lines.length && (!lines[end].trim() || indentOf(lines[end]) > top)) end++;
  const out = lines.slice(0, at + 1);
  const free = [];
  for (let i = at + 1; i < end; i++) {
    const m = BUTTON_RE.exec(lines[i]);
    const id = m && buttonId(m[4], ids);
    const it = id && items[id];
    if (!it) { out.push(lines[i]); continue; }
    const pad = m[1];
    if (it.show === false) { out.push(`${pad}pass  # ${id}`); continue; }
    const label = it.text || m[2].replace(/\\(.)/g, '$1');
    const own = needsOwnStyle(it) || it.kind === 'image' || it.free;
    let block;
    if (it.kind === 'image' && imageButtonLines(it, label)) block = imageButtonLines(it, label);
    else if (own) block = [`textbutton _("${rpyLabel(label)}"):`];
    if (!block) { out.push(`${pad}textbutton _("${rpyLabel(label)}")${m[3]}`); continue; }
    if (needsOwnStyle(it) || it.free) block.push(`    style "${btnStyle(group, id)}"`);
    if (block[0].startsWith('textbutton') && (needsOwnStyle(it) || it.free)) block.push(`    text_style "${btnStyle(group, id)}_text"`);
    if (it.free) block.push(`    xpos ${Math.round(it.x ?? 0)}`, `    ypos ${Math.round(it.y ?? 0)}`);
    block.push(`    action ${m[4]}`);
    if (it.free) {
      const cond = conditionOf(lines, at, i);
      free.push(cond ? [`if ${cond}:`, ...block.map(l => '    ' + l)] : block);
      out.push(`${pad}pass  # ${id}`);
    } else out.push(...block.map(l => pad + l));
  }
  const freePad = ' '.repeat(top);
  for (const b of free) out.push('', ...b.map(l => freePad + l));
  return [...out, ...lines.slice(end)];
}

const pos2 = (p) => [`xpos ${Math.round(p.x)}`, `ypos ${Math.round(p.y)}`];

// The project's screens with the changes the layout needs; '' for the ones that need none
function screenOverrides() {
  const out = [];
  const el = (id) => state.layout.els[id] || {};
  const has = (o) => o && Object.keys(o).length;

  // Navigation: its height, direction and buttons
  const nav = el('nav');
  if (!screenProblems.navigation && (nav.y != null || nav.orient === 'h' || has(nav.items))) {
    const lines = screenBlock('navigation').slice();
    const at = findContainer(lines, /^\s+[vh]box:\s*$/, /style_prefix\s+"navigation"/);
    if (patchContainer(lines, at, { kind: nav.orient === 'h' ? 'hbox' : nav.orient === 'v' ? 'vbox' : '', remove: nav.y != null ? ['yalign', 'ypos'] : [], add: nav.y != null ? [`ypos ${Math.round(nav.y)}`] : [] })) {
      out.push(patchBoxButtons(lines, at, NAV_IDS, 'nav', nav.items).join('\n'));
    }
  }

  // Save and load: page name, slots and page buttons
  const moved = ['pageLabel', 'slots', 'pages'].filter(id => el(id).x != null);
  if (!screenProblems.file_slots && moved.length) {
    const lines = screenBlock('file_slots').slice();
    const spots = {
      pageLabel: () => findContainer(lines, /^\s+button:\s*$/, /style\s+"page_label"/),
      slots: () => findContainer(lines, /^\s+grid\s/),
      pages: () => findContainer(lines, /^\s+vbox:\s*$/, /style_prefix\s+"page"/)
    };
    if (moved.every(id => patchContainer(lines, spots[id](), { remove: ['xalign', 'yalign', 'xpos', 'ypos', 'align', 'pos'], add: pos2(el(id)) }))) out.push(lines.join('\n'));
  }

  // Quick menu: place, direction and buttons
  const q = el('quick');
  if (!screenProblems.quick_menu && (q.x != null || q.orient || has(q.items))) {
    const lines = screenBlock('quick_menu').slice();
    const at = findContainer(lines, /^\s+[vh]box:\s*$/, /style_prefix\s+"quick"/);
    const kind = q.orient === 'v' ? 'vbox' : q.orient === 'h' ? 'hbox' : '';
    if (patchContainer(lines, at, { kind, remove: q.x != null ? ['xalign', 'yalign', 'xpos', 'ypos', 'align', 'pos'] : [], add: q.x != null ? pos2(q) : [] })) {
      out.push(patchBoxButtons(lines, at, QUICK_IDS, 'quick', q.items).join('\n'));
    }
  }

  // Confirmation: space between the question and the buttons, and between the buttons
  const cb = el('confirmButtons');
  if (!screenProblems.confirm && (cb.spacing != null || cb.gap != null)) {
    const lines = screenBlock('confirm').slice();
    let ok = true;
    if (cb.gap != null) ok = patchContainer(lines, findContainer(lines, /^\s+vbox:\s*$/), { remove: ['spacing'], add: [`spacing ${Math.round(cb.gap)}`] }) && ok;
    if (cb.spacing != null) ok = patchContainer(lines, findContainer(lines, /^\s+hbox:\s*$/), { remove: ['spacing'], add: [`spacing ${Math.round(cb.spacing)}`] }) && ok;
    if (ok) out.push(lines.join('\n'));
  }
  return out;
}

// ── Styles ──

const rpyStr = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const STATE_PREFIX = { idle: '', hover: 'hover_', selected: 'selected_' };

function textStyleLines(id, o = state.layout.els[id]?.text || {}) {
  const d = GM_ELEMENTS[id].text;
  const lines = [];
  if (o.font) lines.push(`font ${rpyStr(o.font)}`);
  if (o.size != null) lines.push(`size ${Math.round(o.size)}`);
  if (o.color) lines.push(`color ${rpyStr(o.color)}`);
  for (const st of d.states || []) if (o[st]) lines.push(`${STATE_PREFIX[st]}color ${rpyStr(o[st])}`);
  if ('outline' in o || 'shadowX' in o || 'shadowY' in o) {
    const parts = [];
    if (o.outline > 0) parts.push(`(${Math.round(o.outline)}, ${rpyStr(o.outlineColor || '#000000')}, 0, 0)`);
    if (o.shadowX || o.shadowY) parts.push(`(0, ${rpyStr((o.shadowColor || '#000000') + alphaHex(o.shadowOpacity ?? 60))}, ${Math.round(o.shadowX || 0)}, ${Math.round(o.shadowY || 0)})`);
    lines.push(`outlines [${parts.join(', ')}]`);
  }
  if (o.bold != null) lines.push(`bold ${o.bold ? 'True' : 'False'}`);
  if (o.italic != null) lines.push(`italic ${o.italic ? 'True' : 'False'}`);
  if (o.kerning) lines.push(`kerning ${o.kerning}`);
  if (o.align != null) lines.push(`textalign ${o.align}`);
  return lines;
}

const alphaHex = (opacity) => Math.round(clamp(opacity, 0, 100) * 2.55).toString(16).padStart(2, '0');

// Files of a drawn or picked background, per state
function bgFile(id, st, ext = 'png') { return `${LAYOUT_IMAGES}${id}_${st}.${ext}`; }
function bgBorder(b) { return b.kind === 'image' ? Math.max(0, Math.round(b.borders ?? 12)) : drawnBorder(b); }
function drawnBorder(b) { return Math.max(4, Math.round(b.radius || 0), Math.round(b.borderWidth || 0) + 2); }

function bgStyleLines(id, e = state.layout.els[id] || {}, fileId = id) {
  const d = GM_ELEMENTS[id].bg;
  const b = e.bg;
  const lines = [];
  if (b && b.kind === 'none') {
    for (const st of ['idle', ...(d.states || [])]) lines.push(`${STATE_PREFIX[st]}background None`);
  } else if (b && (b.kind === 'color' || b.kind === 'image')) {
    const n = bgBorder(b);
    for (const st of ['idle', ...(d.states || [])]) {
      const file = b.kind === 'image' ? (b.images?.[st] || b.images?.idle) : bgFile(fileId, st);
      if (file) lines.push(`${STATE_PREFIX[st]}background Frame(${rpyStr(file)}, ${n}, ${n})`);
    }
  }
  if (e.padX != null || e.padY != null) {
    const dp = defaultPadding(id);
    lines.push(`padding (${Math.round(e.padX ?? dp.x)}, ${Math.round(e.padY ?? dp.y)}, ${Math.round(e.padX ?? dp.x)}, ${Math.round(e.padY ?? dp.y)})`);
  }
  if (e.minWidth) lines.push(`xminimum ${Math.round(e.minWidth)}`);
  return lines;
}

function styleBlocks() {
  const blocks = [];
  const add = (names, lines) => { if (lines.length) for (const n of [].concat(names)) blocks.push(`style ${n}:\n` + lines.map(l => '    ' + l).join('\n')); };
  const u = project.height / 1080;
  for (const [id, d] of Object.entries(GM_ELEMENTS)) {
    const e = state.layout.els[id] || {};
    if (d.text) add(d.text.style, textStyleLines(id));
    if (d.bg) add(d.bg.style, bgStyleLines(id));
    if (id === 'title') {
      if (e.x != null) add('game_menu_label', [`xpos ${Math.round(e.x)}`, `ypos ${Math.round(e.y)}`, 'ysize None']);
      if (e.x != null) add('game_menu_label_text', ['yalign 0.0']);
      if (e.show === false) add('game_menu_label_text', ['color "#00000000"', 'outlines []']);
    }
    if (id === 'return' && e.x != null) add('return_button', [`xpos ${Math.round(e.x)}`, `ypos ${Math.round(e.y)}`, 'yanchor 0.0', 'yoffset 0']);
    if (id === 'content' && (e.x != null || e.w != null)) {
      const r = contentRect();
      add('game_menu_outer_frame', [`top_padding ${Math.round(r.y)}`, `bottom_padding ${Math.max(0, Math.round(project.height - r.y - r.h))}`, 'left_padding 0', 'right_padding 0']);
      add('game_menu_navigation_frame', [`xsize ${Math.round(r.x)}`]);
      add('game_menu_content_frame', ['left_margin 0', 'top_margin 0', `right_margin ${Math.max(0, Math.round(project.width - r.x - r.w))}`]);
      // (the viewport fits inside the padding, with room for its scrollbar)
      add('game_menu_viewport', [`xsize ${Math.max(100, Math.round(r.w - 2 * (e.padX ?? 0) - 45 * u))}`]);
    }
    if (id === 'confirmFrame') {
      const lines = [];
      if (e.x != null) lines.push(`xpos ${Math.round(e.x)}`, `ypos ${Math.round(e.y)}`, 'xanchor 0.0', 'yanchor 0.0');
      if (e.w) lines.push(`xminimum ${Math.round(e.w)}`);
      if (e.h) lines.push(`yminimum ${Math.round(e.h)}`);
      add('confirm_frame', lines);
    }
    if (id === 'quick' && e.spacing != null) add(['quick_hbox', 'quick_vbox'], [`spacing ${Math.round(e.spacing)}`]);
  }
  // Buttons of a group with their own look: their own styles, over the group's
  for (const [id, base] of [['nav', 'navigation_button'], ['quick', 'quick_button']]) {
    for (const [btn, it] of Object.entries(elOf(id).items || {})) {
      if (it.show === false || !(needsOwnStyle(it) || it.free)) continue;
      const bg = bgStyleLines(id, it, `${id}_${btn}`);
      blocks.push(`style ${btnStyle(id, btn)} is ${base}${bg.length ? ':\n' + bg.map(l => '    ' + l).join('\n') : ''}`);
      const tx = textStyleLines(id, it.style || {});
      blocks.push(`style ${btnStyle(id, btn)}_text is ${base}_text${tx.length ? ':\n' + tx.map(l => '    ' + l).join('\n') : ''}`);
    }
  }
  // Sounds of every button of the game
  const g = state.layout.global;
  const sounds = [];
  if (g.hoverSound) sounds.push(`hover_sound ${rpyStr(g.hoverSound)}`);
  if (g.clickSound) sounds.push(`activate_sound ${rpyStr(g.clickSound)}`);
  add('button', sounds);
  return blocks;
}

// Transitions of the menus and the mouse cursor
const TRANSITIONS = {
  dissolve: (t) => `Dissolve(${t})`,
  fade: (t) => `Fade(${r2(t / 2)}, 0.0, ${r2(t / 2)})`,
  pixellate: (t) => `Pixellate(${t}, 5)`,
  wipeleft: (t) => `CropMove(${t}, "wipeleft")`,
  slideleft: (t) => `CropMove(${t}, "slideleft")`,
  slideup: (t) => `CropMove(${t}, "slideup")`
};
function pythonLines() {
  const g = state.layout.global;
  const lines = [];
  for (const k of ['enter', 'exit', 'intra']) {
    const tr = g.transitions?.[k];
    if (!tr) continue;
    lines.push(`config.${k}_transition = ${tr.kind === 'none' ? 'None' : TRANSITIONS[tr.kind](r2(tr.time ?? 0.3))}`);
  }
  if (g.cursor?.image) lines.push(`config.mouse = { "default": [ (${rpyStr(g.cursor.image)}, ${Math.round(g.cursor.x || 0)}, ${Math.round(g.cursor.y || 0)}) ] }`);
  return lines;
}

function layoutMarker() {
  // Picked files still to copy are not kept: only what is in the project
  const els = JSON.parse(JSON.stringify(state.layout.els));
  for (const e of Object.values(els)) {
    if (e.bg) delete e.bg.files;
    for (const it of Object.values(e.items || {})) { delete it.files; if (it.bg) delete it.bg.files; }
  }
  const g = JSON.parse(JSON.stringify(state.layout.global));
  if (g.cursor) delete g.cursor.file;
  return LAYOUT_MARKER + JSON.stringify({ version: 1, els, global: g });
}

function layoutCode() {
  const parts = [...styleBlocks(), ...screenOverrides()];
  const py = pythonLines();
  if (py.length) parts.push('init python:\n' + py.map(l => '    ' + l).join('\n'));
  return [layoutMarker(), '##', `## ${t('gm_code_header')}`, '', 'init offset = 1', '', ...parts.map(p => p + '\n')].join('\n').replace(/\n*$/, '\n');
}

// ── Saving the layout ──

function drawBgCanvas(b, st) {
  const n = drawnBorder(b);
  const size = n * 2 + 8;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  const color = st === 'hover' ? (b.hover || b.color) : st === 'selected' ? (b.selected || b.hover || b.color) : b.color;
  const bw = b.borderWidth || 0;
  ctx.beginPath();
  const r = Math.max(0, (b.radius || 0));
  const path = (inset) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(inset, inset, size - inset * 2, size - inset * 2, Math.max(0, r - inset)); else ctx.rect(inset, inset, size - inset * 2, size - inset * 2); };
  path(0);
  ctx.fillStyle = rgba(bw ? (st === 'hover' ? (b.borderHover || b.borderColor || '#ffffff') : (b.borderColor || '#ffffff')) : color || '#000000', bw ? 100 : b.opacity ?? 80);
  ctx.fill();
  if (bw) {
    ctx.globalCompositeOperation = 'destination-out';
    path(bw); ctx.fillStyle = '#000'; ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    path(bw); ctx.fillStyle = rgba(color || '#000000', b.opacity ?? 80); ctx.fill();
  }
  return c;
}

// Picked files go into the project (files → images)
async function copyPicked(o, fileId) {
  if (!o?.files) return;
  o.images = o.images || {};
  for (const [st, f] of Object.entries(o.files)) {
    const ext = (f.split('.').pop() || 'png').toLowerCase();
    if (!await window.guiApi.copyFileToProject(f, bgFile(fileId, st, ext))) throw new Error(f);
    o.images[st] = bgFile(fileId, st, ext);
  }
  delete o.files;
}

async function saveBg(id, b, fileId) {
  const states = ['idle', ...(GM_ELEMENTS[id].bg.states || [])];
  if (b.kind === 'color') {
    for (const st of states) if (!await window.guiApi.writeBinaryFile(bgFile(fileId, st), await pngBytes(drawBgCanvas(b, st)))) throw new Error(bgFile(fileId, st));
  } else if (b.kind === 'image') await copyPicked(b, fileId);
}

async function saveLayoutImages() {
  for (const [id, e] of Object.entries(state.layout.els)) {
    const d = GM_ELEMENTS[id];
    if (d?.bg && e.bg) await saveBg(id, e.bg, id);
    for (const [btn, it] of Object.entries(e.items || {})) {
      if (it.bg) await saveBg(id, it.bg, `${id}_${btn}`);
      if (it.kind === 'image') await copyPicked(it, `${id}_${btn}_image`);
    }
  }
  const c = state.layout.global.cursor;
  if (c?.file) {
    const ext = (c.file.split('.').pop() || 'png').toLowerCase();
    if (!await window.guiApi.copyFileToProject(c.file, LAYOUT_IMAGES + 'cursor.' + ext)) throw new Error(c.file);
    c.image = LAYOUT_IMAGES + 'cursor.' + ext;
    delete c.file;
  }
}

function readLayoutMarker(text) {
  const line = (text || '').split(/\r?\n/).find(l => l.startsWith(LAYOUT_MARKER));
  try { const saved = line && JSON.parse(line.slice(LAYOUT_MARKER.length)); return { els: saved?.els || {}, global: saved?.global || {} }; } catch (e) { return { els: {}, global: {} }; }
}

async function saveMenuLayout() {
  if (JSON.stringify(state.layout) === JSON.stringify(loaded.layout)) return;
  const onDisk = readLayoutMarker(await window.guiApi.readFile(LAYOUT_FILE));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const [part, mine, before] of [['els', state.layout.els, loaded.layout.els], ['global', state.layout.global, loaded.layout.global]]) {
    for (const k of new Set([...Object.keys(mine), ...Object.keys(before)])) {
      if (!same(mine[k], before[k])) continue;            // changed here: this editor's
      if (onDisk[part][k] === undefined) delete mine[k]; else mine[k] = onDisk[part][k];
    }
    for (const k of Object.keys(onDisk[part])) if (!(k in mine) && !(k in before)) mine[k] = onDisk[part][k];
  }
  await saveLayoutImages();
  if (!await window.guiApi.writeFile(LAYOUT_FILE, layoutCode())) throw new Error(LAYOUT_FILE);
}

async function loadMenuLayout(s) {
  readScreens(await window.guiApi.readFile('screens.rpy') || '');
  s.layout = readLayoutMarker(await window.guiApi.readFile(LAYOUT_FILE));
}
