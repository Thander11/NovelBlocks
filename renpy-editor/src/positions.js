// ═══════════════════════════════════════════════════════════
// NovelBlocks — Sprite positions (shared by the main window and
// the Declarations window). A position is a line of positions.rpy:
//   define center_left = Position(xalign=0.3, yalign=1.0)
//   define sitting = Position(xalign=0.3, ypos=1.2, yanchor=1.0)
// On each axis, pos is where on the screen (0 = left/top edge,
// 1 = right/bottom edge) and anchor the point of the sprite put
// there; xalign/yalign set both to the same value.
// yalign can't move a sprite as tall as the screen (most of them), so
// a vertical drag keeps the sprite's feet (yanchor=1.0) at ypos.
// ═══════════════════════════════════════════════════════════

const posOf = (xa, ya) => ({ xpos: xa, xanchor: xa, ypos: ya, yanchor: ya });

// Ren'Py's own positions: usable everywhere, not in positions.rpy
const RENPY_POSITIONS = {
  left: posOf(0.0, 1.0), right: posOf(1.0, 1.0), center: posOf(0.5, 1.0),
  truecenter: posOf(0.5, 0.5), top: posOf(0.5, 0.0),
  topleft: posOf(0.0, 0.0), topright: posOf(1.0, 0.0)
};

const POSITION_LINE_RE = /^define[ \t]+(\w+)[ \t]*=[ \t]*Position[ \t]*\(([^)\n]*)\)[ \t]*(#.*)?$/;
const POSITION_KEYS = ['xalign', 'yalign', 'xpos', 'ypos', 'xanchor', 'yanchor'];
const PYTHON_WORDS = new Set(['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del',
  'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass',
  'raise', 'return', 'try', 'while', 'with', 'yield', 'at', 'behind', 'onlayer', 'zorder']);

// A Position(...)'s arguments as { xpos, xanchor, ypos, yanchor } (fractions), and
// whether the editor can change it (only these properties, as plain numbers)
function positionFromArgs(argText) {
  const args = {};
  let other = false;
  for (const part of String(argText || '').split(',')) {
    const kv = /^\s*(\w+)\s*=\s*(-?[\d.]+)\s*$/.exec(part);
    // In Ren'Py a whole number of pos/anchor is pixels (ypos=600), a decimal one a fraction
    if (kv && POSITION_KEYS.includes(kv[1]) && (kv[2].includes('.') || /align$/.test(kv[1]) || +kv[2] === 0)) args[kv[1]] = parseFloat(kv[2]);
    else if (part.trim()) other = true;
  }
  const axis = (a) => {
    const align = args[a + 'align'];
    const pos = a + 'pos' in args ? args[a + 'pos'] : align !== undefined ? align : (a === 'x' ? 0.5 : 1.0);
    const anchor = a + 'anchor' in args ? args[a + 'anchor'] : align !== undefined ? align : (a === 'x' ? 0.5 : 1.0);
    return { pos, anchor };
  };
  const x = axis('x'), y = axis('y');
  return { xpos: x.pos, xanchor: x.anchor, ypos: y.pos, yanchor: y.anchor, editable: !other };
}

// The Position(...) defines of positions.rpy: [{ name, xpos, xanchor, ypos, yanchor, editable }]
function parsePositionDefines(text) {
  const out = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = POSITION_LINE_RE.exec(line.trim());
    if (m) out.push({ name: m[1], ...positionFromArgs(m[2]) });
  }
  return out;
}

const round2 = (v) => Math.round(v * 100) / 100;
const sameValue = (a, b) => Math.abs(a - b) < 1e-6;
// Always with a decimal point: for Ren'Py ypos=1 would be one pixel, ypos=1.0 the bottom edge
const fraction = (v) => { const r = round2(v); return Number.isInteger(r) ? r.toFixed(1) : String(r); };

// The Position(...) code of a position: xalign/yalign when pos and anchor match
function positionArgs(p) {
  const axis = (a) => sameValue(p[a + 'pos'], p[a + 'anchor'])
    ? `${a}align=${fraction(p[a + 'pos'])}`
    : `${a}pos=${fraction(p[a + 'pos'])}, ${a}anchor=${fraction(p[a + 'anchor'])}`;
  return `${axis('x')}, ${axis('y')}`;
}
const positionLine = (name, p) => `define ${name} = Position(${positionArgs(p)})`;

// The text with the position set (its line replaced in place, or a new line after the last position)
function setPositionDefine(text, name, p) {
  const eol = String(text).includes('\r\n') ? '\r\n' : '\n';
  const lines = String(text || '').split(/\r?\n/);
  const at = lines.findIndex(l => { const m = POSITION_LINE_RE.exec(l.trim()); return m && m[1] === name; });
  if (at >= 0) {
    const comment = (POSITION_LINE_RE.exec(lines[at].trim()) || [])[3];
    lines[at] = /^\s*/.exec(lines[at])[0] + positionLine(name, p) + (comment ? ' ' + comment : '');
    return lines.join(eol);
  }
  let last = -1;
  lines.forEach((l, i) => { if (POSITION_LINE_RE.test(l.trim())) last = i; });
  if (last < 0) {
    // No position yet: at the top, after the first comments
    last = 0;
    while (last < lines.length && /^\s*#/.test(lines[last])) last++;
    last--;
  }
  lines.splice(last + 1, 0, positionLine(name, p));
  return lines.join(eol);
}

function removePositionDefine(text, name) {
  const eol = String(text).includes('\r\n') ? '\r\n' : '\n';
  return String(text).split(/\r?\n/).filter(l => { const m = POSITION_LINE_RE.exec(l.trim()); return !(m && m[1] === name); }).join(eol);
}

// Where the scripts use a position: "show eileen happy at center_left" (also in lists: at left, xflip)
function findPositionUses(files, name) {
  const re = new RegExp(`^\\s*(?:show|scene)\\b[^#\\n]*\\bat\\b[^#:\\n]*\\b${name}\\b`);
  const uses = [];
  for (const f of files) {
    String(f.text || '').split(/\r?\n/).forEach((line, i) => { if (re.test(line)) uses.push({ file: f.name, line: i + 1, code: line.trim() }); });
  }
  return uses;
}

// '' when the name can be a new position; otherwise the reason (an i18n key)
function positionNameProblem(name, existing) {
  if (!/^[A-Za-z_]\w*$/.test(name)) return 'pos_name_invalid';
  if (PYTHON_WORDS.has(name)) return 'pos_name_reserved';
  if (RENPY_POSITIONS[name]) return 'pos_name_builtin';
  if (existing.includes(name)) return 'pos_name_taken';
  return '';
}

// Where a sprite of w×h is drawn on a W×H screen at a position (its top-left corner)
function positionTopLeft(p, w, h, W, H) {
  return { left: p.xpos * W - p.xanchor * w, top: p.ypos * H - p.yanchor * h };
}

// The position that puts the sprite's top-left corner at left/top, keeping the way the
// original one is written where it can: xalign/yalign stay so while they can express it;
// otherwise the sprite's feet (yanchor 1) or its middle (xanchor 0.5) go to a pos
function positionFromTopLeft(left, top, w, h, W, H, base) {
  const axis = (start, size, screen, pos, anchor, edgeAnchor) => {
    if (sameValue(pos, anchor) && Math.abs(screen - size) > 0.5) {
      const a = start / (screen - size);
      if (a >= -0.0001 && a <= 1.0001) { const v = round2(Math.max(0, Math.min(1, a))); return { pos: v, anchor: v }; }
    }
    const an = sameValue(pos, anchor) ? edgeAnchor : anchor;
    return { pos: round2((start + an * size) / screen), anchor: an };
  };
  const x = axis(left, w, W, base.xpos, base.xanchor, 0.5);
  const y = axis(top, h, H, base.ypos, base.yanchor, 1.0);
  return { xpos: x.pos, xanchor: x.anchor, ypos: y.pos, yanchor: y.anchor };
}

// How far a drag may take the sprite: across the screen, and from the top down to
// most of it below the bottom edge
function clampTopLeft(left, top, w, h, W, H) {
  return {
    left: Math.max(Math.min(0, W - w) - w * 0.5, Math.min(Math.max(0, W - w) + w * 0.5, left)),
    top: Math.max(Math.min(0, H - h), Math.min(H - h * 0.15, top))
  };
}

const samePosition = (a, b) => ['xpos', 'xanchor', 'ypos', 'yanchor'].every(k => sameValue(a[k], b[k]));
// Short text of a position, for the interface: "x 0.3 · y 1"
const positionSummary = (p) => `x ${round2(p.xpos)}${sameValue(p.xpos, p.xanchor) ? '' : '*'} · y ${round2(p.ypos)}${sameValue(p.ypos, p.yanchor) ? '' : '*'}`;
