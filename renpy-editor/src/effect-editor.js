// ═══════════════════════════════════════════════════════════
// NovelBlocks — Effects editor (Declarations › Animations).
// The effects of animations.rpy as steps: change at once, animate,
// pause, and repeat. A live preview plays the effect on a sprite or a
// background of the project. Edits are a draft until "Save"; "Back to
// the saved one" undoes them. Transforms the editor can't show as steps
// stay as code (the form below). Uses effects.js (shared).
// ═══════════════════════════════════════════════════════════

let fxSelected = '';           // effect being edited
let fxTarget = 'sprite';       // what the preview plays it on: 'sprite' | 'background'
let fxSprite = '';
let fxBackground = '';
let fxStop = null;             // stops the preview's playback
const fxDraft = {};            // name → effect (steps) edited but not saved

const fxFile = () => parseEffectsFile(transformsAnim);
const fxEffect = (name) => fxDraft[name] || (fxFile().find(e => e.name === name) || {}).effect || null;
const fxClone = (e) => JSON.parse(JSON.stringify(e));
// The tint layer takes the shape of the picture
const fxMask = (path) => { const u = getImageURL(path); return `-webkit-mask-image:url('${u}');mask-image:url('${u}')`; };

async function renderEffectEditor() {
  const host = document.getElementById('fx-visual');
  if (!host) return;
  if (fxStop) { fxStop(); fxStop = null; }
  const list = fxFile();
  for (const name of Object.keys(fxDraft)) if (!list.some(e => e.name === name)) delete fxDraft[name];
  if (!list.some(e => e.name === fxSelected)) fxSelected = (list.find(e => e.effect) || list[0] || {}).name || '';
  const sprites = characters.flatMap(c => c.images);
  const bgs = [...backgrounds, ...scenes];
  if (!sprites.some(s => s.key === fxSprite)) fxSprite = sprites[0]?.key || '';
  if (!bgs.some(b => b.key === fxBackground)) fxBackground = bgs[0]?.key || '';
  const entry = list.find(e => e.name === fxSelected);
  const effect = fxSelected ? fxEffect(fxSelected) : null;
  const drafts = Object.keys(fxDraft).length;
  const { W, H } = await peLoadResolution();
  const sprite = sprites.find(s => s.key === fxSprite);
  const bg = bgs.find(b => b.key === fxBackground);

  // "New effect" opens the ways to start; hovering one plays it in the preview
  const templates = ['', ...Object.keys(EFFECT_TEMPLATES)].map(id => `<button type="button" role="menuitem" class="fx-tpl"
      onmouseenter="fxPreviewTemplate('${id}')" onfocus="fxPreviewTemplate('${id}')" onclick="fxNew(null, '${id}')">
      ${escHtml(id ? t('effect_tpl_' + id) : t('fx_empty'))}</button>`).join('');
  host.innerHTML = `
    <div class="fx-layout">
      <div class="fx-side">
        <div class="fx-new">
          <button class="btn btn-primary btn-sm" id="fx-new-btn" onclick="fxToggleTemplates()" aria-haspopup="true" aria-expanded="${fxTemplatesOpen}">${icon('plus', 13)}${escHtml(t('fx_new'))}</button>
          ${fxTemplatesOpen ? `<div class="fx-templates" role="menu" onmouseleave="fxPreviewTemplate(null)">
            <div class="fx-templates-title">${escHtml(t('fx_start_from'))}</div>${templates}</div>` : ''}
        </div>
        <ul class="pe-list">${list.map(e => `
          <li class="pe-row${e.name === fxSelected ? ' on' : ''}${fxDraft[e.name] ? ' draft' : ''}">
            <button class="pe-name" onclick="fxSelect('${e.name}')">${escHtml(e.name)}${fxDraft[e.name] ? ' <b class="pe-dot" aria-hidden="true">•</b>' : ''}</button>
            ${e.effect ? '' : `<span class="pe-code">${escHtml(t('pe_code_only'))}</span>`}
            <button class="pe-del" onclick="fxDuplicate('${e.name}')" title="${escHtml(t('fx_duplicate'))}" aria-label="${escHtml(t('fx_duplicate'))} ${escHtml(e.name)}" ${e.effect ? '' : 'disabled'}>${icon('copy', 13)}</button>
            <button class="pe-del" onclick="fxDelete('${e.name}')" title="${escHtml(t('delete_item'))}" aria-label="${escHtml(t('delete_item'))} ${escHtml(e.name)}">${icon('trash', 13)}</button>
          </li>`).join('') || `<li class="pe-none">${escHtml(t('fx_none'))}</li>`}</ul>
      </div>
      <div class="fx-main">
        <div class="pe-toolbar">
          <div class="fx-target" role="radiogroup" aria-label="${escHtml(t('fx_preview_on'))}">
            <label><input type="radio" name="fx-target" ${fxTarget === 'sprite' ? 'checked' : ''} onchange="fxTarget = 'sprite'; renderEffectEditor()"> ${escHtml(t('pe_sprite'))}</label>
            <select class="form-select" onchange="fxSprite = this.value; fxTarget = 'sprite'; renderEffectEditor()">${sprites.map(s => `<option value="${escHtml(s.key)}"${s.key === fxSprite ? ' selected' : ''}>${escHtml(s.key)}</option>`).join('')}</select>
            <label><input type="radio" name="fx-target" ${fxTarget === 'background' ? 'checked' : ''} onchange="fxTarget = 'background'; renderEffectEditor()"> ${escHtml(t('pe_background'))}</label>
            <select class="form-select" onchange="fxBackground = this.value; fxTarget = 'background'; renderEffectEditor()">${bgs.map(b => `<option value="${escHtml(b.key)}"${b.key === fxBackground ? ' selected' : ''}>${escHtml(b.key)}</option>`).join('')}</select>
          </div>
          <div class="pe-save-bar">
            <button class="btn btn-secondary btn-sm" onclick="fxRevert()" ${fxDraft[fxSelected] ? '' : 'disabled'} title="${escHtml(t('fx_revert_hint'))}">${icon('undo', 13)}${escHtml(t('pe_revert'))}</button>
            <button class="btn btn-primary btn-sm" onclick="fxSave()" ${drafts ? '' : 'disabled'}>${icon('save', 13)}${escHtml(drafts > 1 ? t('pe_save_n', drafts) : t('pe_save'))}</button>
          </div>
        </div>
        <div class="pe-stage fx-stage" id="fx-stage" style="aspect-ratio:${W} / ${H}">
          ${fxTarget === 'background' && bg ? `<div class="fx-box fx-bg" id="fx-box"><img src="${getImageURL(bg.path)}" alt="" draggable="false"><div class="fx-tint" style="${fxMask(bg.path)}"></div></div>`
            : sprite ? `<div class="fx-sprite-place" id="fx-place"><div class="fx-box" id="fx-box"><img src="${getImageURL(sprite.path)}" alt="" draggable="false" onerror="this.replaceWith(Object.assign(document.createElement('div'), { className: 'pe-sprite missing fx-missing' }))"><div class="fx-tint" style="${fxMask(sprite.path)}"></div></div></div>` : ''}
        </div>
        <div class="fx-play"><span id="fx-time">0.00 s</span>${effect ? ` · ${escHtml(t('fx_length', effectTime(effectLength(effect))))}` : ''}
          <button class="btn btn-secondary btn-sm" onclick="renderEffectEditor()">${icon('play', 12)}${escHtml(t('fx_replay'))}</button></div>
        ${!entry ? `<p class="pe-hint">${escHtml(t('fx_pick'))}</p>`
          : !effect ? `<p class="pe-hint">${escHtml(t('fx_code_hint', entry.name))}</p><pre class="fx-code">${escHtml(entry.code)}</pre>`
          : fxStepsHtml(effect)}
      </div>
    </div>`;
  fxLastPlay = { effect, sprite, W, H };
  if (effect) fxPlay(effect, sprite, W, H);
}

// The steps, each a card: kind, timing and its properties
function fxStepsHtml(effect) {
  const propOptions = (props) => Object.keys(EFFECT_PROPS).filter(k => !(k in props))
    .map(k => `<option value="${k}">${escHtml(t('fx_prop_' + k))}</option>`).join('');
  const propRow = (i, k, v) => {
    const p = EFFECT_PROPS[k];
    const input = p.color
      ? `<input type="color" data-fx="${i}:${k}:color" value="${escHtml(v)}" oninput="fxSlide(${i}, '${k}', this.value)" onchange="fxSetProp(${i}, '${k}', this.value)" aria-label="${escHtml(t('fx_prop_' + k))}">`
      : `<input type="range" min="${p.min}" max="${p.max}" step="${p.step}" data-fx="${i}:${k}:range" value="${v}" oninput="fxSlide(${i}, '${k}', +this.value, this)" onchange="fxSetProp(${i}, '${k}', +this.value)" aria-label="${escHtml(t('fx_prop_' + k))}">
         <input type="number" step="${p.step}" data-fx="${i}:${k}:number" value="${v}" onchange="fxSetProp(${i}, '${k}', +this.value)" aria-label="${escHtml(t('fx_prop_' + k))}">`;
    return `<div class="fx-prop"><span>${escHtml(t('fx_prop_' + k))}</span>${input}
      <button class="pe-del" onclick="fxRemoveProp(${i}, '${k}')" title="${escHtml(t('delete_item'))}" aria-label="${escHtml(t('delete_item'))}">${icon('close', 12)}</button></div>`;
  };
  // "When it appears" is always the first card: the first step when it's a change at once,
  // or an empty card that becomes that step when it gets a property. It doesn't move
  const hasAppear = effect.steps[0] && effect.steps[0].kind === 'set';
  const addProp = (i, props) => `<select class="form-select fx-add-prop" onchange="if (this.value) fxAddProp(${i}, this.value)" aria-label="${escHtml(t('fx_add_prop'))}">
          <option value="">${escHtml(t('fx_add_prop'))}</option>${propOptions(props)}</select>`;
  const appearProps = hasAppear ? effect.steps[0].props : {};
  const appear = `
    <div class="fx-step set appear" ondragover="fxDragOver(event, ${hasAppear ? 0 : -1}, true)" ondragleave="fxDragLeave(event)" ondrop="fxDrop(event, ${hasAppear ? 0 : -1}, true)">
      <div class="fx-step-head">
        <span class="fx-step-n" aria-hidden="true">${icon('play', 10)}</span>
        <b>${escHtml(t('fx_step_set_first'))}</b>
        <span class="fx-step-hint">${escHtml(t(Object.keys(appearProps).length ? 'fx_step_set_first_hint' : 'fx_step_set_first_empty'))}</span>
      </div>
      ${Object.entries(appearProps).map(([k, v]) => propRow(0, k, v)).join('')}
      ${addProp(hasAppear ? 0 : -1, appearProps)}
    </div>`;
  const first = hasAppear ? 1 : 0;
  const steps = effect.steps.map((s, i) => i < first ? '' : `
    <div class="fx-step ${s.kind}" ondragstart="fxDragStart(event, ${i})" ondragend="fxDragEnd(event)"
      ondragover="fxDragOver(event, ${i})" ondragleave="fxDragLeave(event)" ondrop="fxDrop(event, ${i})">
      <div class="fx-step-head">
        <span class="fx-grip" title="${escHtml(t('fx_drag_hint'))}" aria-hidden="true" onmousedown="this.closest('.fx-step').draggable = true">${icon('grip', 14)}</span>
        <span class="fx-step-n">${i - first + 1}</span>
        <b>${escHtml(t('fx_step_' + s.kind))}</b>
        <span class="fx-step-hint">${escHtml(t('fx_step_' + s.kind + '_hint'))}</span>
        ${s.kind === 'tween' ? `<select class="form-select" onchange="fxSetStep(${i}, 'warper', this.value)" aria-label="${escHtml(t('fx_warper'))}">${EFFECT_WARPERS.map(w => `<option value="${w}"${w === s.warper ? ' selected' : ''}>${escHtml(t('fx_warper_' + w))}</option>`).join('')}</select>` : ''}
        ${s.kind !== 'set' ? `<label class="fx-time">${escHtml(t('fx_seconds'))} <input type="number" min="0" step="0.05" value="${s.time}" onchange="fxSetStep(${i}, 'time', +this.value)"></label>` : ''}
        <span class="fx-step-acts" role="group" aria-label="${escHtml(t('fx_step_actions'))}">
          <button class="fx-act" onclick="fxMoveStep(${i}, -1)" ${i > first ? '' : 'disabled'} title="${escHtml(t('fx_up'))}" aria-label="${escHtml(t('fx_up'))}">${icon('arrow-up', 14)}</button>
          <button class="fx-act" onclick="fxMoveStep(${i}, 1)" ${i < effect.steps.length - 1 ? '' : 'disabled'} title="${escHtml(t('fx_down'))}" aria-label="${escHtml(t('fx_down'))}">${icon('arrow-down', 14)}</button>
          <button class="fx-act danger" onclick="fxRemoveStep(${i})" title="${escHtml(t('fx_delete_step'))}" aria-label="${escHtml(t('fx_delete_step'))}">${icon('trash', 14)}</button>
        </span>
      </div>
      ${s.kind !== 'pause' ? `${Object.entries(s.props).map(([k, v]) => propRow(i, k, v)).join('')}${addProp(i, s.props)}` : ''}
    </div>`).join('');
  const rep = effect.repeat;
  return `
    <div class="fx-steps">${appear}${steps}${effect.steps.length > first ? '' : `<p class="pe-hint">${escHtml(t('fx_no_steps'))}</p>`}</div>
    <div class="fx-add-step">
      <button class="btn btn-secondary btn-sm" onclick="fxAddStep('set')">${icon('plus', 12)}${escHtml(t('fx_step_set'))}</button>
      <button class="btn btn-secondary btn-sm" onclick="fxAddStep('tween')">${icon('plus', 12)}${escHtml(t('fx_step_tween'))}</button>
      <button class="btn btn-secondary btn-sm" onclick="fxAddStep('pause')">${icon('plus', 12)}${escHtml(t('fx_step_pause'))}</button>
    </div>
    <div class="fx-repeat"><label>${escHtml(t('fx_repeat'))}
      <select class="form-select" onchange="fxSetRepeat(this.value)" ${effectLength(effect) > 0 ? '' : `disabled title="${escHtml(t('fx_repeat_needs_time'))}"`}>
        <option value="0"${rep === 0 ? ' selected' : ''}>${escHtml(t('fx_repeat_no'))}</option>
        <option value="-1"${rep === -1 ? ' selected' : ''}>${escHtml(t('fx_repeat_forever'))}</option>
        ${[2, 3, 4, 5, 10].map(n => `<option value="${n}"${rep === n ? ' selected' : ''}>${escHtml(t('fx_repeat_times', n))}</option>`).join('')}
      </select></label>${effectLength(effect) > 0 ? "" : `<span class="fx-step-hint fx-repeat-hint">${escHtml(t("fx_repeat_needs_time"))}</span>`}</div>
    <details class="fx-code-box"><summary>${escHtml(t('fx_see_code'))}</summary><pre class="fx-code">${escHtml(effectCode(effect))}</pre></details>`;
}

// The preview: the sprite at the bottom center (or the background), playing the effect
let fxLastPlay = null;         // what the preview plays when no template is being tried
function fxPlay(effect, sprite, W, H) {
  const stage = document.getElementById('fx-stage');
  const box = document.getElementById('fx-box');
  if (!stage || !box) return;
  const scale = () => stage.getBoundingClientRect().width / W;
  const place = document.getElementById('fx-place');
  const timeEl = document.getElementById('fx-time');
  const start = async () => {
    if (place && sprite) {
      // Like Ren'Py: at its own size, at the bottom center unless the effect places it
      const size = await peSize(sprite.path);
      place.style.width = size.w / W * 100 + '%';
      place.style.height = size.h / H * 100 + '%';
    }
    fxStop = playEffects([{
      el: box, effects: [effect], scale: scale(),
      onPlace: place ? (p) => {
        const pos = { xpos: 0.5, xanchor: 0.5, ypos: 1, yanchor: 1, ...p };
        place.style.left = pos.xpos * 100 + '%';
        place.style.top = pos.ypos * 100 + '%';
        place.style.transform = `translate(-${pos.xanchor * 100}%, -${pos.yanchor * 100}%)`;
      } : null
    }], { onTime: (t) => { if (timeEl) timeEl.textContent = t.toFixed(2) + ' s'; } });
  };
  start();
}

// ── Editing (all of it a draft) ──

function fxEdit(fn) {
  const e = fxClone(fxEffect(fxSelected));
  fn(e);
  const saved = (fxFile().find(x => x.name === fxSelected) || {}).effect;
  if (saved && effectCode(saved) === effectCode(e)) delete fxDraft[fxSelected];
  else fxDraft[fxSelected] = e;
}

function fxSelect(name) { fxSelected = name; renderEffectEditor(); }

function fxSetStep(i, key, value) { fxEdit(e => { e.steps[i][key] = key === 'time' ? Math.max(0, value || 0) : value; }); renderEffectEditor(); }

// While a slider (or color) moves: the draft, the number next to it and the preview follow
// it, and nothing is redrawn (that would take the slider from under the mouse)
function fxSlide(i, k, value, input) {
  fxEdit(e => { e.steps[i].props[k] = value; });
  const number = input && input.parentElement.querySelector('input[type="number"]');
  if (number) number.value = value;
  if (fxLastPlay) {
    if (fxStop) { fxStop(); fxStop = null; }
    fxLastPlay.effect = fxEffect(fxSelected);
    fxPlay(fxLastPlay.effect, fxLastPlay.sprite, fxLastPlay.W, fxLastPlay.H);
  }
}

// A value set (slider let go, number typed): the page redraws with it
let fxSlideTimer = null;
function fxSetProp(i, k, value, sliding) {
  fxEdit(e => { e.steps[i].props[k] = value; });
  // The control in use keeps the focus after the redraw (arrow keys on a slider go on working)
  const focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fx : '';
  clearTimeout(fxSlideTimer);
  fxSlideTimer = setTimeout(() => renderEffectEditor().then(() => {
    if (focused) document.querySelector(`[data-fx="${focused}"]`)?.focus();
  }), sliding ? 250 : 0);
}
const hasAppearStep = (e) => e.steps[0] && e.steps[0].kind === 'set';
// i = -1: the empty "When it appears" card, which becomes the first step
function fxAddProp(i, k) {
  fxEdit(e => {
    if (i < 0) { e.steps.unshift({ kind: 'set', props: {} }); i = 0; }
    const p = EFFECT_PROPS[k];
    e.steps[i].props[k] = p.def === null ? (k === 'xalign' ? 0.5 : 1.0) : (p.color ? '#ff9a9a' : p.def);
  });
  renderEffectEditor();
}
function fxRemoveProp(i, k) { fxEdit(e => { delete e.steps[i].props[k]; }); renderEffectEditor(); }
function fxAddStep(kind) {
  fxEdit(e => {
    // A sudden change goes after "When it appears", never in its place
    if (kind === 'set' && !hasAppearStep(e)) e.steps.unshift({ kind: 'set', props: {} });
    e.steps.push(kind === 'pause' ? { kind, time: 0.5 } : kind === 'tween' ? { kind, warper: 'ease', time: 0.5, props: { alpha: 1 } } : { kind, props: { blur: 4 } });
  });
  renderEffectEditor();
}
// ── Dragging steps (by their grip), as with the blocks ──
let fxDragFrom = null;
function fxDragStart(e, i) {
  fxDragFrom = i;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', String(i));
  requestAnimationFrame(() => e.target.classList.add('dragging'));
}
function fxDragEnd(e) {
  e.currentTarget.draggable = false;
  e.currentTarget.classList.remove('dragging');
  document.querySelectorAll('.fx-step.drag-over, .fx-step.drag-over-after').forEach(el => el.classList.remove('drag-over', 'drag-over-after'));
  fxDragFrom = null;
}
// Where a drop lands: before or after the card, by the half of it under the mouse.
// "When it appears" only takes drops after it
function fxDropAfter(e, fixed) {
  if (fixed) return true;
  const r = e.currentTarget.getBoundingClientRect();
  return e.clientY > r.top + r.height / 2;
}
function fxDragOver(e, i, fixed) {
  if (fxDragFrom === null) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const after = fxDropAfter(e, fixed);
  e.currentTarget.classList.toggle('drag-over', !after);
  e.currentTarget.classList.toggle('drag-over-after', after);
}
function fxDragLeave(e) { e.currentTarget.classList.remove('drag-over', 'drag-over-after'); }
function fxDrop(e, i, fixed) {
  e.preventDefault();
  if (fxDragFrom === null) return;
  const from = fxDragFrom;
  // The place among the steps; i = -1 is the empty "When it appears" card (the very start)
  let to = (fixed ? i : (fxDropAfter(e, fixed) ? i : i - 1)) + 1;
  if (to > from) to--;
  fxDragFrom = null;
  if (to === from) { renderEffectEditor(); return; }
  fxEdit(ef => {
    const [s] = ef.steps.splice(from, 1);
    ef.steps.splice(Math.max(hasAppearStep(ef) ? 1 : 0, to), 0, s);
  });
  renderEffectEditor();
}

function fxRemoveStep(i) { fxEdit(e => e.steps.splice(i, 1)); renderEffectEditor(); }
function fxMoveStep(i, d) { fxEdit(e => { const [s] = e.steps.splice(i, 1); e.steps.splice(i + d, 0, s); }); renderEffectEditor(); }
function fxSetRepeat(v) { fxEdit(e => { e.repeat = +v; }); renderEffectEditor(); }

function fxRevert() { delete fxDraft[fxSelected]; renderEffectEditor(); }

async function fxWrite(text) {
  transformsAnim = text;
  await window.declApi.writeFile('animations.rpy', text);
  notifyMainReload();
  if (typeof loadAnimations === 'function') loadAnimations(); else renderEffectEditor();
}

// "Save": every edited effect goes to animations.rpy at once
async function fxSave() {
  const names = Object.keys(fxDraft);
  if (!names.length) return;
  let text = transformsAnim;
  for (const name of names) text = setEffectInFile(text, fxDraft[name]);
  for (const name of names) delete fxDraft[name];
  await fxWrite(text);
  notify(names.length > 1 ? t('fx_saved_n', names.length) : t('fx_saved'), 'ok');
}

const fxNameProblem = (v) => {
  const taken = fxFile().map(e => e.name).concat(typeof parsePositionDefines === 'function' ? parsePositionDefines(transformsPos).map(p => p.name) : []);
  const k = positionNameProblem(v, taken);
  return k ? t(k) : '';
};

// The menu of "New effect": empty or a template
let fxTemplatesOpen = false;
function fxToggleTemplates(open = !fxTemplatesOpen) {
  fxTemplatesOpen = open;
  renderEffectEditor().then(() => { if (open) document.querySelector('.fx-tpl')?.focus(); });
}

// Hovering a template plays it in the preview (null: back to the effect being edited)
function fxPreviewTemplate(id) {
  if (!fxLastPlay) return;
  if (fxStop) { fxStop(); fxStop = null; }
  const effect = id === null ? fxLastPlay.effect : id ? EFFECT_TEMPLATES[id] : { steps: [], repeat: 0 };
  fxPlay(effect || { steps: [], repeat: 0 }, fxLastPlay.sprite, fxLastPlay.W, fxLastPlay.H);
}

// Clicking outside the menu closes it
document.addEventListener('mousedown', (e) => {
  if (fxTemplatesOpen && !e.target.closest('.fx-new')) { fxTemplatesOpen = false; renderEffectEditor(); }
});
document.addEventListener('keydown', (e) => {
  if (fxTemplatesOpen && e.key === 'Escape' && e.target.closest('.fx-new')) { e.preventDefault(); fxToggleTemplates(false); document.getElementById('fx-new-btn')?.focus(); }
});

// A new effect (empty, from a template, or a copy of one), saved right away so it can be used
async function fxNew(from, tpl = '') {
  fxTemplatesOpen = false;
  const base = from ? fxClone(fxEffect(from)) : tpl ? fxClone(EFFECT_TEMPLATES[tpl]) : { steps: [], repeat: 0 };
  const name = await showPrompt(t('fx_new_name'), { title: t('fx_new'), value: from ? `${from}_2` : tpl || '', placeholder: 'temblor', validate: fxNameProblem });
  if (!name) { renderEffectEditor(); return; }
  await fxWrite(setEffectInFile(transformsAnim, { ...base, name }));
  fxSelected = name;
  renderEffectEditor();
  notify(t('fx_created', name), 'ok');
}
const fxDuplicate = (name) => fxNew(name);

// Deleting an effect the scripts use would make Ren'Py stop there: say where
async function fxDelete(name) {
  const files = [];
  for (const f of await window.declApi.listRpyFiles()) {
    if (f === 'animations.rpy') continue;
    files.push({ name: f, text: await window.declApi.readFile(f) || '' });
  }
  const uses = findPositionUses(files, name);
  const ok = uses.length
    ? await showConfirm(t('fx_delete_used', name, uses.length), { danger: true, detail: uses.slice(0, 12).map(u => `${u.file}:${u.line}  ${u.code}`).join('\n') + (uses.length > 12 ? '\n…' : '') })
    : await showConfirm(t('fx_delete_confirm', name), { danger: true });
  if (!ok) return;
  delete fxDraft[name];
  await fxWrite(removeEffectFromFile(transformsAnim, name));
  notify(t('fx_deleted', name), 'ok');
}

// A grip pressed without dragging leaves its card as it was (so sliders inside don't drag it)
document.addEventListener('mouseup', () => {
  if (fxDragFrom === null) document.querySelectorAll('.fx-step[draggable="true"]').forEach(el => { el.draggable = false; });
});
