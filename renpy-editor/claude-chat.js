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
const { openConsole, findProgram, programPath, quotePs, quoteSh } = require('./console-window');

// Claude Code's official installers
const INSTALL = { win: 'irm https://claude.ai/install.ps1 | iex', sh: 'curl -fsSL https://claude.ai/install.sh | bash' };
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
    return findProgram(['claude'], [path.join(home, '.local', 'bin'), path.join(home, '.claude', 'local')]);
  }

  const run = (file, args) => new Promise((resolve) => {
    execFile(file, args, { timeout: 20000, windowsHide: true, shell: /\.cmd$/i.test(file), env: { ...process.env, PATH: programPath(path.dirname(file)) } }, (err, stdout) => resolve(err ? null : String(stdout)));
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

  // A console window the user follows (the official installer, or the login); without one, the docs
  const console_ = (command) => { if (!openConsole(command)) shell.openExternal(DOCS_URL); };

  // session: the reply to go on from (none: a new conversation). ask: changes need the user's yes
  // Pictures the user added to the message: [{ mime, data (base64) }], checked
  const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
  const cleanImages = (images) => (Array.isArray(images) ? images : [])
    .filter(i => i && IMAGE_TYPES.includes(i.mime) && typeof i.data === 'string' && i.data.length < 8e6 && /^[A-Za-z0-9+/=]+$/.test(i.data.slice(0, 200)))
    .slice(0, 6);

  async function sendMessage(text, { agent = 'claude', session, ask, history, images } = {}) {
    images = cleanImages(images);
    if (busy()) return { ok: false, error: 'busy' };
    const mcp = await ensureMcp();
    if (!mcp || !mcp.running) return { ok: false, error: 'mcp' };
    toolNamesCache = mcp.toolNames;
    setAskChanges(!!ask);
    const cwd = getProjectRoot() || os.homedir();
    if (agent !== 'claude') return acp.sendMessage(agent, text, { session, history, cwd, mcp, images });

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
    // With pictures, the message goes as a JSON message with them in it
    if (images.length) args.push('--input-format', 'stream-json');
    try {
      child = spawn(exe, args, { cwd, windowsHide: true, shell: /\.cmd$/i.test(exe), stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PATH: programPath(path.dirname(exe)) } });
    } catch (e) {
      child = null;
      return { ok: false, error: 'launch', detail: e.message };
    }
    // The message goes through stdin: no quoting problems with any text
    if (images.length) {
      const content = [
        ...images.map(i => ({ type: 'image', source: { type: 'base64', media_type: i.mime, data: i.data } })),
        { type: 'text', text }
      ];
      child.stdin.end(JSON.stringify({ type: 'user', message: { role: 'user', content } }) + '\n');
    } else child.stdin.end(text);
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
    if (!agent) { console_(INSTALL); return true; }
    if (agent.needsNode && !hasNode()) { shell.openExternal(NODE_URL); return true; }
    console_(agent.install);
    return true;
  });
  ipcMain.handle('claude-chat-login', (_, agentId) => {
    const agent = agentId && agentId !== 'claude' ? AGENTS[agentId] : null;
    const exe = agent ? agent.find() : findClaude();
    if (!exe) return false;
    console_(agent ? agent.login(exe) : { win: `& ${quotePs(exe)} auth login`, sh: `${quoteSh(exe)} auth login` });
    return true;
  });
  // A different project: the agent starts again there
  ipcMain.handle('claude-chat-reset', () => { if (!busy()) acp.close(); return true; });

  return { close: () => { acp.close(); if (child) child.kill(); } };
}

module.exports = { setupClaudeChat };
