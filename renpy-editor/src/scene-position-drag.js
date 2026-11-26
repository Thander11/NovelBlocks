// ═══════════════════════════════════════════════════════════
// NovelBlocks — Dragging characters in the scene preview.
// Drop a sprite somewhere and choose: a new position for this show
// (the block takes it), or move the position it uses (every scene with
// that position changes). Positions are lines of positions.rpy
// (positions.js); the preview places sprites as Ren'Py does.
// ═══════════════════════════════════════════════════════════

function initScenePositionDrag() {
  const box = document.getElementById('scene-preview');
  if (!box || box.dataset.dragReady) return;
  box.dataset.dragReady = '1';
  box.addEventListener('pointerdown', onSceneSpriteDown);
}

async function onSceneSpriteDown(e) {
  const el = e.target.closest('.sp-sprite');
  if (!el || e.button !== 0 || el.dataset.layer === undefined) return;
  const st = computeSceneState(previewBlockIndex());
  const layer = st.layers[+el.dataset.layer];
  if (!layer || !layer.src) return;
  e.preventDefault();
  const stage = el.closest('.sp-stage');
  const { width: W, height: H } = data.resolution;
  const scale = stage.getBoundingClientRect().width / W;
  const w = el.offsetWidth, h = el.offsetHeight;
  const from = data.positionAligns[layer.position] || BUILTIN_POSITIONS[layer.position] || BUILTIN_POSITIONS.center;
  const start = alignToTopLeft(from.x, from.y, w, h, W, H);
  const sx = e.clientX, sy = e.clientY;
  let now = { ...from }, moved = false;
  el.setPointerCapture(e.pointerId);
  el.classList.add('dragging');
  const place = (left, top) => { el.style.left = left + 'px'; el.style.top = top + 'px'; el.style.transform = 'none'; };
  const move = (ev) => {
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return;
    moved = true;
    const left = Math.max(Math.min(0, W - w), Math.min(Math.max(0, W - w), start.left + (ev.clientX - sx) / scale));
    const top = Math.max(Math.min(0, H - h), Math.min(Math.max(0, H - h), start.top + (ev.clientY - sy) / scale));
    now = topLeftToAlign(left, top, w, h, W, H, from);
    const p = alignToTopLeft(now.x, now.y, w, h, W, H);
    place(p.left, p.top);
    const info = document.getElementById('scene-preview-info');
    if (info) info.textContent = `xalign ${now.x} · yalign ${now.y}`;
  };
  const up = async () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    el.classList.remove('dragging');
    if (!moved || (now.x === from.x && now.y === from.y)) { updateScenePreview(); return; }
    await dropSceneSprite(layer, now);
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

// After the drop: a new position for this block, or the one it uses moved
async function dropSceneSprite(layer, at) {
  const text = await window.api.readFile('positions.rpy') || '';
  const mine = parsePositionDefines(text).find(p => p.name === layer.position && p.editable);
  const buttons = [t('cancel'), t('pe_scene_new')];
  if (mine) buttons.push(t('pe_scene_move', mine.name));
  const choice = await showDialog({
    title: t('pe_scene_title', layer.tag), message: t(mine ? 'pe_scene_question_move' : 'pe_scene_question', layer.position || 'center'),
    detail: `xalign ${at.x} · yalign ${at.y}`, type: 'question', buttons, defaultId: 1, cancelId: 0
  });
  if (choice === 1) {
    const name = await showPrompt(t('pe_new_name'), {
      title: t('pe_new'), placeholder: 'center_left', value: `${layer.tag}_pos`,
      validate: (v) => { const k = positionNameProblem(v, parsePositionDefines(text).map(p => p.name).concat(data.positions || [])); return k ? t(k) : ''; }
    });
    if (!name) { updateScenePreview(); return; }
    await window.api.writeFile('positions.rpy', setPositionDefine(text, name, at.x, at.y));
    layer.src.position = name;
    await loadProjectData();
    renderBlocks();
    updateCodePreview();
    notify(t('pe_scene_created', name, layer.tag), 'ok');
  } else if (choice === 2 && mine) {
    await window.api.writeFile('positions.rpy', setPositionDefine(text, mine.name, at.x, at.y));
    await loadProjectData();
    renderBlocks();
    notify(t('pe_scene_moved', mine.name), 'ok');
  }
  updateScenePreview();
}

initScenePositionDrag();
