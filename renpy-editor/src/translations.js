// ═══════════════════════════════════════════════════════════
// NovelBlocks — Ren'Py translations (game/tl/<language>/*.rpy).
// Ren'Py's "translate" command writes, for each line of dialogue,
//
//   # game/script.rpy:76
//   translate english start_85cb03f3:
//
//       # Ryu Paul expresion_1 "Original"      ← the original, commented
//       Ryu Paul expresion_1 "Original"        ← the copy that is translated
//
// and for menu choices, interface texts and names a "strings" block:
//
//   translate english strings:
//       # game/script.rpy:1726
//       old "Dormir"
//       new "Dormir"
//
// A text that is still the same as the original counts as not translated
// (the game shows the original then). Shared by the Languages window
// and the AI tools (mcp-tools.js).
// ═══════════════════════════════════════════════════════════

(function (exports) {
  // Ren'Py's names for languages (the ones its language detection uses),
  // and the name of the launcher's folder with its own texts translated
  const LANGUAGES = [
    { id: 'english', code: 'en', name: 'English' },
    { id: 'spanish', code: 'es', name: 'Español' },
    { id: 'french', code: 'fr', name: 'Français' },
    { id: 'german', code: 'de', name: 'Deutsch' },
    { id: 'italian', code: 'it', name: 'Italiano' },
    { id: 'portuguese', code: 'pt', name: 'Português' },
    { id: 'russian', code: 'ru', name: 'Русский' },
    { id: 'ukrainian', code: 'uk', name: 'Українська' },
    { id: 'polish', code: 'pl', name: 'Polski' },
    { id: 'turkish', code: 'tr', name: 'Türkçe' },
    { id: 'japanese', code: 'ja', name: '日本語', cjk: true },
    { id: 'korean', code: 'ko', name: '한국어', cjk: true },
    { id: 'simplified_chinese', code: 'zh_CN', name: '简体中文', cjk: true, launcher: 'schinese' },
    { id: 'traditional_chinese', code: 'zh_TW', name: '繁體中文', cjk: true, launcher: 'tchinese' },
    { id: 'indonesian', code: 'id', name: 'Bahasa Indonesia' },
    { id: 'vietnamese', code: 'vi', name: 'Tiếng Việt' },
    { id: 'arabic', code: 'ar', name: 'العربية' },
    { id: 'catalan', code: 'ca', name: 'Català' },
    { id: 'dutch', code: 'nl', name: 'Nederlands' },
    { id: 'greek', code: 'el', name: 'Ελληνικά' },
    { id: 'finnish', code: 'fi', name: 'Suomi' },
    { id: 'danish', code: 'da', name: 'Dansk' },
    { id: 'swedish', code: 'sv', name: 'Svenska' },
    { id: 'thai', code: 'th', name: 'ไทย' },
    { id: 'malay', code: 'ms', name: 'Bahasa Melayu' }
  ];
  const languageInfo = (id) => LANGUAGES.find(l => l.id === id) || { id, name: id };
  const LANGUAGE_ID_RE = /^[a-z][a-z0-9_]*$/;

  // ── String literals of Ren'Py code ──
  // The first string of a line: { start, end, quote, value } (end: after the closing quote)
  function findString(line, from = 0) {
    for (let i = from; i < line.length; i++) {
      const q = line[i];
      if (q === '#') return null;
      if (q !== '"' && q !== "'") continue;
      let j = i + 1, raw = '';
      while (j < line.length && line[j] !== q) {
        if (line[j] === '\\' && j + 1 < line.length) { raw += line[j] + line[j + 1]; j += 2; } else raw += line[j++];
      }
      if (j >= line.length) return null;
      return { start: i, end: j + 1, quote: q, value: unescapeStr(raw) };
    }
    return null;
  }
  function unescapeStr(raw) {
    return raw.replace(/\\(.)/g, (m, c) => (c === 'n' ? '\n' : c));
  }
  function escapeStr(text, quote = '"') {
    return String(text).replace(/\\/g, '\\\\').replace(new RegExp(quote, 'g'), '\\' + quote).replace(/\r?\n/g, '\\n');
  }
  function replaceString(line, s, text) {
    return line.slice(0, s.start) + s.quote + escapeStr(text, s.quote) + s.quote + line.slice(s.end);
  }

  // The line of a block that holds the text: a dialogue line (not voice, nvl clear…)
  const NOT_SAY = /^\s*(voice|nvl|window|pause|play|stop|queue|show|hide|scene|with|\$|pass)\b/;
  function sayString(line) {
    if (NOT_SAY.test(line)) return null;
    return findString(line);
  }
  // Who speaks, from a dialogue line: the first word before the text (or '' for the narrator)
  function speaker(line, s) {
    const before = line.slice(0, s.start).trim();
    return before ? before.split(/\s+/)[0] : '';
  }

  // ── Reading a file of tl/ ──
  // entries: dialogue { kind, id, ref, who, original, translation, line }
  //          strings  { kind, ref, original, translation, line }  (line: of "new")
  function parseTlFile(text, file = '') {
    const lines = String(text || '').replace(/^﻿/, '').split(/\r?\n/);
    const entries = [];
    let ref = '';
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      const refM = /^\s*#\s*(game\/\S+:\d+|renpy\/\S+:\d+)\s*$/.exec(l);
      if (refM) { ref = refM[1]; continue; }
      const tr = /^translate\s+(\w+)\s+(\w+)\s*:\s*$/.exec(l);
      if (!tr) continue;
      if (tr[2] === 'strings') {
        let old = null;
        for (i = i + 1; i < lines.length && (!lines[i].trim() || /^\s/.test(lines[i])); i++) {
          const s = lines[i];
          const r = /^\s*#\s*(\S+:\d+)\s*$/.exec(s);
          if (r) { ref = r[1]; continue; }
          if (/^\s*old\s/.test(s)) { old = findString(s); continue; }
          if (/^\s*new\s/.test(s) && old) {
            const n = findString(s);
            if (n) entries.push({ kind: 'string', ref, original: old.value, translation: n.value, line: i, file });
            old = null;
          }
        }
        i--;
        continue;
      }
      if (tr[2] === 'python' || tr[2] === 'style') continue;
      // A dialogue block: its commented original and its translation
      let original = null, translation = null, who = '', at = -1;
      let j = i + 1;
      for (; j < lines.length && (!lines[j].trim() || /^\s/.test(lines[j])); j++) {
        const s = lines[j];
        const c = /^(\s*)#\s?(.*)$/.exec(s);
        if (c) {
          const o = sayString(c[2]);
          if (o && original === null) { original = o.value; who = speaker(c[2], o); }
        } else if (s.trim()) {
          const o = sayString(s);
          if (o && translation === null) { translation = o.value; at = j; }
        }
      }
      if (original !== null) entries.push({ kind: 'dialogue', id: tr[2], ref, who, original, translation: translation ?? original, line: at, file, start: i - (ref && /^\s*#/.test(lines[i - 1] || '') ? 1 : 0), end: j });
      i = j - 1;
    }
    return { lines, entries, eol: /\r\n/.test(text) ? '\r\n' : '\n', bom: /^﻿/.test(text || '') };
  }

  const isTranslated = (e) => e.translation !== e.original;

  // Texts in story order: by the file and line of the original (Ren'Py adds new lines at the
  // end of the tl file, so a line that was edited would show far from its place otherwise)
  function storyOrder(entries) {
    const at = (e) => { const m = /^(.*):(\d+)$/.exec(e.ref || ''); return m ? [m[1], +m[2]] : ['~', 0]; };
    return entries.map((e, i) => ({ e, i, k: at(e) })).sort((a, b) =>
      (a.e.kind === b.e.kind ? 0 : a.e.kind === 'dialogue' ? -1 : 1) || a.k[0].localeCompare(b.k[0]) || a.k[1] - b.k[1] || a.i - b.i).map(x => x.e);
  }

  // Writes a translation into the parsed lines (entry.line: the line with the text)
  function setTranslation(parsed, entry, text) {
    const line = parsed.lines[entry.line];
    if (line === undefined) return false;
    const s = entry.kind === 'string' ? findString(line) : sayString(line);
    if (!s) return false;
    parsed.lines[entry.line] = replaceString(line, s, text === '' || text == null ? entry.original : text);
    entry.translation = text === '' || text == null ? entry.original : text;
    return true;
  }

  // The parsed file as text again, with the line endings it had
  function serialize(parsed) {
    return (parsed.bom ? '﻿' : '') + parsed.lines.join(parsed.eol);
  }

  // Removes dialogue blocks (old translations of lines that no longer exist)
  function removeBlocks(parsed, ids) {
    const drop = new Set(ids);
    const ranges = parsed.entries.filter(e => e.kind === 'dialogue' && drop.has(e.id)).map(e => [e.start, e.end]).sort((a, b) => b[0] - a[0]);
    for (const [a, b] of ranges) {
      let end = b;
      while (end < parsed.lines.length && !parsed.lines[end].trim()) end++;
      parsed.lines.splice(a, end - a);
    }
    return ranges.length;
  }

  // ── A table for translators (CSV, opened by any spreadsheet) ──
  const CSV_COLUMNS = ['id', 'file', 'character', 'original', 'translation'];
  function csvCell(v) {
    const s = String(v ?? '');
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  // rows: [{ id, file, character, original, translation }]; strings have id "string:<original>"
  function toCsv(rows) {
    return '﻿' + [CSV_COLUMNS, ...rows.map(r => CSV_COLUMNS.map(c => r[c]))].map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
  }
  function parseCsv(text) {
    const s = String(text || '').replace(/^﻿/, '');
    const rows = [];
    let row = [], cell = '', quoted = false;
    // Separator: comma, or semicolon (spreadsheets in some languages save so)
    const firstLine = s.split(/\r?\n/)[0] || '';
    const sep = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (quoted) {
        if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c;
      } else if (c === '"') quoted = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && s[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const head = (rows.shift() || []).map(h => h.trim().toLowerCase());
    const col = (name) => head.indexOf(name);
    if (col('original') < 0 || col('translation') < 0) return null;
    return rows.filter(r => r.some(c => c.trim())).map(r => ({
      id: col('id') >= 0 ? r[col('id')] : '', original: r[col('original')] ?? '', translation: r[col('translation')] ?? ''
    }));
  }
  const stringKey = (original) => 'string:' + original;

  // How alike two texts are (0..1), to offer an old translation for a line that was edited
  function similarity(a, b) {
    a = String(a).toLowerCase(); b = String(b).toLowerCase();
    if (a === b) return 1;
    const grams = (s) => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const g = s.slice(i, i + 2); m.set(g, (m.get(g) || 0) + 1); } return m; };
    const ga = grams(a), gb = grams(b);
    let common = 0;
    for (const [g, n] of ga) common += Math.min(n, gb.get(g) || 0);
    const total = Math.max(1, a.length - 1 + b.length - 1);
    return (2 * common) / total;
  }

  Object.assign(exports, {
    LANGUAGES, languageInfo, LANGUAGE_ID_RE, findString, escapeStr, parseTlFile, isTranslated, storyOrder, setTranslation,
    serialize, removeBlocks, toCsv, parseCsv, stringKey, similarity
  });
})(typeof module !== 'undefined' && module.exports ? module.exports : (window.Translations = {}));
