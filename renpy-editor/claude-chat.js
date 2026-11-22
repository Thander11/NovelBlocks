// ═══════════════════════════════════════════════════════════
// NovelBlocks — Chat with Claude inside the editor, through the
// user's own Claude Code (their Claude account; no API key).
//
// Each message runs Claude Code in print mode with stream-json
// output, so the app draws the conversation itself; --resume keeps
// it going. Claude only gets the editor's tools (the MCP server,
// whose changes can all be undone): --restricted removes the tools
// that run commands, file edits are disallowed, and anything else
// that would ask for permission is denied (--permission-prompts none).
// ═══════════════════════════════════════════════════════════

const { ipcMain, shell } = require('electron');
const { spawn, execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const INSTALL_SCRIPT = 'https://claude.ai/install.ps1';
const DOCS_URL = 'https://docs.claude.com/en/docs/claude-code/setup';
const SYSTEM_NOTE = [
  'You are chatting inside NovelBlocks, a visual editor for Ren\'Py visual novels, in a chat panel of the app.',
  'Answer in the language the user writes in. Keep answers clear for people who may not know how to code.',
  'Use the novelblocks tools to read and change the novel; every change you make with them can be undone by the user.',
].join(' ');

function setupClaudeChat({ getWindow, getProjectRoot, ensureMcp }) {
  let child = null;
  let sessionId = null;

  const send = (msg) => {
    const win = getWindow();
    if (win && !win.isDestroyed()) win.webContents.send('claude-chat-event', msg);
  };

  // Claude Code where its installers leave it, or on the PATH
  function findClaude() {
    const home = os.homedir();
    const candidates = process.platform === 'win32'
      ? [path.join(home, '.local', 'bin', 'claude.exe'), path.join(process.env.APPDATA || '', 'npm', 'claude.cmd'), path.join(home, '.claude', 'local', 'claude.exe')]
      : [path.join(home, '.local', 'bin', 'claude'), path.join(home, '.claude', 'local', 'claude'), '/usr/local/bin/claude', '/opt/homebrew/bin/claude'];
    for (const dir of (process.env.PATH || '').split(path.delimiter)) {
      for (const name of process.platform === 'win32' ? ['claude.exe', 'claude.cmd'] : ['claude']) candidates.push(path.join(dir, name));
    }
    return candidates.find(p => p && fs.existsSync(p)) || '';
  }

  const run = (file, args) => new Promise((resolve) => {
    execFile(file, args, { timeout: 20000, windowsHide: true, shell: /\.cmd$/i.test(file) }, (err, stdout) => resolve(err ? null : String(stdout)));
  });

  async function status() {
    const exe = findClaude();
    if (!exe) return { installed: false };
    const out = await run(exe, ['auth', 'status']);
    let auth = {};
    try { auth = JSON.parse(out || '{}'); } catch (e) { /* older versions print text */ }
    return { installed: true, path: exe, loggedIn: !!auth.loggedIn, busy: !!child, session: sessionId };
  }

  // A console window the user follows: the official installer, or the login
  function openConsole(command) {
    if (process.platform === 'win32') {
      spawn('cmd.exe', ['/c', 'start', '""', 'powershell.exe', '-NoExit', '-ExecutionPolicy', 'Bypass', '-Command', command], { detached: true, stdio: 'ignore', windowsHide: false }).unref();
    } else {
      shell.openExternal(DOCS_URL);
    }
  }

  async function sendMessage(text) {
    if (child) return { ok: false, error: 'busy' };
    const exe = findClaude();
    if (!exe) return { ok: false, error: 'not-installed' };
    const mcp = await ensureMcp();
    if (!mcp || !mcp.running) return { ok: false, error: 'mcp' };
    const mcpConfig = JSON.stringify({
      mcpServers: { novelblocks: { type: 'http', url: mcp.url, headers: { Authorization: `Bearer ${mcp.token}` } } }
    });
    const args = [
      '-p', '--output-format', 'stream-json', '--verbose', '--include-partial-messages',
      '--mcp-config', mcpConfig, '--strict-mcp-config',
      '--allowedTools', 'mcp__novelblocks',
      '--disallowedTools', 'Edit', 'Write', 'MultiEdit', 'NotebookEdit',
      '--restricted', '--permission-prompts', 'none',
      '--append-system-prompt', SYSTEM_NOTE,
    ];
    if (sessionId) args.push('--resume', sessionId);
    const cwd = getProjectRoot() || os.homedir();
    try {
      child = spawn(exe, args, { cwd, windowsHide: true, shell: /\.cmd$/i.test(exe), stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (e) {
      child = null;
      return { ok: false, error: 'launch', detail: e.message };
    }
    // The message goes through stdin: no quoting problems with any text
    child.stdin.end(text);
    let buffer = '', errText = '';
    child.stdout.on('data', (d) => {
      buffer += d.toString('utf8');
      let nl;
      while ((nl = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        if (!line) continue;
        let msg;
        try { msg = JSON.parse(line); } catch (e) { continue; }
        if (msg.session_id) sessionId = msg.session_id;
        send(msg);
      }
    });
    child.stderr.on('data', (d) => { errText += d.toString('utf8'); });
    child.on('close', (code) => {
      child = null;
      send({ type: 'nb-done', code, error: code ? errText.trim().split('\n').slice(-3).join('\n') : '' });
    });
    child.on('error', (e) => {
      child = null;
      send({ type: 'nb-done', code: -1, error: e.message });
    });
    return { ok: true };
  }

  ipcMain.handle('claude-chat-status', () => status());
  ipcMain.handle('claude-chat-send', (_, text) => sendMessage(String(text || '')));
  ipcMain.handle('claude-chat-stop', () => { if (child) child.kill(); return true; });
  ipcMain.handle('claude-chat-new', () => { if (!child) sessionId = null; return !child; });
  ipcMain.handle('claude-chat-resume', (_, id) => { if (!child) sessionId = id || null; return true; });
  ipcMain.handle('claude-chat-install', () => {
    openConsole(`irm ${INSTALL_SCRIPT} | iex; Write-Host ''; Write-Host 'NovelBlocks: ya puedes cerrar esta ventana / you can close this window.'`);
    return true;
  });
  ipcMain.handle('claude-chat-login', () => {
    const exe = findClaude();
    if (!exe) return false;
    openConsole(`& '${exe.replace(/'/g, "''")}' auth login`);
    return true;
  });
}

module.exports = { setupClaudeChat };
