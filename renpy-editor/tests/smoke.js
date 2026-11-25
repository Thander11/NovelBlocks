// ═══════════════════════════════════════════════════════════
// NovelBlocks — Smoke test: starts the editor with an empty profile,
// checks that the main window loads and works, and fails on any error
// in its console. Run with:  npx electron tests/smoke.js
// (on Linux CI: xvfb-run -a npx electron tests/smoke.js)
// ═══════════════════════════════════════════════════════════

const path = require('path');
const fs = require('fs');
const os = require('os');
const electron = require('electron');

// A profile of its own: the user's settings are never touched
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'novelblocks-smoke-'));
electron.app.setPath('appData', profile);
if (process.platform === 'linux') electron.app.commandLine.appendSwitch('no-sandbox');
electron.app.on('browser-window-created', (_, w) => { try { w.setOpacity(0); } catch (e) { /* not on every system */ } });

const errors = [];
electron.app.on('web-contents-created', (_, wc) => wc.on('console-message', (e, level, message, line, source) => {
  if (level >= 3) errors.push(`${String(source).split('/').pop()}:${line} ${message}`);
}));
process.on('uncaughtException', (e) => errors.push('main: ' + (e && e.stack || e)));

require('../main.js');

const wait = (ms) => new Promise(r => setTimeout(r, ms));
const checks = [];
const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail });

electron.app.whenReady().then(async () => {
  let win = null;
  for (let i = 0; i < 40 && !win; i++) { await wait(500); win = electron.BrowserWindow.getAllWindows()[0]; }
  check('main window opens', win);
  if (win) {
    const js = (c) => win.webContents.executeJavaScript(c);
    for (let i = 0; i < 40 && !(await js('typeof dock !== "undefined" && !!dock').catch(() => false)); i++) await wait(500);
    check('dockable panels', await js('dock.panels.length > 0').catch(() => false));
    check('translations', await js(`t('chat_title') !== 'chat_title'`).catch(() => false));
    const renpy = await js('window.api.checkRenpy()').catch(e => ({ error: String(e) }));
    check('Ren\'Py check answers', renpy && 'installed' in renpy, JSON.stringify(renpy));
    const installs = await js('window.api.listRenpyInstalls()').catch(e => ({ error: String(e) }));
    check('Ren\'Py list answers', installs && Array.isArray(installs.list), JSON.stringify(installs).slice(0, 200));
    for (const agent of ['claude', 'gemini', 'opencode', 'codex']) {
      const st = await js(`window.api.claudeChatStatus('${agent}')`).catch(e => ({ error: String(e) }));
      check(`chat status: ${agent}`, st && 'installed' in st, JSON.stringify(st));
    }
    const git = await js("window.api.git('status')").catch(e => ({ error: String(e) }));
    check('git status answers', git && 'project' in git, JSON.stringify(git));
    await js('openManual()').catch(e => errors.push('openManual: ' + e));
    await wait(1500);
    check('manual opens', await js(`!!dock.getPanel('manual')`).catch(() => false));
    await js('openClaudeChat()').catch(e => errors.push('openClaudeChat: ' + e));
    await wait(1500);
    check('chat opens', await js(`!!document.getElementById('chat-messages')`).catch(() => false));
  }
  await wait(1000);
  for (const c of checks) console.log(`${c.ok ? 'ok  ' : 'FAIL'} ${c.name}${c.ok ? '' : '  ' + c.detail}`);
  for (const e of errors) console.log('ERROR ' + e);
  const failed = checks.some(c => !c.ok) || errors.length > 0;
  console.log(failed ? 'SMOKE TEST FAILED' : 'SMOKE TEST PASSED');
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* temp */ }
  electron.app.exit(failed ? 1 : 0);
});
