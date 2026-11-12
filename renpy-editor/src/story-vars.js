// ═══════════════════════════════════════════════════════════
// NovelBlocks — The story's variables, read from the scripts.
// Shared by the main window (checkpoints, story map) and the
// declarations window (Variables tab).
// ═══════════════════════════════════════════════════════════

// Ren'Py's own variables and those of the GUI aren't the story's
const STORY_VAR_SKIP = /^(_|quick_menu$|config\.|gui\.|renpy\.|preferences\.|build\.|store\._|style\.)/;
const LITERAL = String.raw`(-?\d+(?:\.\d+)?|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|True|False|None)`;

// "default" anywhere (also indented, inside a label) except inside screens, whose
// defaults are the screen's own; and what "$ name = …" changes without declaring
// it. Also every literal value the story gives them or compares them with.
// → Map name → { initial, note, declared, values: Set, file, line, indent }
function collectStoryVariables(text, vars = new Map(), file = '') {
  const get = (name) => {
    if (!vars.has(name)) vars.set(name, { initial: '', note: '', declared: false, values: new Set() });
    return vars.get(name);
  };
  // Comparisons are kept until every file is read, since the declaration may come later
  vars.compared = vars.compared || [];
  let inScreen = false;
  (text || '').split(/\r?\n/).forEach((line, i) => {
    if (!line.trim() || line.trim().startsWith('#')) return;
    // A line at the left edge opens a new top-level block
    if (!/^\s/.test(line)) inScreen = /^screen\s/.test(line);
    if (inScreen) return;
    const d = /^(\s*)default\s+([A-Za-z_][\w.]*)\s*=\s*(.+?)\s*(?:#\s*(.*))?$/.exec(line);
    if (d) {
      if (STORY_VAR_SKIP.test(d[2])) return;
      Object.assign(get(d[2]), { initial: d[3], note: (d[4] || '').trim(), declared: true, file, line: i, indent: d[1] });
      return;
    }
    const a = /^\s*\$\s*([A-Za-z_][\w.]*)\s*(?:[-+*/]?=)(?!=)\s*(.+?)\s*$/.exec(line);
    if (a && !STORY_VAR_SKIP.test(a[1])) {
      const v = get(a[1]);
      const lit = new RegExp('^' + LITERAL + '$').exec(a[2]);
      if (lit && /^\s*\$\s*[\w.]+\s*=/.test(line)) v.values.add(lit[1]);
    }
    // var == literal, var != literal (in ifs and menus)
    for (const m of line.matchAll(new RegExp(String.raw`\b([A-Za-z_][\w.]*)\s*(?:==|!=)\s*` + LITERAL, 'g'))) vars.compared.push([m[1], m[2]]);
  });
  for (const [name, value] of vars.compared) if (vars.has(name)) vars.get(name).values.add(value);
  return vars;
}

// number, bool, text or other, from the initial value and the values the story uses
function storyVarType(v) {
  const all = [v.initial, ...(v.values || [])].filter(x => x && x !== 'None');
  if (!all.length) return 'other';
  if (all.every(x => /^-?\d+(\.\d+)?$/.test(x))) return 'number';
  if (all.every(x => /^(True|False)$/.test(x))) return 'bool';
  if (all.every(x => /^["']/.test(x))) return 'text';
  return 'other';
}

// "Espada" (with its quotes) → Espada
const unquote = (lit) => /^["']/.test(lit) ? JSON.parse('"' + lit.slice(1, -1).replace(/\\'/g, "'").replace(/"/g, '\\"') + '"') : lit;
