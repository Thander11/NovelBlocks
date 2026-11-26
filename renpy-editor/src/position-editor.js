// ═══════════════════════════════════════════════════════════
// NovelBlocks — Visual position editor (Declarations › Positions).
// A stage at the game's resolution, with a background and a sprite
// chosen by the user: every position shows as a guide, and the chosen
// one can be dragged in both directions (or nudged with the arrow
// keys). Moves stay as a draft until "Save"; "Back to the saved one"
// puts the position back as positions.rpy has it.
// Uses positions.js (shared) and the window's data (declaration-renderer.js).
// ═══════════════════════════════════════════════════════════

let peSelected = '';          // the position chosen (one of positions.rpy, or Ren'Py's own)
let peBackground = '';        // background key shown behind
let peSprite = '';            // sprite key dragged around
let peResolution = null;      // { W, H } from gui.rpy
const peSizes = {};           // image path → { w, h, missing } (natural size, in game pixels)
const peDraft = {};           // name → position moved but not saved yet

// The positions as saved, and as shown (with the unsaved moves)
const peSaved = () => parsePositionDefines(transformsPos);
const pePositions = () => peSaved().map(p => peDraft[p.name] ? { ...p, ...peDraft[p.name], draft: true } : p);
const peAllSprites = () => characters.flatMap(c => c.images.map(i => ({ key: i.key, path: i.path, char: c.displayName })));
const peAllBackgrounds = () => [...backgrounds, ...scenes];
const peDraftCount = () => Object.keys(peDraft).length;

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

async function peSpriteSize() {
  const sprite = peAllSprites().find(s => s.key === peSprite);
  return { sprite, size: sprite ? await peSize(sprite.path) : { w: 400, h: 800, missing: true } };
}

// The chosen position: { name, xpos, xanchor, ypos, yanchor, editable, builtin, draft }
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
  // Drafts of positions that are gone from the file
  for (const name of Object.keys(peDraft)) if (!positions.some(p => p.name === name)) delete peDraft[name];
  if (!peSelected || !(positions.some(p => p.name === peSelected) || RENPY_POSITIONS[peSelected])) peSelected = positions[0]?.name || 'center';
  if (!sprites.some(s => s.key === peSprite)) peSprite = sprites[0]?.key || '';
  if (peBackground && !bgs.some(b => b.key === peBackground)) peBackground = '';
  const cur = peCurrent();
  const { sprite, size } = await peSpriteSize();
  const bg = bgs.find(b => b.key === peBackground);
  const drafts = peDraftCount();

  // Guides: the point of the screen each position puts the sprite at
  const guide = (p, builtin) => `<button type="button" class="pe-guide${p.name === peSelected ? ' on' : ''}${builtin ? ' builtin' : ''}${p.draft ? ' draft' : ''}"
      style="left:${p.xpos * 100}%;top:${Math.min(p.ypos, 1) * 100}%" onclick="peSelect('${p.name}')" title="${escHtml(p.name)}">
      <i></i><span>${escHtml(p.name)}${p.draft ? ' •' : ''}</span></button>`;
  const spriteBox = cur ? (() => {
    const pos = positionTopLeft(cur, size.w, size.h, W, H);
    const tag = size.missing ? 'div' : 'img';
    return `<${tag} id="pe-sprite" class="pe-sprite${cur.editable || cur.builtin ? ' draggable' : ''}${size.missing ? ' missing' : ''}"
        ${size.missing ? '' : `src="${getImageURL(sprite.path)}" alt="${escHtml(sprite.key)}"`} draggable="false" tabindex="0" role="button"
        style="left:${pos.left / W * 100}%;top:${pos.top / H * 100}%;width:${size.w / W * 100}%;height:${size.h / H * 100}%"
        aria-label="${escHtml(t('pe_sprite_hint', cur.name))}" onpointerdown="peDragStart(event)" onkeydown="peKey(event)">${size.missing ? '</div>' : ''}`;
  })() : '';
  const hint = !cur ? '' : cur.builtin ? t('pe_builtin_hint', cur.name) : !cur.editable ? t('pe_code_hint', cur.name) : t('pe_drag_hint');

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
      <div class="pe-save-bar">
        <button class="btn btn-secondary btn-sm" onclick="peRevert('${cur ? cur.name : ''}')" ${cur && cur.draft ? '' : 'disabled'} title="${escHtml(t('pe_revert_hint'))}">${icon('undo', 13)}${escHtml(t('pe_revert'))}</button>
        <button class="btn btn-primary btn-sm" onclick="peSave()" ${drafts ? '' : 'disabled'}>${icon('save', 13)}${escHtml(drafts > 1 ? t('pe_save_n', drafts) : t('pe_save'))}</button>
      </div>
    </div>
    <div class="pe-body">
      <div class="pe-stage-wrap">
        <div class="pe-stage" id="pe-stage" style="aspect-ratio:${W} / ${H}">
          ${bg ? `<img class="pe-bg" src="${getImageURL(bg.path)}" alt="" draggable="false">` : ''}
          ${Object.entries(RENPY_POSITIONS).map(([name, v]) => guide({ name, ...v }, true)).join('')}
          ${positions.map(p => guide(p, false)).join('')}
          ${spriteBox}
        </div>
        <p class="pe-hint" id="pe-hint">${escHtml(cur && cur.draft ? `${hint} ${t('pe_unsaved')}` : hint)}</p>
      </div>
      <div class="pe-side">
        <button class="btn btn-primary btn-sm pe-new" onclick="peNew()">${icon('plus', 13)}${escHtml(t('pe_new'))}</button>
        <div class="pe-group">${escHtml(t('pe_mine'))}</div>
        <ul class="pe-list">${positions.map(p => `
          <li class="pe-row${p.name === peSelected ? ' on' : ''}${p.draft ? ' draft' : ''}">
            <button class="pe-name" onclick="peSelect('${p.name}')" title="${escHtml(p.draft ? t('pe_unsaved') : p.name)}">${escHtml(p.name)}${p.draft ? ' <b class="pe-dot" aria-hidden="true">•</b>' : ''}</button>
            ${p.editable ? `<label>x <input type="number" step="0.01" value="${round2(p.xpos)}" onchange="peSetValue('${p.name}', 'x', this.value)" aria-label="${escHtml(p.name)} x"></label>
              <label>y <input type="number" step="0.01" value="${round2(p.ypos)}" onchange="peSetValue('${p.name}', 'y', this.value)" aria-label="${escHtml(p.name)} y"></label>`
              : `<span class="pe-code">${escHtml(t('pe_code_only'))}</span>`}
            <button class="pe-del" onclick="peDelete('${p.name}')" title="${escHtml(t('delete_item'))}" aria-label="${escHtml(t('delete_item'))} ${escHtml(p.name)}">${icon('trash', 13)}</button>
          </li>`).join('') || `<li class="pe-none">${escHtml(t('pe_none'))}</li>`}</ul>
        <div class="pe-group">${escHtml(t('pe_renpy'))}</div>
        <ul class="pe-list builtin">${Object.entries(RENPY_POSITIONS).map(([name, v]) => `
          <li class="pe-row${name === peSelected ? ' on' : ''}">
            <button class="pe-name" onclick="peSelect('${name}')">${escHtml(name)}</button>
            <span class="pe-code">${escHtml(positionSummary(v))}</span>
            <button class="pe-del" onclick="peNew('${name}')" title="${escHtml(t('pe_copy', name))}" aria-label="${escHtml(t('pe_copy', name))}">${icon('copy', 13)}</button>
          </li>`).join('')}</ul>
      </div>
    </div>`;
}

function peSelect(name) {
  peSelected = name;
  renderPositionEditor();
}

// A move, kept as a draft (nothing is written until "Save")
function peMove(name, p) {
  const saved = peSaved().find(q => q.name === name);
  if (saved && samePosition(saved, p)) delete peDraft[name];
  else peDraft[name] = { xpos: p.xpos, xanchor: p.xanchor, ypos: p.ypos, yanchor: p.yanchor };
}

function peSetValue(name, axis, value) {
  const p = pePositions().find(q => q.name === name);
  if (!p) return;
  const v = round2(parseFloat(value) || 0);
  // A typed number moves the point of the screen; xalign/yalign stay so
  const next = { ...p };
  if (sameValue(p[axis + 'pos'], p[axis + 'anchor']) && v >= 0 && v <= 1) { next[axis + 'pos'] = v; next[axis + 'anchor'] = v; }
  else next[axis + 'pos'] = v;
  peMove(name, next);
  peSelected = name;
  renderPositionEditor();
}

// "Save": every moved position goes to positions.rpy at once
async function peSave() {
  if (!peDraftCount()) return;
  let text = transformsPos;
  for (const [name, p] of Object.entries(peDraft)) text = setPositionDefine(text, name, p);
  await window.declApi.writeFile('positions.rpy', text);
  const n = peDraftCount();
  for (const name of Object.keys(peDraft)) delete peDraft[name];
  transformsPos = text;
  notifyMainReload();
  if (typeof loadPositions === 'function') loadPositions(); else renderPositionEditor();
  notify(n > 1 ? t('pe_saved_n', n) : t('pe_saved'), 'ok');
}

// "Back to the saved one": the position as positions.rpy has it
function peRevert(name) {
  if (!name || !peDraft[name]) return;
  delete peDraft[name];
  renderPositionEditor();
}

// Writes positions.rpy now (creating and deleting positions aren't drafts) and tells the main window
async function peWrite(text) {
  transformsPos = text;
  await window.declApi.writeFile('positions.rpy', text);
  notifyMainReload();
  if (typeof loadPositions === 'function') loadPositions(); else renderPositionEditor();
}

const peNameProblem = (v) => { const k = positionNameProblem(v, peSaved().map(p => p.name)); return k ? t(k) : ''; };

// A new position: named by the user, starting where the chosen one is (or a Ren'Py one it copies)
async function peNew(from, at) {
  const cur = peCurrent();
  const base = at || (from ? RENPY_POSITIONS[from] : cur) || RENPY_POSITIONS.center;
  const name = await showPrompt(t('pe_new_name'), {
    title: t('pe_new'), value: from ? `my_${from}` : '', placeholder: 'center_left', validate: peNameProblem
  });
  if (!name) { renderPositionEditor(); return; }
  await peWrite(setPositionDefine(transformsPos, name, base));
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
  delete peDraft[name];
  await peWrite(removePositionDefine(transformsPos, name));
  if (peSelected === name) peSelected = '';
  renderPositionEditor();
  notify(t('pe_deleted', name), 'ok');
}

// ── Dragging the sprite, in both directions ──

async function peDragStart(e) {
  const cur = peCurrent();
  const el = e.currentTarget;
  if (!cur || e.button !== 0 || !(cur.editable || cur.builtin)) return;
  e.preventDefault();
  el.setPointerCapture(e.pointerId);
  const stage = document.getElementById('pe-stage');
  const { W, H } = await peLoadResolution();
  const { size } = await peSpriteSize();
  const scale = stage.getBoundingClientRect().width / W;
  const start = positionTopLeft(cur, size.w, size.h, W, H);
  const sx = e.clientX, sy = e.clientY;
  let now = cur;
  el.classList.add('dragging');
  const move = (ev) => {
    const tl = clampTopLeft(start.left + (ev.clientX - sx) / scale, start.top + (ev.clientY - sy) / scale, size.w, size.h, W, H);
    now = positionFromTopLeft(tl.left, tl.top, size.w, size.h, W, H, cur);
    const p = positionTopLeft(now, size.w, size.h, W, H);
    el.style.left = p.left / W * 100 + '%';
    el.style.top = p.top / H * 100 + '%';
    const hint = document.getElementById('pe-hint');
    if (hint) hint.textContent = `${cur.name}: ${positionArgs(now)}`;
  };
  const up = async () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    el.classList.remove('dragging');
    if (samePosition(now, cur)) return;
    // Ren'Py's own positions don't change: the new place can become a position of the project
    if (cur.builtin) { await peNew(null, now); return; }
    peMove(cur.name, now);
    renderPositionEditor();
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

// Arrow keys: a hundredth of the screen (Shift: five)
async function peKey(e) {
  const cur = peCurrent();
  if (!cur || !cur.editable) return;
  const step = e.shiftKey ? 0.05 : 0.01;
  const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (!d) return;
  e.preventDefault();
  const { W, H } = await peLoadResolution();
  const { size } = await peSpriteSize();
  const tl = positionTopLeft(cur, size.w, size.h, W, H);
  const c = clampTopLeft(tl.left + d[0] * W, tl.top + d[1] * H, size.w, size.h, W, H);
  peMove(cur.name, positionFromTopLeft(c.left, c.top, size.w, size.h, W, H, cur));
  await renderPositionEditor();
  document.getElementById('pe-sprite')?.focus();
}
