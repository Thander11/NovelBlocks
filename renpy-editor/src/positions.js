// ═══════════════════════════════════════════════════════════
// NovelBlocks — Sprite positions (shared by the main window and
// the Declarations window). A position is a line of positions.rpy:
//   define center_left = Position(xalign=0.3, yalign=1.0)
// xalign/yalign go from 0 (left/top edge) to 1 (right/bottom edge):
// the sprite's own point at that fraction sits on the screen's.
// ═══════════════════════════════════════════════════════════

// Ren'Py's own positions: usable everywhere, not in positions.rpy
const RENPY_POSITIONS = {
  left: { x: 0.0, y: 1.0 }, right: { x: 1.0, y: 1.0 }, center: { x: 0.5, y: 1.0 },
  truecenter: { x: 0.5, y: 0.5 }, top: { x: 0.5, y: 0.0 },
  topleft: { x: 0.0, y: 0.0 }, topright: { x: 1.0, y: 0.0 }
};

const POSITION_LINE_RE = /^define[ \t]+(\w+)[ \t]*=[ \t]*Position[ \t]*\(([^)\n]*)\)[ \t]*(#.*)?$/;
const PYTHON_WORDS = new Set(['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del',
  'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass',
  'raise', 'return', 'try', 'while', 'with', 'yield', 'at', 'behind', 'onlayer', 'zorder', 'as', 'with']);

// The Position(...) defines of positions.rpy: [{ name, x, y, editable }]
// editable: only xalign/yalign (anything else, like xpos or xanchor, is left to the code)
function parsePositionDefines(text) {
  const out = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = POSITION_LINE_RE.exec(line.trim());
    if (!m) continue;
    const args = {};
    for (const part of m[2].split(',')) {
      const kv = /^\s*(\w+)\s*=\s*(-?[\d.]+)\s*$/.exec(part);
      if (kv) args[kv[1]] = parseFloat(kv[2]);
      else if (part.trim()) args.__other = true;
    }
    const keys = Object.keys(args);
    out.push({
      name: m[1],
      x: 'xalign' in args ? args.xalign : 0.5,
      y: 'yalign' in args ? args.yalign : 1.0,
      editable: !args.__other && keys.every(k => k === 'xalign' || k === 'yalign')
    });
  }
  return out;
}

const roundAlign = (v) => Math.round(Math.max(0, Math.min(1, v)) * 100) / 100;
const positionLine = (name, x, y) => `define ${name} = Position(xalign=${roundAlign(x)}, yalign=${roundAlign(y)})`;

// The text with the position set (its line replaced in place, or a new line after the last position)
function setPositionDefine(text, name, x, y) {
  const eol = String(text).includes('\r\n') ? '\r\n' : '\n';
  const lines = String(text || '').split(/\r?\n/);
  const at = lines.findIndex(l => { const m = POSITION_LINE_RE.exec(l.trim()); return m && m[1] === name; });
  if (at >= 0) {
    const comment = (POSITION_LINE_RE.exec(lines[at].trim()) || [])[3];
    lines[at] = /^\s*/.exec(lines[at])[0] + positionLine(name, x, y) + (comment ? ' ' + comment : '');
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
  lines.splice(last + 1, 0, positionLine(name, x, y));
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

// Where a sprite of w×h goes on a W×H screen at an alignment, and back
const alignToTopLeft = (x, y, w, h, W, H) => ({ left: x * (W - w), top: y * (H - h) });
function topLeftToAlign(left, top, w, h, W, H, fallback) {
  return {
    x: W - w > 0 ? roundAlign(left / (W - w)) : fallback.x,
    y: H - h > 0 ? roundAlign(top / (H - h)) : fallback.y
  };
}
