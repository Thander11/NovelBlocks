// ═══════════════════════════════════════════════════════════
// NovelBlocks — Visual position editor (Declarations › Positions).
// A stage at the game's resolution, with a background and a sprite
// chosen by the user: every position shows as a guide, and the chosen
// one can be dragged (or nudged with the arrow keys); it's saved in
// positions.rpy as define name = Position(xalign=…, yalign=…).
// Uses positions.js (shared) and the window's data (declaration-renderer.js).
// ═══════════════════════════════════════════════════════════

let peSelected = '';          // the position chosen (one of positions.rpy, or Ren'Py's own)
let peBackground = '';        // background key shown behind
let peSprite = '';            // sprite key dragged around
let peResolution = null;      // { W, H } from gui.rpy
const peSizes = {};           // image path → { w, h } (natural size, in game pixels)
let peSaveTimer = null;

function pePositions() { return parsePositionDefines(transformsPos); }
const peAllSprites = () => characters.flatMap(c => c.images.map(i => ({ key: i.key, path: i.path, char: c.displayName })));
const peAllBackgrounds = () => [...backgrounds, ...scenes];

async function peLoadResolution() {
  if (peResolution) return peResolution;
  const gui = await window.declApi.readFile('gui.rpy') || '';
  const m = /gui\.init\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)/.exec(gui);
  peResolution = m ? { W: +m[1], H: +m[2] } : { W: 1920, H: 1080 };
  return peResolution;
}

// The natural size of an image (Ren'Py shows sprites at their own size)
function peSize(path) {
  if (peSizes[path]) return Promise.resolve(peSizes[path]);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { peSizes[path] = { w: img.naturalWidth, h: img.naturalHeight }; resolve(peSizes[path]); };
    // A missing picture: a silhouette of a usual sprite's size, still draggable
    img.onerror = () => { peSizes[path] = { w: 400, h: 800, missing: true }; resolve(peSizes[path]); };
    img.src = getImageURL(path);
  });
}

// The chosen position's values: { name, x, y, editable, builtin }
function peCurrent() {
  const mine = pePositions().find(p => p.name === peSelected);
  if (mine) return mine;
  if (RENPY_POSITIONS[peSelected]) return { name: peSelected, ...RENPY_POSITIONS[peSelected], editable: false, builtin: true };
  return null;
}

async function renderPositionEditor() {
  const host = document.getElementById('pos-visual');
  if (!host) return;
  const { W, H } = await peLoadResolution();
  const positions = pePositions();
  const sprites = peAllSprites();
  const bgs = peAllBackgrounds();
  if (!peSelected || !(positions.some(p => p.name === peSelected) || RENPY_POSITIONS[peSelected])) peSelected = positions[0]?.name || 'center';
  if (!sprites.some(s => s.key === peSprite)) peSprite = sprites[0]?.key || '';
  if (peBackground && !bgs.some(b => b.key === peBackground)) peBackground = '';
  const cur = peCurrent();
  const sprite = sprites.find(s => s.key === peSprite);
  const size = sprite ? await peSize(sprite.path) : { w: 400, h: 800, missing: true };
  const bg = bgs.find(b => b.key === peBackground);

  // Guides: where each position puts the sprite's anchor point
  const guide = (p, builtin) => `<button type="button" class="pe-guide${p.name === peSelected ? ' on' : ''}${builtin ? ' builtin' : ''}"
      style="left:${p.x * 100}%;top:${p.y * 100}%" onclick="peSelect('${p.name}')" title="${escHtml(p.name)}">
      <i></i><span>${escHtml(p.name)}</span></button>`;
  const spriteBox = cur ? (() => {
    const pos = alignToTopLeft(cur.x, cur.y, size.w, size.h, W, H);
    const tag = size.missing ? 'div' : 'img';
    return `<${tag} id="pe-sprite" class="pe-sprite${cur.editable || cur.builtin ? ' draggable' : ''}${size.missing ? ' missing' : ''}" ${size.missing ? '' : `src="${getImageURL(sprite.path)}" alt="${escHtml(sprite.key)}"`} draggable="false" tabindex="0" role="button"
        style="left:${pos.left / W * 100}%;top:${pos.top / H * 100}%;width:${size.w / W * 100}%;height:${size.h / H * 100}%"
        aria-label="${escHtml(t('pe_sprite_hint', cur.name))}" onpointerdown="peDragStart(event)" onkeydown="peKey(event)">${size.missing ? '</div>' : ''}`;
  })() : '';

  host.innerHTML = `
    <div class="pe-toolbar">
      <label>${escHtml(t('pe_background'))}
        <select class="form-select" onchange="peBackground = this.value; renderPositionEditor()">
          <option value="">${escHtml(t('pe_no_background'))}</option>
          ${bgs.map(b => `<option value="${escHtml(b.key)}"${b.key === peBackground ? ' selected' : ''}>${escHtml(b.key)}</option>`).join('')}
        </select></label>
      <label>${escHtml(t('pe_sprite'))}
        <select class="form-select" onchange="peSprite = this.value; renderPositionEditor()">
          ${sprites.map(s => `<option value="${escHtml(s.key)}"${s.key === peSprite ? ' selected' : ''}>${escHtml(s.key)}</option>`).join('') || `<option value="">${escHtml(t('pe_no_sprites'))}</option>`}
        </select></label>
    </div>
    <div class="pe-body">
      <div class="pe-stage-wrap">
        <div class="pe-stage" id="pe-stage" style="aspect-ratio:${W} / ${H}">
          ${bg ? `<img class="pe-bg" src="${getImageURL(bg.path)}" alt="" draggable="false">` : ''}
          ${Object.entries(RENPY_POSITIONS).map(([name, v]) => guide({ name, ...v }, true)).join('')}
          ${positions.map(p => guide(p, false)).join('')}
          ${spriteBox}
        </div>
        <p class="pe-hint">${escHtml(!sprite ? t('pe_no_sprites') : !cur ? '' : cur.builtin ? t('pe_builtin_hint', cur.name) : !cur.editable ? t('pe_code_hint', cur.name) : t('pe_drag_hint'))}</p>
      </div>
      <div class="pe-side">
        <button class="btn btn-primary btn-sm pe-new" onclick="peNew()">${icon('plus', 13)}${escHtml(t('pe_new'))}</button>
        <div class="pe-group">${escHtml(t('pe_mine'))}</div>
        <ul class="pe-list">${positions.map(p => `
          <li class="pe-row${p.name === peSelected ? ' on' : ''}">
            <button class="pe-name" onclick="peSelect('${p.name}')">${escHtml(p.name)}</button>
            ${p.editable ? `<label>x <input type="number" min="0" max="1" step="0.01" value="${p.x}" onchange="peSetValue('${p.name}', 'x', this.value)"></label>
              <label>y <input type="number" min="0" max="1" step="0.01" value="${p.y}" onchange="peSetValue('${p.name}', 'y', this.value)"></label>`
              : `<span class="pe-code">${escHtml(t('pe_code_only'))}</span>`}
            <button class="pe-del" onclick="peDelete('${p.name}')" title="${escHtml(t('delete_item'))}" aria-label="${escHtml(t('delete_item'))} ${escHtml(p.name)}">${icon('trash', 13)}</button>
          </li>`).join('') || `<li class="pe-none">${escHtml(t('pe_none'))}</li>`}</ul>
        <div class="pe-group">${escHtml(t('pe_renpy'))}</div>
        <ul class="pe-list builtin">${Object.entries(RENPY_POSITIONS).map(([name, v]) => `
          <li class="pe-row${name === peSelected ? ' on' : ''}">
            <button class="pe-name" onclick="peSelect('${name}')">${escHtml(name)}</button>
            <span class="pe-code">${v.x} · ${v.y}</span>
            <button class="pe-del" onclick="peNew('${name}')" title="${escHtml(t('pe_copy', name))}" aria-label="${escHtml(t('pe_copy', name))}">${icon('copy', 13)}</button>
          </li>`).join('')}</ul>
      </div>
    </div>`;
}

function peSelect(name) {
  peSelected = name;
  renderPositionEditor();
}

// Saves positions.rpy (a moment after the last change) and tells the main window
async function peWrite(text) {
  transformsPos = text;
  clearTimeout(peSaveTimer);
  await window.declApi.writeFile('positions.rpy', text);
  notifyMainReload();
  if (typeof loadPositions === 'function') loadPositions();
}

function peSaveSoon(name, x, y) {
  transformsPos = setPositionDefine(transformsPos, name, x, y);
  clearTimeout(peSaveTimer);
  peSaveTimer = setTimeout(() => peWrite(transformsPos), 300);
}

function peSetValue(name, axis, value) {
  const p = pePositions().find(q => q.name === name);
  if (!p) return;
  const v = Math.max(0, Math.min(1, parseFloat(value) || 0));
  peSaveSoon(name, axis === 'x' ? v : p.x, axis === 'y' ? v : p.y);
  peSelected = name;
  renderPositionEditor();
}

// A new position: named by the user, starting where the chosen one is (or a Ren'Py one it copies)
async function peNew(from) {
  const base = from ? { ...RENPY_POSITIONS[from] } : (peCurrent() || { x: 0.5, y: 1.0 });
  const names = pePositions().map(p => p.name);
  const name = await showPrompt(t('pe_new_name'), {
    title: t('pe_new'), value: from ? `my_${from}` : '', placeholder: 'center_left',
    validate: (v) => { const k = positionNameProblem(v, names); return k ? t(k) : ''; }
  });
  if (!name) return;
  await peWrite(setPositionDefine(transformsPos, name, base.x, base.y));
  peSelected = name;
  renderPositionEditor();
  notify(t('pe_created', name), 'ok');
}

// Deleting a position the scripts use would make Ren'Py stop there: say where
async function peDelete(name) {
  const files = [];
  for (const f of await window.declApi.listRpyFiles()) {
    if (f === 'positions.rpy') continue;
    files.push({ name: f, text: await window.declApi.readFile(f) || '' });
  }
  const uses = findPositionUses(files, name);
  const ok = uses.length
    ? await showConfirm(t('pe_delete_used', name, uses.length), { danger: true, detail: uses.slice(0, 12).map(u => `${u.file}:${u.line}  ${u.code}`).join('\n') + (uses.length > 12 ? '\n…' : '') })
    : await showConfirm(t('pe_delete_confirm', name), { danger: true });
  if (!ok) return;
  await peWrite(removePositionDefine(transformsPos, name));
  if (peSelected === name) peSelected = '';
  renderPositionEditor();
  notify(t('pe_deleted', name), 'ok');
}

// ── Dragging the sprite ──

async function peDragStart(e) {
  const cur = peCurrent();
  const img = e.currentTarget;
  if (!cur || e.button !== 0) return;
  e.preventDefault();
  img.setPointerCapture(e.pointerId);
  const stage = document.getElementById('pe-stage');
  const { W, H } = await peLoadResolution();
  const sprite = peAllSprites().find(s => s.key === peSprite);
  const size = sprite ? await peSize(sprite.path) : { w: 400, h: 800, missing: true };
  const scale = stage.getBoundingClientRect().width / W;
  const start = alignToTopLeft(cur.x, cur.y, size.w, size.h, W, H);
  const sx = e.clientX, sy = e.clientY;
  let now = { x: cur.x, y: cur.y };
  img.classList.add('dragging');
  const move = (ev) => {
    const left = Math.max(Math.min(0, W - size.w), Math.min(Math.max(0, W - size.w), start.left + (ev.clientX - sx) / scale));
    const top = Math.max(Math.min(0, H - size.h), Math.min(Math.max(0, H - size.h), start.top + (ev.clientY - sy) / scale));
    now = topLeftToAlign(left, top, size.w, size.h, W, H, cur);
    const p = alignToTopLeft(now.x, now.y, size.w, size.h, W, H);
    img.style.left = p.left / W * 100 + '%';
    img.style.top = p.top / H * 100 + '%';
    const hint = document.querySelector('.pe-hint');
    if (hint) hint.textContent = `${cur.name}: xalign ${now.x} · yalign ${now.y}`;
  };
  const up = async () => {
    img.removeEventListener('pointermove', move);
    img.removeEventListener('pointerup', up);
    img.removeEventListener('pointercancel', up);
    img.classList.remove('dragging');
    if (now.x === cur.x && now.y === cur.y) return;
    if (cur.builtin) {
      // Ren'Py's own positions don't change: the new place becomes a position of the project
      const names = pePositions().map(p => p.name);
      const name = await showPrompt(t('pe_new_name'), { title: t('pe_new'), value: `my_${cur.name}`,
        validate: (v) => { const k = positionNameProblem(v, names); return k ? t(k) : ''; } });
      if (name) { await peWrite(setPositionDefine(transformsPos, name, now.x, now.y)); peSelected = name; notify(t('pe_created', name), 'ok'); }
      renderPositionEditor();
      return;
    }
    if (!cur.editable) { renderPositionEditor(); return; }
    peSaveSoon(cur.name, now.x, now.y);
    renderPositionEditor();
  };
  img.addEventListener('pointermove', move);
  img.addEventListener('pointerup', up);
  img.addEventListener('pointercancel', up);
}

// Arrow keys: 0.01 (Shift: 0.05)
function peKey(e) {
  const cur = peCurrent();
  if (!cur || !cur.editable) return;
  const step = e.shiftKey ? 0.05 : 0.01;
  const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (!d) return;
  e.preventDefault();
  peSaveSoon(cur.name, roundAlign(cur.x + d[0]), roundAlign(cur.y + d[1]));
  renderPositionEditor().then(() => document.getElementById('pe-sprite')?.focus());
}
