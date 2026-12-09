// ═══════════════════════════════════════════════════════════
// NovelBlocks — The other AI agents of the chat (Gemini CLI,
// OpenCode, Codex), each the user's own install and account.
//
// They all speak ACP (Agent Client Protocol: JSON-RPC over the
// agent's stdin/stdout). The editor starts the agent, opens a
// session in the project with the editor's MCP server as its only
// way to change the novel, and turns what the agent sends into the
// same messages the chat already draws for Claude Code.
// Anything the agent would do on its own (run commands, write
// files) asks for permission through ACP and gets a no; the
// editor's tools ask the user themselves when "Ask first" is on.
// ═══════════════════════════════════════════════════════════

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { findProgram, programPath, quotePs, quoteSh } = require('./console-window');

const home = os.homedir();
const readJson = (fp) => { try { return JSON.parse(fs.readFileSync(fp, 'utf8')); } catch (e) { return null; } };
// The same command for PowerShell (Windows) and for a Unix shell
const run = (exe, ...args) => ({ win: `& ${quotePs(exe)} ${args.join(' ')}`.trim(), sh: `${quoteSh(exe)} ${args.join(' ')}`.trim() });
const both = (cmd) => ({ win: cmd, sh: cmd });

const AGENTS = {
  gemini: {
    name: 'Gemini',
    find: () => findProgram(['gemini']),
    args: ['--acp', '--skip-trust'],
    install: both('npm install -g @google/gemini-cli'),
    needsNode: true,
    // A first run of Gemini CLI asks how to sign in and keeps it
    login: (exe) => run(exe),
    loggedIn: () => !!(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY ||
      (readJson(path.join(home, '.gemini', 'settings.json')) || {}).security?.auth?.selectedType),
  },
  opencode: {
    name: 'OpenCode',
    find: () => findProgram(['opencode'], [path.join(home, '.opencode', 'bin')]),
    args: ['acp'],
    install: both('npm install -g opencode-ai'),
    needsNode: true,
    // It works without an account (its free models); signing in adds others
    login: (exe) => run(exe, 'auth', 'login'),
    loggedIn: () => true,
    // No edits or commands of its own; the editor's tools do the changes
    env: () => ({
      OPENCODE_CONFIG_CONTENT: JSON.stringify({ permission: { edit: 'deny', bash: 'deny', webfetch: 'ask' } }),
      OPENCODE_DISABLE_CLAUDE_CODE_SKILLS: '1',
    }),
  },
  codex: {
    name: 'Codex',
    find: () => findProgram(['codex-acp']),
    args: [],
    install: both('npm install -g @openai/codex @zed-industries/codex-acp'),
    needsNode: true,
    login: (exe) => run(path.join(path.dirname(exe), process.platform === 'win32' ? 'codex.cmd' : 'codex'), 'login'),
    loggedIn: () => !!(process.env.OPENAI_API_KEY || fs.existsSync(path.join(process.env.CODEX_HOME || path.join(home, '.codex'), 'auth.json'))),
  },
};

const hasNode = () => !!findProgram(['npm']);

// One running agent: its process, its JSON-RPC and the sessions it has open
function createAcpConnection(agent, cwd) {
  const exe = agent.find();
  // Its own folder first on the PATH: npm's scripts look for "node" next to them
  const child = spawn(exe, agent.args, {
    cwd, windowsHide: true, shell: /\.cmd$/i.test(exe), stdio: ['pipe', 'pipe', 'pipe'],
    env: { ...process.env, PATH: programPath(path.dirname(exe)), ...(agent.env ? agent.env() : {}) }
  });
  let nextId = 0, buffer = '', errText = '', closed = false;
  const waiting = new Map();
  const handlers = { notification: () => {}, request: async () => ({}) };
  // NB_ACP_LOG=<file>: everything said both ways, to find problems with an agent
  const log = (dir, line) => { if (process.env.NB_ACP_LOG) try { fs.appendFileSync(process.env.NB_ACP_LOG, dir + ' ' + line + '\n'); } catch (e) { /* only a log */ } };
  const write = (msg) => { if (!closed) { log('>', JSON.stringify(msg)); child.stdin.write(JSON.stringify(msg) + '\n'); } };

  child.stdout.on('data', (d) => {
    buffer += d.toString('utf8');
    let nl;
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line) continue;
      log('<', line);
      let msg;
      try { msg = JSON.parse(line); } catch (e) { continue; }
      if (msg.method && msg.id !== undefined) {
        // A request of the agent (permission): the answer goes back with its id
        Promise.resolve(handlers.request(msg.method, msg.params || {}))
          .then(result => write({ jsonrpc: '2.0', id: msg.id, result }))
          .catch(e => write({ jsonrpc: '2.0', id: msg.id, error: { code: -32603, message: String(e && e.message || e) } }));
      } else if (msg.method) {
        handlers.notification(msg.method, msg.params || {});
      } else if (waiting.has(msg.id)) {
        const w = waiting.get(msg.id);
        waiting.delete(msg.id);
        if (msg.error) w.reject(msg.error); else w.resolve(msg.result);
      }
    }
  });
  child.stderr.on('data', (d) => { errText = (errText + d.toString('utf8')).slice(-4000); });
  const fail = (message) => {
    closed = true;
    for (const w of waiting.values()) w.reject({ code: -1, message });
    waiting.clear();
  };
  child.on('close', (code) => fail(errText.trim().split('\n').slice(-3).join('\n') || `exit ${code}`));
  child.on('error', (e) => fail(e.message));
  child.stdin.on('error', () => {});

  return {
    agent, cwd, sessions: new Set(), capabilities: {},
    get closed() { return closed; },
    call: (method, params) => new Promise((resolve, reject) => {
      if (closed) return reject({ code: -1, message: 'closed' });
      const id = ++nextId;
      waiting.set(id, { resolve, reject });
      write({ jsonrpc: '2.0', id, method, params });
    }),
    notify: (method, params) => write({ jsonrpc: '2.0', method, params }),
    on: (kind, fn) => { handlers[kind] = fn; },
    kill: () => { closed = true; try { child.kill(); } catch (e) { /* already gone */ } },
  };
}

// The chat's side of the agents: one connection at a time, kept between messages
function createAcpChat({ send, toolNames, systemNote, clientVersion = '1.0.0' }) {
  let conn = null;
  let turn = null;   // { sessionId, text, tools: Map } while a reply is being written

  // "mcp__novelblocks__read_label", "read_label (novelblocks MCP Server)", "novelblocks_read_label"…
  // → the editor's tool, if it's one of them
  const editorTool = (call) => {
    const text = [call.title, call.toolCallId, call._meta && JSON.stringify(call._meta)].filter(Boolean).join(' ');
    return toolNames().find(n => new RegExp(`(^|[^a-z_]|novelblocks_+)${n}($|[^a-z_])`).test(text)) || '';
  };
  const toolInput = (call) => call.rawInput && typeof call.rawInput === 'object' ? call.rawInput : {};

  const flushText = () => {
    if (!turn || !turn.text.trim()) return;
    send({ type: 'assistant', message: { content: [{ type: 'text', text: turn.text }] } });
    turn.text = '';
  };

  function onNotification(method, params) {
    if (method !== 'session/update' || !turn || params.sessionId !== turn.sessionId || turn.loading) return;
    const u = params.update || {};
    if (u.sessionUpdate === 'agent_message_chunk' && u.content && u.content.type === 'text') {
      turn.text += u.content.text;
      send({ type: 'stream_event', event: { type: 'content_block_delta', delta: { type: 'text_delta', text: u.content.text } } });
    } else if (u.sessionUpdate === 'tool_call') {
      flushText();
      turn.tools.set(u.toolCallId, { tool: editorTool(u), title: u.title || '', input: toolInput(u), shown: false });
      showTool(u.toolCallId, u.status);
    } else if (u.sessionUpdate === 'tool_call_update') {
      const call = turn.tools.get(u.toolCallId);
      if (!call) return;
      // Some agents send what the tool gets (and its name) a moment later
      if (u.rawInput && typeof u.rawInput === 'object') call.input = { ...call.input, ...u.rawInput };
      if (!call.tool) call.tool = editorTool(u);
      if (u.title) call.title = u.title;
      showTool(u.toolCallId, u.status);
      if (u.status === 'completed' || u.status === 'failed') {
        send({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: u.toolCallId }] } });
      }
    }
  }

  // A tool shows in the chat once it's known what it works on
  function showTool(id, status) {
    const call = turn.tools.get(id);
    if (!call || call.shown) return;
    if (!Object.keys(call.input).length && !['in_progress', 'completed', 'failed'].includes(status)) return;
    call.shown = true;
    send({ type: 'assistant', message: { content: [{ type: 'tool_use', id,
      name: call.tool ? 'mcp__novelblocks__' + call.tool : 'nb-other', input: call.tool ? call.input : { title: call.title } }] } });
  }

  // Only the editor's tools may run (they ask the user themselves); anything else gets a no
  function onRequest(method, params) {
    if (method !== 'session/request_permission') throw new Error('Not supported by NovelBlocks');
    const call = params.toolCall || {};
    const known = turn && turn.tools.get(call.toolCallId);
    const allowed = !!(editorTool(call) || (known && known.tool));
    const options = params.options || [];
    const pick = options.find(o => o.kind === (allowed ? 'allow_once' : 'reject_once'))
      || options.find(o => allowed ? /^allow/.test(o.kind) : /^reject/.test(o.kind));
    return pick ? { outcome: { outcome: 'selected', optionId: pick.optionId } } : { outcome: { outcome: 'cancelled' } };
  }

  async function connect(agentId, cwd) {
    if (conn && !conn.closed && conn.agent === AGENTS[agentId] && conn.cwd === cwd) return conn;
    if (conn) conn.kill();
    conn = createAcpConnection(AGENTS[agentId], cwd);
    conn.on('notification', onNotification);
    conn.on('request', onRequest);
    try {
      const init = await conn.call('initialize', {
        protocolVersion: 1,
        clientCapabilities: { fs: { readTextFile: false, writeTextFile: false }, terminal: false },
        clientInfo: { name: 'novelblocks', title: 'NovelBlocks', version: clientVersion },
      });
      conn.capabilities = (init && init.agentCapabilities) || {};
    } catch (e) {
      // Not started: the next message tries again from the beginning
      close();
      throw e;
    }
    return conn;
  }

  const errorKind = (e) => {
    const m = String(e && e.message || '');
    if (/auth|login|sign in|credential|api key/i.test(m)) return 'login';
    return '';
  };

  // session: the agent's session to go on with; history: the conversation so far,
  // for a session that has to start again (an edited message, or one the agent lost)
  async function sendMessage(agentId, text, { session, history, cwd, mcp, images = [] }) {
    if (turn) return { ok: false, error: 'busy' };
    const agent = AGENTS[agentId];
    if (!agent || !agent.find()) return { ok: false, error: 'not-installed' };
    const mcpServers = [{ type: 'http', name: 'novelblocks', url: mcp.url, headers: [{ name: 'Authorization', value: `Bearer ${mcp.token}` }] }];
    turn = { sessionId: null, text: '', tools: new Map(), loading: false };
    (async () => {
      let sessionId = null, fresh = false;
      try {
        const c = await connect(agentId, cwd);
        if (session && c.sessions.has(session)) sessionId = session;
        else if (session && c.capabilities.loadSession) {
          // The earlier conversation comes back; its replay isn't drawn again
          turn.loading = true;
          turn.sessionId = session;
          try { await c.call('session/load', { sessionId: session, cwd, mcpServers }); sessionId = session; } catch (e) { /* a new one */ }
          turn.loading = false;
        }
        if (!sessionId) {
          const s = await c.call('session/new', { cwd, mcpServers });
          sessionId = s.sessionId;
          fresh = true;
        }
        c.sessions.add(sessionId);
        turn.sessionId = sessionId;
        // A new session gets the editor's note, and what was said before if there was something
        let prompt = text;
        if (fresh) {
          const before = (history || []).map(m => `${m.role === 'user' ? 'User' : 'You'}: ${m.text}`).join('\n\n').slice(-20000);
          prompt = `[${systemNote}]\n\n` + (before ? `[The conversation so far:\n${before}]\n\n` : '') + text;
        }
        // Pictures only go to an agent that says it takes them
        if (images.length && !(c.capabilities.promptCapabilities && c.capabilities.promptCapabilities.image)) {
          const e = new Error('no-images'); e.kind = 'no_images'; throw e;
        }
        await c.call('session/prompt', { sessionId, prompt: [...images.map(i => ({ type: 'image', mimeType: i.mime, data: i.data })), { type: 'text', text: prompt }] });
        flushText();
        send({ type: 'result', session_id: sessionId });
        turn = null;
        send({ type: 'nb-done', code: 0 });
      } catch (e) {
        flushText();
        turn = null;
        const kind = e && e.kind || errorKind(e);
        send({ type: 'nb-done', code: 1, kind, error: String(e && e.message || e) });
      }
    })();
    return { ok: true };
  }

  function stop() {
    if (!turn || !conn) return;
    if (turn.sessionId) conn.notify('session/cancel', { sessionId: turn.sessionId });
    // An agent that doesn't stop is closed (the reply ends with what there was)
    const stuck = turn;
    setTimeout(() => { if (turn === stuck) close(); }, 5000);
  }

  function close() { if (conn) conn.kill(); conn = null; turn = null; }

  return { sendMessage, stop, close, busy: () => !!turn };
}

module.exports = { AGENTS, hasNode, createAcpChat };
