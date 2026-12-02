// ═══════════════════════════════════════════════════════════
// NovelBlocks — Languages (main process): Ren'Py's own commands
// write and check the translations; the Languages window
// (src/translations-renderer.js) edits them.
//   translate <language>  adds what is missing to game/tl/<language>/
//   dialogue <language>   lists the lines the game has now (dialogue.tab)
// The game is tried in a language with RENPY_LANGUAGE, which Ren'Py
// reads at start, so nothing is written to the project for it.
// ═══════════════════════════════════════════════════════════

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const Translations = require('./src/translations');

function setupTranslations({ ipcMain, dialog, getGamePath, getProjectRoot, ensureRenpy, renpyCommand, getWindow, mt }) {
  let busy = false;

  // Runs a command of Ren'Py for the project; resolves with its output
  async function runRenpy(args) {
    const renpy = await ensureRenpy();
    if (!renpy || !fs.existsSync(renpy)) return { ok: false, error: 'no-renpy' };
    const root = getProjectRoot();
    if (!root) return { ok: false, error: 'no-project' };
    const { cmd, args: pre, sdk } = renpyCommand(renpy);
    return new Promise((resolve) => {
      let out = '';
      let child;
      try {
        child = spawn(cmd, [...pre, root, ...args], { cwd: sdk, windowsHide: true });
      } catch (e) { resolve({ ok: false, error: 'launch-failed', message: e.message }); return; }
      child.stdout.on('data', d => { out += d; });
      child.stderr.on('data', d => { out += d; });
      child.on('error', e => resolve({ ok: false, error: 'launch-failed', message: e.message }));
      child.on('close', code => resolve({ ok: code === 0, code, output: out.slice(-4000), sdk }));
    });
  }

  // Languages that have a folder in game/tl (None is Ren'Py's own, for the original language)
  function listLanguages() {
    const tl = path.join(getGamePath() || '', 'tl');
    try {
      return fs.readdirSync(tl, { withFileTypes: true })
        .filter(d => d.isDirectory() && d.name !== 'None' && Translations.LANGUAGE_ID_RE.test(d.name)).map(d => d.name).sort();
    } catch (e) { return []; }
  }

  // Ren'Py's own texts (Yes, No, the confirmations…) translated by its launcher, when it has the language
  function fillCommonStrings(language, sdk) {
    const info = Translations.languageInfo(language);
    const source = path.join(sdk, 'launcher', 'game', 'tl', info.launcher || language, 'common.rpy');
    const target = path.join(getGamePath(), 'tl', language, 'common.rpy');
    if (!fs.existsSync(source) || !fs.existsSync(target)) return 0;
    const known = new Map();
    for (const e of Translations.parseTlFile(fs.readFileSync(source, 'utf-8')).entries) {
      if (e.kind === 'string' && Translations.isTranslated(e)) known.set(e.original, e.translation);
    }
    const text = fs.readFileSync(target, 'utf-8');
    const parsed = Translations.parseTlFile(text);
    let n = 0;
    for (const e of parsed.entries) {
      if (e.kind === 'string' && !Translations.isTranslated(e) && known.has(e.original)) {
        if (Translations.setTranslation(parsed, e, known.get(e.original))) n++;
      }
    }
    if (n) fs.writeFileSync(target, Translations.serialize(parsed), 'utf-8');
    return n;
  }

  // Adds a language, or what is new in the story to one that exists
  ipcMain.handle('tl-generate', async (_, language) => {
    if (!Translations.LANGUAGE_ID_RE.test(language || '') || language === 'None') return { ok: false, error: 'bad-name' };
    if (busy) return { ok: false, error: 'busy' };
    busy = true;
    try {
      const r = await runRenpy(['translate', language]);
      if (!r.ok) return r;
      const common = fillCommonStrings(language, r.sdk);
      return { ok: true, common };
    } finally { busy = false; }
  });

  // The lines of dialogue the game has now: their ids (the others in tl/ are old translations)
  ipcMain.handle('tl-current-ids', async (_, language) => {
    if (!Translations.LANGUAGE_ID_RE.test(language || '')) return { ok: false, error: 'bad-name' };
    if (busy) return { ok: false, error: 'busy' };
    busy = true;
    const root = getProjectRoot();
    const tab = path.join(root || '', 'dialogue.tab');
    // A dialogue.tab of the user's stays as it was
    const before = fs.existsSync(tab) ? fs.readFileSync(tab) : null;
    try {
      const r = await runRenpy(['dialogue', language]);
      if (!r.ok || !fs.existsSync(tab)) return { ok: false, error: r.error || 'failed', output: r.output };
      const ids = fs.readFileSync(tab, 'utf-8').split(/\r?\n/).slice(1).map(l => l.split('\t')[0]).filter(Boolean);
      return { ok: true, ids };
    } finally {
      try { if (before) fs.writeFileSync(tab, before); else fs.rmSync(tab, { force: true }); } catch (e) { /* in use */ }
      busy = false;
    }
  });

  ipcMain.handle('tl-languages', () => listLanguages());

  // Plays the game in a language (without changing the player's choice saved in the game)
  ipcMain.handle('tl-test-game', async (_, language) => {
    const renpy = await ensureRenpy();
    const root = getProjectRoot();
    if (!renpy || !root) return { ok: false, error: 'no-renpy' };
    try {
      const env = { ...process.env };
      if (language) env.RENPY_LANGUAGE = language; else delete env.RENPY_LANGUAGE;
      spawn(renpy, [root], { detached: true, stdio: 'ignore', env }).unref();
      return { ok: true };
    } catch (e) { return { ok: false, error: 'launch-failed', message: e.message }; }
  });

  // A table for a translator: saved where the user says, and read back
  ipcMain.handle('tl-export', async (_, name, content) => {
    const r = await dialog.showSaveDialog(getWindow(), {
      title: mt('tl_export_title'), defaultPath: name, filters: [{ name: 'CSV', extensions: ['csv'] }]
    });
    if (r.canceled || !r.filePath) return null;
    fs.writeFileSync(r.filePath, content, 'utf-8');
    return r.filePath;
  });
  ipcMain.handle('tl-import', async () => {
    const r = await dialog.showOpenDialog(getWindow(), {
      title: mt('tl_import_title'), properties: ['openFile'], filters: [{ name: 'CSV', extensions: ['csv', 'txt'] }]
    });
    if (r.canceled || !r.filePaths.length) return null;
    return fs.readFileSync(r.filePaths[0], 'utf-8');
  });

  // The .rpy files of a folder of game/ (tl/<language>)
  ipcMain.handle('tl-list-files', (_, rel) => {
    const gp = getGamePath();
    if (!gp) return [];
    const dir = path.resolve(gp, String(rel || ''));
    if (!dir.startsWith(path.resolve(gp) + path.sep)) return [];
    try { return fs.readdirSync(dir).filter(f => f.endsWith('.rpy')).sort(); } catch (e) { return []; }
  });

  // "Translate with AI": the message goes to the chat of the main window
  ipcMain.handle('tl-ask-ai', (_, text) => {
    const w = getWindow();
    if (!w || !text) return false;
    w.webContents.send('chat-external-prompt', String(text));
    return true;
  });

  return { listLanguages };
}

module.exports = { setupTranslations };
