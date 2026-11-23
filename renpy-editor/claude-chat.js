// ═══════════════════════════════════════════════════════════
// NovelBlocks — The AI chat inside the editor, through the user's
// own agent and account (no API keys in the app): Claude Code, or
// Gemini CLI, OpenCode or Codex (acp-agents.js).
//
// Claude Code runs in print mode with stream-json output for each
// message, so the app draws the conversation itself; --resume keeps
// it going, and --fork-session gives every reply a session of its
// own, so the conversation can go back to any message (to edit it).
// Claude only gets the editor's tools (the MCP server, whose changes
// can all be undone): --restricted removes the tools that run
// commands and file edits are disallowed. With "Ask first", the
// editor's tools ask the user in the chat before each change, the
// same for every agent (main.js).
// ═══════════════════════════════════════════════════════════

const { ipcMain, shell } = require('electron');
const { spawn, execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { AGENTS, hasNode, createAcpChat } = require('./acp-agents');

const INSTALL_SCRIPT = 'https://claude.ai/install.ps1';
const DOCS_URL = 'https://docs.claude.com/en/docs/claude-code/setup';
const NODE_URL = 'https://nodejs.org/';
const SYSTEM_NOTE = [
  'You are chatting inside NovelBlocks, a visual editor for Ren\'Py visual novels, in a chat panel of the app.',
  'Answer in the language the user writes in. Keep answers clear for people who may not know how to code.',
  'Use the novelblocks tools to read and change the novel; every change you make with them can be undone by the user, and the chat already shows each change with buttons to see it and undo it, so there is no need to explain how to undo it.',
  'Change the novel only through the novelblocks tools: other ways of writing files or running commands are not available here.',
].join(' ');

function setupClaudeChat({ getWindow, getProjectRoot, ensureMcp, setAskChanges, cancelApprovals }) {
  let child = null;

  const send = (msg) => {
    const win = getWindow();
    if (win && !win.isDestroyed()) win.webContents.send('claude-chat-event', msg);
  };
  const acp = createAcpChat({
    send: (msg) => { if (msg.type === 'nb-done') cancelApprovals(); send(msg); },
    toolNames: () => toolNamesCache, systemNote: SYSTEM_NOTE, clientVersion: require('electron').app.getVersion()
  });
  let toolNamesCache = [];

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

  const busy = () => !!child || acp.busy();

  async function status(agentId) {
    if (agentId && agentId !== 'claude') {
      const agent = AGENTS[agentId];
      if (!agent) return { installed: false };
      const exe = agent.find();
      if (!exe) return { installed: false, node: !agent.needsNode || hasNode() };
      return { installed: true, path: exe, loggedIn: agent.loggedIn(), busy: busy() };
    }
    const exe = findClaude();
    if (!exe) return { installed: false, node: true };
    const out = await run(exe, ['auth', 'status']);
    let auth = {};
    try { auth = JSON.parse(out || '{}'); } catch (e) { /* older versions print text */ }
    return { installed: true, path: exe, loggedIn: !!auth.loggedIn, busy: busy() };
  }

  // A console window the user follows: the official installer, or the login
  function openConsole(command) {
    if (process.platform === 'win32') {
      spawn('cmd.exe', ['/c', 'start', '""', 'powershell.exe', '-NoExit', '-ExecutionPolicy', 'Bypass', '-Command', command], { detached: true, stdio: 'ignore', windowsHide: false }).unref();
    } else {
      shell.openExternal(DOCS_URL);
    }
  }
  const closeNote = `; Write-Host ''; Write-Host 'NovelBlocks: ya puedes cerrar esta ventana / you can close this window.'`;

  // session: the reply to go on from (none: a new conversation). ask: changes need the user's yes
  async function sendMessage(text, { agent = 'claude', session, ask, history } = {}) {
    if (busy()) return { ok: false, error: 'busy' };
    const mcp = await ensureMcp();
    if (!mcp || !mcp.running) return { ok: false, error: 'mcp' };
    toolNamesCache = mcp.toolNames;
    setAskChanges(!!ask);
    const cwd = getProjectRoot() || os.homedir();
    if (agent !== 'claude') return acp.sendMessage(agent, text, { session, history, cwd, mcp });

    const exe = findClaude();
    if (!exe) return { ok: false, error: 'not-installed' };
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
    if (session) args.push('--resume', session, '--fork-session');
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
        send(msg);
      }
    });
    child.stderr.on('data', (d) => { errText += d.toString('utf8'); });
    child.on('close', (code) => {
      child = null;
      cancelApprovals();
      send({ type: 'nb-done', code, error: code ? errText.trim().split('\n').slice(-3).join('\n') : '' });
    });
    child.on('error', (e) => {
      child = null;
      cancelApprovals();
      send({ type: 'nb-done', code: -1, error: e.message });
    });
    return { ok: true };
  }

  ipcMain.handle('claude-chat-status', (_, agent) => status(agent));
  ipcMain.handle('claude-chat-send', (_, text, opts) => sendMessage(String(text || ''), opts || {}));
  ipcMain.handle('claude-chat-stop', () => {
    cancelApprovals();
    if (child) child.kill();
    acp.stop();
    return true;
  });
  ipcMain.handle('claude-chat-install', (_, agentId) => {
    const agent = agentId && agentId !== 'claude' ? AGENTS[agentId] : null;
    if (!agent) { openConsole(`irm ${INSTALL_SCRIPT} | iex${closeNote}`); return true; }
    if (agent.needsNode && !hasNode()) { shell.openExternal(NODE_URL); return true; }
    openConsole(`${agent.install}${closeNote}`);
    return true;
  });
  ipcMain.handle('claude-chat-login', (_, agentId) => {
    const agent = agentId && agentId !== 'claude' ? AGENTS[agentId] : null;
    const exe = agent ? agent.find() : findClaude();
    if (!exe) return false;
    openConsole(agent ? agent.login(exe) : `& '${exe.replace(/'/g, "''")}' auth login`);
    return true;
  });
  // A different project: the agent starts again there
  ipcMain.handle('claude-chat-reset', () => { if (!busy()) acp.close(); return true; });

  return { close: () => { acp.close(); if (child) child.kill(); } };
}

module.exports = { setupClaudeChat };
