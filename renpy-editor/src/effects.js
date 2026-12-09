// ═══════════════════════════════════════════════════════════
// NovelBlocks — Effects for sprites and backgrounds (shared by the
// main window and the Declarations window). An effect is an ATL
// transform of animations.rpy, made of steps:
//   set   — properties change at once      (blur 8)
//   tween — properties change over time    (ease 0.5 alpha 1.0)
//   pause — nothing changes for a while    (pause 1.0)
// and it can repeat (a number of times, or forever).
// This file turns ATL into steps and back, and works out what the
// effect looks like at any moment, for the previews (as CSS).
// ═══════════════════════════════════════════════════════════

// The properties the editor knows: range for the sliders and value when not set
const EFFECT_PROPS = {
  alpha:      { group: 'look', min: 0, max: 1, step: 0.05, def: 1 },
  blur:       { group: 'look', min: 0, max: 60, step: 1, def: 0 },
  zoom:       { group: 'size', min: 0, max: 3, step: 0.05, def: 1 },
  xzoom:      { group: 'size', min: -3, max: 3, step: 0.05, def: 1 },
  yzoom:      { group: 'size', min: -3, max: 3, step: 0.05, def: 1 },
  rotate:     { group: 'size', min: -360, max: 360, step: 1, def: 0 },
  xoffset:    { group: 'move', min: -600, max: 600, step: 1, def: 0, int: true },
  yoffset:    { group: 'move', min: -600, max: 600, step: 1, def: 0, int: true },
  xalign:     { group: 'place', min: 0, max: 1, step: 0.01, def: null },
  yalign:     { group: 'place', min: 0, max: 1, step: 0.01, def: null },
  xpos:       { group: 'place', min: -0.5, max: 1.5, step: 0.01, def: null },
  ypos:       { group: 'place', min: -0.5, max: 2, step: 0.01, def: null },
  saturation: { group: 'color', matrix: 'SaturationMatrix', min: 0, max: 2, step: 0.05, def: 1 },
  brightness: { group: 'color', matrix: 'BrightnessMatrix', min: -1, max: 1, step: 0.05, def: 0 },
  contrast:   { group: 'color', matrix: 'ContrastMatrix', min: 0, max: 3, step: 0.05, def: 1 },
  hue:        { group: 'color', matrix: 'HueMatrix', min: -180, max: 180, step: 1, def: 0 },
  tint:       { group: 'color', matrix: 'TintMatrix', color: true, def: '#ffffff' },
};
const EFFECT_WARPERS = ['linear', 'ease', 'easein', 'easeout'];
const MATRIX_ORDER = ['tint', 'saturation', 'brightness', 'contrast', 'hue'];
const MATRIX_BY_NAME = Object.fromEntries(MATRIX_ORDER.map(k => [EFFECT_PROPS[k].matrix, k]));

// Ready-made effects to start from (names of the i18n keys: effect_tpl_<id>)
const EFFECT_TEMPLATES = {
  shake: { steps: [-12, 12, -9, 9, -5, 5, 0].map(v => ({ kind: 'tween', warper: 'linear', time: 0.05, props: { xoffset: v } })), repeat: 0 },
  tremble: { steps: [{ kind: 'tween', warper: 'linear', time: 0.04, props: { xoffset: -3, yoffset: 2 } }, { kind: 'tween', warper: 'linear', time: 0.04, props: { xoffset: 3, yoffset: -2 } }], repeat: -1 },
  blur_soft: { steps: [{ kind: 'set', props: { blur: 8 } }], repeat: 0 },
  fade_in: { steps: [{ kind: 'set', props: { alpha: 0 } }, { kind: 'tween', warper: 'ease', time: 0.6, props: { alpha: 1 } }], repeat: 0 },
  fade_out: { steps: [{ kind: 'tween', warper: 'ease', time: 0.6, props: { alpha: 0 } }], repeat: 0 },
  heartbeat: { steps: [{ kind: 'tween', warper: 'ease', time: 0.35, props: { zoom: 1.04 } }, { kind: 'tween', warper: 'ease', time: 0.35, props: { zoom: 1.0 } }, { kind: 'pause', time: 0.3 }], repeat: -1 },
  float: { steps: [{ kind: 'tween', warper: 'ease', time: 1.2, props: { yoffset: -14 } }, { kind: 'tween', warper: 'ease', time: 1.2, props: { yoffset: 0 } }], repeat: -1 },
  hop: { steps: [{ kind: 'tween', warper: 'easeout', time: 0.15, props: { yoffset: -40 } }, { kind: 'tween', warper: 'easein', time: 0.15, props: { yoffset: 0 } }], repeat: 0 },
  zoom_in: { steps: [{ kind: 'tween', warper: 'ease', time: 1.0, props: { zoom: 1.15 } }], repeat: 0 },
  grayscale: { steps: [{ kind: 'set', props: { saturation: 0 } }], repeat: 0 },
  sepia: { steps: [{ kind: 'set', props: { saturation: 0.2, tint: '#e6cfa4' } }], repeat: 0 },
  night: { steps: [{ kind: 'set', props: { brightness: -0.25, tint: '#9fb4ff' } }], repeat: 0 },
  flash: { steps: [{ kind: 'set', props: { brightness: 0.8 } }, { kind: 'tween', warper: 'ease', time: 0.4, props: { brightness: 0 } }], repeat: 0 },
  spin: { steps: [{ kind: 'set', props: { rotate: 0 } }, { kind: 'tween', warper: 'linear', time: 2.0, props: { rotate: 360 } }], repeat: -1 },
  dream: { steps: [{ kind: 'set', props: { blur: 3, alpha: 0.85, saturation: 0.7 } }, { kind: 'tween', warper: 'ease', time: 1.5, props: { yoffset: -10 } }, { kind: 'tween', warper: 'ease', time: 1.5, props: { yoffset: 0 } }], repeat: -1 },
};

// ── Numbers and colors as ATL writes them ──

function effectNumber(prop, v) {
  const p = EFFECT_PROPS[prop];
  if (p && p.int) return String(Math.round(v));
  const r = Math.round(v * 1000) / 1000;
  // A decimal point always: for Ren'Py xpos 1 would be one pixel
  return Number.isInteger(r) ? r.toFixed(1) : String(r);
}
const effectTime = (t) => { const r = Math.round(t * 1000) / 1000; return Number.isInteger(r) ? r.toFixed(1) : String(r); };

// "matrixcolor TintMatrix("#ff0") * SaturationMatrix(0.5)" for the color properties in use
function matrixExpr(state, used) {
  return MATRIX_ORDER.filter(k => used.includes(k)).map(k => {
    const v = state[k] !== undefined ? state[k] : EFFECT_PROPS[k].def;
    return `${EFFECT_PROPS[k].matrix}(${EFFECT_PROPS[k].color ? JSON.stringify(v) : effectNumber(k, v)})`;
  }).join(' * ');
}

// ── Steps → ATL ──

function effectCode(effect) {
  const steps = effect.steps || [];
  // Every color property used anywhere goes in every matrixcolor of the effect: Ren'Py
  // only animates between matrices of the same shape
  const used = MATRIX_ORDER.filter(k => steps.some(s => s.props && k in s.props));
  const state = {};
  const lines = [];
  const props = (p) => {
    for (const [k, v] of Object.entries(p || {})) state[k] = v;
    const plain = Object.entries(p || {}).filter(([k]) => !EFFECT_PROPS[k] || !EFFECT_PROPS[k].matrix).map(([k, v]) => `${k} ${effectNumber(k, v)}`);
    if (used.length && Object.keys(p || {}).some(k => EFFECT_PROPS[k] && EFFECT_PROPS[k].matrix)) plain.push(`matrixcolor ${matrixExpr(state, used)}`);
    return plain.join(' ');
  };
  // The matrix starts as the defaults, so the first change can animate from them
  if (used.length && !(steps[0] && steps[0].kind === 'set' && used.every(k => k in steps[0].props))) lines.push(`matrixcolor ${matrixExpr({}, used)}`);
  for (const s of steps) {
    if (s.kind === 'pause') lines.push(`pause ${effectTime(s.time)}`);
    else if (s.kind === 'tween') { const p = props(s.props); lines.push(p ? `${s.warper} ${effectTime(s.time)} ${p}` : `pause ${effectTime(s.time)}`); }
    else { const p = props(s.props); if (p) lines.push(p); }
  }
  // Repeating steps that take no time would never end (Ren'Py would freeze): no repeat then
  if (effectLength(effect) <= 0) { /* nothing to repeat */ }
  else if (effect.repeat === -1) lines.push('repeat');
  else if (effect.repeat > 0) lines.push(`repeat ${effect.repeat}`);
  if (!lines.length) lines.push('pass');
  return `transform ${effect.name}:\n` + lines.map(l => '    ' + l).join('\n');
}

// ── ATL → steps (only what the editor can show; anything else: null) ──

function parseEffectProps(text) {
  const props = {};
  const re = /\s*(\w+)\s+((?:[A-Za-z]+Matrix\([^)]*\)(?:\s*\*\s*[A-Za-z]+Matrix\([^)]*\))*)|"[^"]*"|-?\d+(?:\.\d+)?|-?\.\d+)/y;
  let at = 0;
  const src = text.trim();
  while (at < src.length) {
    re.lastIndex = at;
    const m = re.exec(src);
    if (!m) return null;
    at = re.lastIndex;
    const [, key, value] = m;
    if (key === 'matrixcolor') {
      for (const part of value.split('*')) {
        const mm = /^\s*([A-Za-z]+Matrix)\(([^)]*)\)\s*$/.exec(part);
        if (!mm || !MATRIX_BY_NAME[mm[1]]) return null;
        const k = MATRIX_BY_NAME[mm[1]];
        props[k] = EFFECT_PROPS[k].color ? mm[2].trim().replace(/^["']|["']$/g, '') : parseFloat(mm[2]);
        if (!EFFECT_PROPS[k].color && isNaN(props[k])) return null;
      }
    } else if (EFFECT_PROPS[key] && !EFFECT_PROPS[key].matrix && !/^"/.test(value) && !/Matrix/.test(value)) {
      // Whole numbers of xpos/ypos are pixels: the code keeps those
      if ((key === 'xpos' || key === 'ypos') && !value.includes('.') && +value !== 0) return null;
      props[key] = parseFloat(value);
    } else return null;
  }
  return props;
}

// The body lines of an ATL transform → { steps, repeat }, or null if it uses things the editor doesn't
function parseEffectBody(bodyLines) {
  const steps = [];
  let repeat = 0;
  for (const raw of bodyLines) {
    const line = raw.replace(/\s+#.*$/, '').replace(/^\s*#.*$/, '').trim();
    if (!line || line === 'pass') continue;
    if (repeat) return null;   // repeat must be last
    let m;
    if ((m = /^repeat(?:\s+(\d+))?$/.exec(line))) { repeat = m[1] ? +m[1] : -1; continue; }
    if ((m = /^pause\s+(\d*\.?\d+)$/.exec(line))) { steps.push({ kind: 'pause', time: parseFloat(m[1]) }); continue; }
    if ((m = new RegExp(`^(${EFFECT_WARPERS.join('|')})\\s+(\\d*\\.?\\d+)\\s+(.+)$`).exec(line))) {
      const props = parseEffectProps(m[3]);
      if (!props) return null;
      steps.push({ kind: 'tween', warper: m[1], time: parseFloat(m[2]), props });
      continue;
    }
    const props = parseEffectProps(line);
    if (!props) return null;
    steps.push({ kind: 'set', props });
  }
  // The matrix baseline the editor writes itself (defaults) isn't a step of the user's
  if (steps[0] && steps[0].kind === 'set' && Object.keys(steps[0].props).every(k => EFFECT_PROPS[k].matrix && steps[0].props[k] === EFFECT_PROPS[k].def)) steps.shift();
  return { steps, repeat };
}

// The transforms of a file: [{ name, start, end, code, effect (steps, or null: code only) }]
// start/end: lines of the block (with the comments right above it)
function parseEffectsFile(text) {
  const lines = String(text || '').split(/\r?\n/);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^transform\s+(\w+)\s*(\([^)]*\))?\s*:\s*(#.*)?$/.exec(lines[i]);
    if (!m) continue;
    let end = i + 1;
    while (end < lines.length && (/^\s+\S/.test(lines[end]) || !lines[end].trim())) end++;
    while (end > i + 1 && !lines[end - 1].trim()) end--;
    const body = lines.slice(i + 1, end);
    const parsed = m[2] ? null : parseEffectBody(body);
    out.push({ name: m[1], start: i, end, code: lines.slice(i, end).join('\n'), effect: parsed ? { name: m[1], ...parsed } : null });
  }
  return out;
}

// The file with an effect written (its block replaced, or added at the end)
function setEffectInFile(text, effect) {
  const eol = String(text).includes('\r\n') ? '\r\n' : '\n';
  const lines = String(text || '').split(/\r?\n/);
  const found = parseEffectsFile(text).find(e => e.name === effect.name);
  const code = effectCode(effect).split('\n');
  if (found) lines.splice(found.start, found.end - found.start, ...code);
  else {
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    lines.push('', ...code, '');
  }
  return lines.join(eol);
}

function removeEffectFromFile(text, name) {
  const eol = String(text).includes('\r\n') ? '\r\n' : '\n';
  const lines = String(text || '').split(/\r?\n/);
  const found = parseEffectsFile(text).find(e => e.name === name);
  if (!found) return text;
  let start = found.start;
  // Its comment lines go with it
  while (start > 0 && /^\s*#/.test(lines[start - 1])) start--;
  lines.splice(start, found.end - start);
  return lines.join(eol).replace(/(\r?\n){3,}/g, eol + eol);
}

// ── What it looks like at a moment (previews) ──

const WARP = {
  linear: (t) => t,
  ease: (t) => 0.5 - Math.cos(Math.PI * t) / 2,
  easein: (t) => 1 - Math.cos(Math.PI * t / 2),
  easeout: (t) => Math.sin(Math.PI * t / 2),
};

function mixValue(k, a, b, f) {
  if (EFFECT_PROPS[k] && EFFECT_PROPS[k].color) {
    const ca = hexRgb(a), cb = hexRgb(b);
    return '#' + ca.map((v, i) => Math.round(v + (cb[i] - v) * f).toString(16).padStart(2, '0')).join('');
  }
  return a + (b - a) * f;
}
function hexRgb(h) {
  const s = String(h || '#ffffff').replace('#', '');
  const f = s.length === 3 ? s.split('').map(c => c + c).join('') : s.padEnd(6, 'f');
  return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16) || 0);
}

// Length of one round of the effect, in seconds
const effectLength = (effect) => (effect.steps || []).reduce((s, st) => s + (st.kind === 'set' ? 0 : st.time || 0), 0);

// One round of the steps on a state, up to `upTo` seconds into it
function runEffectRound(effect, state, upTo) {
  for (const s of effect.steps || []) {
    if (s.kind === 'set') { Object.assign(state, s.props); continue; }
    const dur = s.time || 0;
    if (upTo < dur) {
      if (s.kind === 'tween') {
        const f = (WARP[s.warper] || WARP.linear)(dur ? upTo / dur : 1);
        for (const [k, v] of Object.entries(s.props || {})) {
          const from = state[k] !== undefined ? state[k] : (EFFECT_PROPS[k] ? EFFECT_PROPS[k].def : null);
          state[k] = from === null || from === undefined ? v : mixValue(k, from, v, f);
        }
      }
      return;
    }
    upTo -= dur;
    if (s.kind === 'tween') Object.assign(state, s.props);
  }
}

// The properties at time t (seconds since it started). "repeat 3" runs the steps three
// times in all; each round starts from where the last one ended, as in Ren'Py
function effectStateAt(effect, t) {
  const state = {};
  const len = effectLength(effect);
  const rounds = effect.repeat === -1 ? Infinity : Math.max(1, effect.repeat || 1);
  if (len <= 0) { runEffectRound(effect, state, Infinity); return state; }
  let k = Math.floor(t / len), within = t - k * len;
  if (k >= rounds) { k = rounds - 1; within = Infinity; }
  // From the third round on, every round starts from the same state as the second
  for (let i = 0; i < Math.min(k, 2); i++) runEffectRound(effect, state, Infinity);
  runEffectRound(effect, state, within);
  return state;
}

// The CSS for a state: transform/filter/opacity of the picture (scale: preview px per game px),
// the color tint (an overlay), and place overrides (xalign…) for the sprite's box
function effectCss(state, scale = 1) {
  const g = (k) => state[k] !== undefined ? state[k] : EFFECT_PROPS[k].def;
  const z = g('zoom');
  const transform = `translate(${g('xoffset') * scale}px, ${g('yoffset') * scale}px) rotate(${g('rotate')}deg) scale(${z * g('xzoom')}, ${z * g('yzoom')})`;
  const filter = [
    g('blur') ? `blur(${g('blur') * scale}px)` : '',
    g('saturation') !== 1 ? `saturate(${g('saturation')})` : '',
    g('brightness') ? `brightness(${Math.max(0, 1 + g('brightness'))})` : '',
    g('contrast') !== 1 ? `contrast(${g('contrast')})` : '',
    g('hue') ? `hue-rotate(${g('hue')}deg)` : '',
  ].filter(Boolean).join(' ');
  const place = {};
  if (state.xalign !== undefined) { place.xpos = state.xalign; place.xanchor = state.xalign; }
  if (state.yalign !== undefined) { place.ypos = state.yalign; place.yanchor = state.yalign; }
  if (state.xpos !== undefined) place.xpos = state.xpos;
  if (state.ypos !== undefined) place.ypos = state.ypos;
  return { transform, filter: filter || 'none', opacity: g('alpha'), tint: g('tint') !== '#ffffff' ? g('tint') : '', place };
}

// Applies the effects' state at time t to an element (and its tint overlay, .fx-tint)
function applyEffectsAt(target, t) {
  const state = {};
  for (const e of target.effects) Object.assign(state, effectStateAt(e, t));
  const css = effectCss(state, target.scale || 1);
  target.el.style.transform = css.transform;
  target.el.style.filter = css.filter;
  target.el.style.opacity = css.opacity;
  const tint = target.el.querySelector(':scope > .fx-tint');
  if (tint) { tint.style.background = css.tint || 'transparent'; tint.style.display = css.tint ? '' : 'none'; }
  if (target.onPlace) target.onPlace(css.place);
}

// How long an element's effects last (0 when one repeats forever)
const targetLength = (tg) => tg.effects.some(e => e.repeat === -1) ? 0
  : Math.max(0, ...tg.effects.map(e => effectLength(e) * Math.max(1, e.repeat || 1)));
const targetEndless = (tg) => tg.effects.some(e => e.repeat === -1);

// Plays effects on elements: each { el, effects: [effect…], scale, onPlace(place), mode }.
// Effects of one element apply one after the other (as "at a, b" does).
// mode: none — effects that end start again after a moment, so they can be seen again (the
//   effects editor); 'once' — they play once and stay as they end (a sprite that appears);
//   'end' — they are shown as they end (a sprite already on screen). As in the game, an
//   effect that repeats forever keeps playing in every mode. Returns a stop function.
function playEffects(targets, { loopPause = 1.2, onTime } = {}) {
  let raf = 0;
  const t0 = performance.now();
  const looping = targets.filter(tg => !tg.mode);
  const total = Math.max(0, ...looping.flatMap(tg => tg.effects.map(e => e.repeat === -1 ? 0 : effectLength(e) * Math.max(1, e.repeat || 1))));
  const finite = looping.every(tg => tg.effects.every(e => e.repeat !== -1));
  // Without looping or endless effects, the animation stops once every effect has ended
  const lastsUntil = targets.some(tg => !tg.mode || targetEndless(tg)) ? Infinity
    : Math.max(0, ...targets.filter(tg => tg.mode === 'once').map(targetLength));
  const frame = (now) => {
    const real = (now - t0) / 1000;
    let t = real;
    if (finite && total > 0) t = t % (total + loopPause);
    for (const tg of targets) {
      if (!tg.mode || targetEndless(tg)) applyEffectsAt(tg, tg.mode ? real : t);
      else applyEffectsAt(tg, tg.mode === 'end' ? targetLength(tg) + 1 : Math.min(real, targetLength(tg) + 1));
    }
    if (onTime) onTime(t);
    raf = real > lastsUntil + 0.05 ? 0 : requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => { if (raf) cancelAnimationFrame(raf); };
}
