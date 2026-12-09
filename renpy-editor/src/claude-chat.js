// ═══════════════════════════════════════════════════════════
// NovelBlocks — The AI chat panel. The messages come from the
// user's own agent — Claude Code, Gemini CLI, OpenCode or Codex
// (claude-chat.js and acp-agents.js in main) — and are drawn here
// as a chat in the app's style. Each project keeps its conversations
// in this computer (localStorage); any of them can be opened again
// and continued. Every reply is a session of its own (--fork-session),
// so a message can be edited or sent again from where it was.
// ═══════════════════════════════════════════════════════════

let chatState = null;         // { installed, loggedIn, busy } from main
let chatMessages = [];        // [{ role: 'user'|'assistant'|'tool'|'error', text, tool }]
let chatDraft = null;         // the reply being written right now
let chatBusy = false;

// The agents the chat can use, each with the user's own install and account
const CHAT_AGENTS = { claude: 'Claude', gemini: 'Gemini', opencode: 'OpenCode', codex: 'Codex' };
let chatAgent = 'claude';     // the one new conversations use
try { if (CHAT_AGENTS[localStorage.getItem('nbChatAgent')]) chatAgent = localStorage.getItem('nbChatAgent'); } catch (e) { /* default */ }
const currentAgent = () => (chatConv && CHAT_AGENTS[chatConv.agent]) ? chatConv.agent : chatAgent;
const agentName = () => CHAT_AGENTS[currentAgent()];
// The program each one is, for installing it
const CHAT_PROGRAMS = { claude: 'Claude Code', gemini: 'Gemini CLI', opencode: 'OpenCode', codex: 'Codex' };
const agentProgram = () => CHAT_PROGRAMS[currentAgent()];

// ── The project's conversations ──
// { current: id, list: [{ id, title, session, messages, updated }] }

const CHAT_MAX_CONVERSATIONS = 50;
let chatStore = { current: null, list: [] };
let chatConv = null;          // the open conversation
let chatShowHistory = false;  // the list of conversations instead of the messages

const chatKey = () => 'nbChats:' + (gamePath || '');
const newChatConversation = () => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: '', agent: chatAgent, session: null, messages: [], updated: Date.now() });

function loadChatHistory() {
  try {
    chatStore = JSON.parse(localStorage.getItem(chatKey()) || 'null') || { current: null, list: [] };
    // The single conversation of the first version of the chat
    const old = JSON.parse(localStorage.getItem('nbChat:' + (gamePath || '')) || 'null');
    if (old && old.messages && old.messages.length) {
      const conv = { ...newChatConversation(), session: old.session || null, messages: old.messages };
      conv.title = chatTitle(conv);
      chatStore.list.unshift(conv);
      chatStore.current = conv.id;
      localStorage.removeItem('nbChat:' + (gamePath || ''));
    }
  } catch (e) { chatStore = { current: null, list: [] }; }
  openChatConversation(chatStore.current, true);
}

const chatTitle = (conv) => {
  const first = conv.messages.find(m => m.role === 'user');
  return first ? first.text.replace(/\s+/g, ' ').slice(0, 70) : '';
};

function saveChatHistory(session) {
  if (!chatConv) return;
  chatConv.messages = chatMessages.slice(-200);
  if (session) chatConv.session = session;
  chatConv.title = chatTitle(chatConv);
  chatConv.updated = Date.now();
  // Only conversations with something in them are kept
  if (chatConv.messages.length && !chatStore.list.includes(chatConv)) chatStore.list.unshift(chatConv);
  chatStore.list.sort((a, b) => b.updated - a.updated);
  chatStore.list = chatStore.list.slice(0, CHAT_MAX_CONVERSATIONS);
  chatStore.current = chatConv.id;
  try { localStorage.setItem(chatKey(), JSON.stringify(chatStore)); } catch (e) { /* only a convenience */ }
}

// Opens a conversation of the list (or a new one): Claude Code goes on with its session
function openChatConversation(id, quiet) {
  if (chatBusy) return;
  chatConv = chatStore.list.find(c => c.id === id) || newChatConversation();
  chatMessages = chatConv.messages.slice();
  chatDraft = null;
  chatShowHistory = false;
  chatEditing = -1;
  if (!quiet) { saveChatHistory(); renderChat(); }
  // Each conversation goes on with the agent it was started with
  if (chatState && chatState.agent !== currentAgent()) refreshChatStatus();
}

// Another agent: an empty conversation takes it, one with messages stays with its own
function setChatAgent(id) {
  if (!CHAT_AGENTS[id] || chatBusy) { renderChatOptions(); return; }
  chatAgent = id;
  try { localStorage.setItem('nbChatAgent', id); } catch (e) { /* only a preference */ }
  if (chatConv && chatMessages.length && chatConv.agent !== id) openChatConversation(null);
  else if (chatConv) chatConv.agent = id;
  refreshChatStatus();
}

async function deleteChatConversation(id) {
  const conv = chatStore.list.find(c => c.id === id);
  if (!conv || !await showConfirm(t('chat_confirm_delete', conv.title || t('chat_untitled')), { danger: true })) return;
  chatStore.list = chatStore.list.filter(c => c !== conv);
  if (chatConv === conv) openChatConversation(null, true);
  try { localStorage.setItem(chatKey(), JSON.stringify(chatStore)); } catch (e) { /* only a convenience */ }
  renderChat();
}

function toggleChatHistory(show = !chatShowHistory) {
  chatShowHistory = show;
  renderChat();
}

const chatQuestionCount = (c) => {
  const n = c.messages.filter(m => m.role === 'user').length;
  return n === 1 ? t('chat_messages_one') : t('chat_messages_count', n);
};

function chatHistoryHtml() {
  if (!chatStore.list.length) return `<div class="chat-empty"><p>${escHtml(t('chat_history_empty'))}</p></div>`;
  const when = (ms) => new Date(ms).toLocaleString(currentLang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return `<div class="chat-history-title">${escHtml(t('chat_history'))}</div>
    <ul class="chat-history">${chatStore.list.map(c => `
      <li class="chat-history-item${c === chatConv ? ' current' : ''}">
        <button class="chat-history-open" onclick="openChatConversation('${c.id}')">
          <span class="chat-history-name">${escHtml(c.title || t('chat_untitled'))}</span>
          <span class="chat-history-meta">${escHtml(CHAT_AGENTS[c.agent] || 'Claude')} · ${escHtml(when(c.updated))} · ${escHtml(chatQuestionCount(c))}</span>
        </button>
        <button class="chat-history-delete" onclick="deleteChatConversation('${c.id}')" title="${escHtml(t('btn_delete'))}" aria-label="${escHtml(t('btn_delete'))}">${icon('trash', 14)}</button>
      </li>`).join('')}</ul>`;
}

// ── Drawing ──

// A small, safe subset of Markdown: code blocks, inline code, bold, italics, lists, paragraphs
function chatMarkdown(text) {
  const blocks = String(text || '').split(/```/);
  return blocks.map((part, i) => {
    if (i % 2) return `<pre class="chat-code">${escHtml(part.replace(/^[\w-]*\n/, ''))}</pre>`;
    return part.split(/\n{2,}/).map(par => {
      const lines = par.split('\n');
      const inline = (s) => escHtml(s)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
      // A table: | a | b | rows, the second one made of dashes
      if (lines.length >= 2 && lines.every(l => /^\s*\|.*\|\s*$/.test(l)) && /^[\s|:-]+$/.test(lines[1])) {
        const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
        return `<div class="chat-table"><table><thead><tr>${cells(lines[0]).map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${
          lines.slice(2).map(l => `<tr>${cells(l).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      }
      if (lines.every(l => /^\s*([-*]|\d+\.)\s+/.test(l) || !l.trim())) {
        const ordered = /^\s*\d+\./.test(lines[0]);
        const items = lines.filter(l => l.trim()).map(l => `<li>${inline(l.replace(/^\s*([-*]|\d+\.)\s+/, ''))}</li>`).join('');
        return ordered ? `<ol>${items}</ol>` : `<ul>${items}</ul>`;
      }
      if (/^#{1,4}\s/.test(lines[0])) return `<p><strong>${inline(lines[0].replace(/^#+\s*/, ''))}</strong>${lines.slice(1).map(l => '<br>' + inline(l)).join('')}</p>`;
      return par.trim() ? `<p>${lines.map(inline).join('<br>')}</p>` : '';
    }).join('');
  }).join('');
}

// "mcp__novelblocks__read_label" → the editor's own words for it
function chatToolLabel(name, input) {
  // Something of the agent's own (another agent's tools): its own title
  if (name === 'nb-other') return input && input.title ? t('chat_tool_generic', input.title) : null;
  if (!/^mcp__novelblocks__/.test(name || '')) return null;
  const tool = name.replace(/^mcp__novelblocks__/, '');
  const target = input && (input.label || input.name || input.variable || input.file || input.image || '');
  for (const key of ['chat_tool_' + tool, 'claude_tool_' + tool]) if (t(key) !== key) return t(key, target);
  return t('chat_tool_generic', tool);
}

function renderChat() {
  const box = document.getElementById('chat-messages');
  if (!box) return;
  const s = chatState;
  const agent = currentAgent(), name = agentName(), program = agentProgram();
  const agentKey = (k) => agent === 'claude' ? k : k + '_' + agent;
  let notice = '';
  if (!s || s.agent !== agent) notice = `<div class="chat-empty">…</div>`;
  else if (!s.installed && s.node === false) notice = `<div class="chat-setup">
      <div class="chat-setup-title">${icon('message', 18)}${escHtml(t('chat_needs_install_title', program))}</div>
      <p>${escHtml(t('chat_needs_node', program))}</p>
      <div class="chat-setup-actions">
        <button class="btn btn-primary btn-sm" onclick="window.api.claudeChatInstall('${agent}')">${escHtml(t('chat_get_node'))}</button>
        <button class="btn btn-secondary btn-sm" onclick="refreshChatStatus()">${escHtml(t('chat_check_again'))}</button>
      </div></div>`;
  else if (!s.installed) notice = `<div class="chat-setup">
      <div class="chat-setup-title">${icon('message', 18)}${escHtml(t('chat_needs_install_title', program))}</div>
      <p>${escHtml(t(agentKey('chat_needs_install')))}</p>
      <div class="chat-setup-actions">
        <button class="btn btn-primary btn-sm" onclick="window.api.claudeChatInstall('${agent}')">${escHtml(t('chat_install', program))}</button>
        <button class="btn btn-secondary btn-sm" onclick="refreshChatStatus()">${escHtml(t('chat_check_again'))}</button>
      </div></div>`;
  else if (!s.loggedIn) notice = `<div class="chat-setup">
      <div class="chat-setup-title">${icon('message', 18)}${escHtml(t('chat_needs_login_title', name))}</div>
      <p>${escHtml(t(agentKey('chat_needs_login')))}</p>
      <div class="chat-setup-actions">
        <button class="btn btn-primary btn-sm" onclick="window.api.claudeChatLogin('${agent}')">${escHtml(t('chat_login'))}</button>
        <button class="btn btn-secondary btn-sm" onclick="refreshChatStatus()">${escHtml(t('chat_check_again'))}</button>
      </div></div>`;
  else if (!chatMessages.length && !chatDraft) notice = `<div class="chat-empty">
      <div class="chat-empty-title">${escHtml(t('chat_welcome_title', name))}</div>
      <p>${escHtml(t('chat_welcome'))}</p>
      <div class="chat-suggestions">${['chat_suggest_1', 'chat_suggest_2', 'chat_suggest_3'].map(k =>
        `<button class="chat-suggestion" onclick="sendChat(${escHtml(JSON.stringify(t(k)))})">${escHtml(t(k))}</button>`).join('')}</div></div>`;

  const act = (fn, iconName, key) => `<button class="chat-act" onclick="${fn}" title="${escHtml(t(key))}" aria-label="${escHtml(t(key))}">${icon(iconName, 13)}</button>`;
  const bubble = (m, i) => {
    if (m.role === 'user') {
      if (i === chatEditing) return `<div class="chat-msg user editing"><div class="chat-bubble chat-edit">
          <textarea id="chat-edit-text" rows="3" onkeydown="onChatEditKey(event, ${i})">${escHtml(m.text)}</textarea>
          <div class="chat-edit-actions">
            <button class="btn btn-secondary btn-sm" onclick="chatEditing = -1; renderChat()">${escHtml(t('cancel'))}</button>
            <button class="btn btn-primary btn-sm" onclick="sendChat(document.getElementById('chat-edit-text').value, ${i})">${escHtml(t('chat_edit_send'))}</button>
          </div></div></div>`;
      return `<div class="chat-msg user"><div class="chat-acts">${chatBusy ? '' : act(`editChatMessage(${i})`, 'edit', 'chat_edit')}</div>
        <div class="chat-bubble">${m.scene ? `<span class="chat-scene-chip">${icon('scenes', 11)}${escHtml(m.scene)}</span>` : ''}${(m.images || []).length ? `<div class="chat-bubble-images">${m.images.map(src => /^data:image\//.test(src) ? `<img src="${src}" alt="">` : '').join('')}</div>` : ''}${escHtml(m.text).replace(/\n/g, '<br>')}</div></div>`;
    }
    if (m.role === 'tool') return `<div class="chat-tool">${icon(m.done ? 'check' : 'history', 13)}<span>${escHtml(m.text)}</span></div>`;
    if (m.role === 'error') return `<div class="chat-msg error"><div class="chat-bubble">${icon('alert', 14)}<span>${escHtml(m.text)}</span>
        ${m.retry !== false && !chatBusy ? `<button class="btn btn-secondary btn-sm chat-retry" onclick="retryChat()">${escHtml(t('chat_retry'))}</button>` : ''}</div></div>`;
    if (m.role === 'permission') return `<div class="chat-card permission ${m.state}">
        <div class="chat-card-title">${icon('alert', 14)}${escHtml(t('chat_permission_title', name))}</div>
        <div class="chat-card-text">${escHtml(m.text)}</div>
        ${m.detail ? `<pre class="chat-card-detail">${escHtml(m.detail)}</pre>` : ''}
        ${m.state === 'pending'
          ? `<div class="chat-card-actions"><button class="btn btn-secondary btn-sm" onclick="answerChatPermission('${m.id}', false)">${escHtml(t('chat_deny'))}</button>
             <button class="btn btn-primary btn-sm" onclick="answerChatPermission('${m.id}', true)">${escHtml(t('chat_allow'))}</button></div>`
          : `<div class="chat-card-state">${icon(m.state === 'allowed' ? 'check' : 'close', 12)}${escHtml(t(m.state === 'allowed' ? 'chat_allowed' : 'chat_denied'))}</div>`}
      </div>`;
    if (m.role === 'changes') return `<div class="chat-card changes">
        <div class="chat-card-title">${icon('history', 14)}${escHtml(t('chat_changes_title'))}</div>
        ${m.items.map(it => `<div class="chat-change${it.undone ? ' undone' : ''}">
          <div class="chat-change-row"><span class="chat-change-text">${escHtml(it.text)}</span>
            <button class="btn btn-secondary btn-sm" onclick="toggleChatDiff('${it.id}')">${escHtml(t(chatDiffs[it.id]?.open ? 'chat_hide_changes' : 'chat_view_changes'))}</button>
            ${it.undone ? `<span class="chat-change-undone">${escHtml(t('chat_undone_badge'))}</span>`
              : `<button class="btn btn-secondary btn-sm" onclick="undoChatChange('${it.id}')">${icon('undo', 12)}${escHtml(t('chat_undo'))}</button>`}</div>
          ${chatDiffs[it.id]?.open ? chatDiffs[it.id].html : ''}</div>`).join('')}
      </div>`;
    return `<div class="chat-msg assistant"><div class="chat-avatar">${icon('message', 14)}</div><div class="chat-bubble">${chatMarkdown(m.text)}</div>
      <div class="chat-acts">${act(`copyChatMessage(${i})`, 'copy', 'chat_copy')}</div></div>`;
  };
  const draft = chatDraft !== null
    ? `<div class="chat-msg assistant"><div class="chat-avatar">${icon('message', 14)}</div><div class="chat-bubble">${chatDraft ? chatMarkdown(chatDraft) : '<span class="chat-typing"><i></i><i></i><i></i></span>'}</div></div>`
    : '';
  const stick = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
  box.innerHTML = chatShowHistory ? chatHistoryHtml() : notice || chatMessages.map(bubble).join('') + draft;
  renderChatOptions();
  document.getElementById('chat-history-btn')?.classList.toggle('active', chatShowHistory);
  if (stick || chatBusy) box.scrollTop = box.scrollHeight;

  const ready = s && s.agent === agent && s.installed && s.loggedIn;
  const input = document.getElementById('chat-input');
  input.disabled = !ready || !gamePath;
  input.placeholder = gamePath ? t('chat_placeholder', name) : t('open_project_first');
  document.getElementById('chat-send').hidden = chatBusy;
  document.getElementById('chat-stop').hidden = !chatBusy;
  document.getElementById('chat-send').disabled = !ready || !gamePath;
}

// ── Talking ──

let chatAsk = true;           // "Ask before changing": each change of the novel waits for a yes
let chatAttach = true;        // the open scene goes with each message
let chatEditing = -1;         // the user message being edited
let chatTurnChanges = [];     // what Claude changed during the current reply
const chatDiffs = {};         // change id → its before/after, once loaded
try {
  chatAsk = localStorage.getItem('nbChatAsk') !== '0';
  chatAttach = localStorage.getItem('nbChatAttach') !== '0';
} catch (e) { /* defaults */ }

async function refreshChatStatus() {
  const agent = currentAgent();
  const s = await window.api.claudeChatStatus(agent);
  if (agent !== currentAgent()) return;   // another agent was chosen meanwhile
  chatState = { ...s, agent };
  renderChat();
}

function setChatAsk(on) {
  chatAsk = !!on;
  try { localStorage.setItem('nbChatAsk', chatAsk ? '1' : '0'); } catch (e) { /* only a preference */ }
}

function toggleChatAttach() {
  chatAttach = !chatAttach;
  try { localStorage.setItem('nbChatAttach', chatAttach ? '1' : '0'); } catch (e) { /* only a preference */ }
  renderChatOptions();
}

// The scene open in the editor, to go with the message: its label and its code
function openSceneForChat() {
  if (!blocks.length) return null;
  const label = document.getElementById('target-label')?.value || '';
  const code = codePreviewHasManual ? codePreviewManualText : generateCode(blocks);
  return { label, file: activeRpyFile, code: code.slice(0, 12000), cut: code.length > 12000, unsaved: hasUnsavedBlocks() };
}

function sceneContext(scene) {
  return `[NovelBlocks: the user has this scene open in the editor — ${scene.label ? `label "${scene.label}"` : 'a new scene'} in ${scene.file}${scene.unsaved ? ', with unsaved changes' : ''}. Its blocks as Ren'Py code:\n\`\`\`renpy\n${scene.code}\n\`\`\`${scene.cut ? '\n(Only its beginning: the scene is longer. Read it with the novelblocks tools if you need the rest.)' : ''}]\n\n`;
}

// Sends a message. from: the index of an earlier message to send again from (edit or retry):
// the conversation goes back to that point and goes on from there
async function sendChat(text, from) {
  const input = document.getElementById('chat-input');
  // The pictures added below go with a message written there (not with a retry or an edit)
  const images = text === undefined ? chatImages.slice() : [];
  let message = String(text ?? input.value).trim();
  if ((!message && !images.length) || chatBusy) return;
  if (!message) message = t('chat_image_default');
  if (!gamePath) { notify(t('open_project_first'), 'err'); return; }
  chatShowHistory = false;
  chatEditing = -1;
  const agent = currentAgent();
  chatConv.agent = agent;
  let base = chatConv.session;
  if (from !== undefined && chatMessages[from]) {
    // Claude Code goes back to that reply's session; the other agents start a new
    // one that is told what was said before that message
    base = agent === 'claude' ? chatMessages[from].base || null : null;
    chatMessages = chatMessages.slice(0, from);
  }
  const history = chatMessages.filter(m => (m.role === 'user' || m.role === 'assistant') && m.text).map(m => ({ role: m.role, text: m.text }));
  if (text === undefined) { input.value = ''; autosizeChatInput(); }
  const scene = chatAttach ? openSceneForChat() : null;
  chatMessages.push({ role: 'user', text: message, base, scene: scene ? (scene.label || t('chat_new_scene')) : null, images: images.length ? images.map(i => i.thumb) : undefined });
  if (images.length) { chatImages = []; renderChatImages(); }
  chatDraft = '';
  chatBusy = true;
  chatTurnChanges = [];
  renderChat();
  const r = await window.api.claudeChatSend((scene ? sceneContext(scene) : '') + message, { agent, session: base, ask: chatAsk, history, images: images.map(i => ({ mime: i.mime, data: i.data })) });
  if (!r.ok) {
    chatBusy = false;
    chatDraft = null;
    chatMessages.push({ role: 'error', text: t('chat_error_' + (r.error || 'launch').replace(/-/g, '_'), r.error === 'busy' ? agentName() : agentProgram()), retry: true });
    renderChat();
  }
  saveChatHistory();
}

function stopChat() {
  // A change waiting for a yes gets a no
  for (const m of chatMessages) if (m.role === 'permission' && m.state === 'pending') answerChatPermission(m.id, false);
  window.api.claudeChatStop();
}

function retryChat() {
  if (chatBusy) return;
  for (let i = chatMessages.length - 1; i >= 0; i--) {
    if (chatMessages[i].role === 'user') { sendChat(chatMessages[i].text, i); return; }
  }
}

function editChatMessage(i) {
  if (chatBusy) return;
  chatEditing = i;
  renderChat();
  const box = document.getElementById('chat-edit-text');
  if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
}

function onChatEditKey(e, i) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendChat(e.target.value, i); }
  else if (e.key === 'Escape') { e.preventDefault(); chatEditing = -1; renderChat(); }
}

async function copyChatMessage(i) {
  try { await navigator.clipboard.writeText(chatMessages[i].text); notify(t('chat_copied'), 'ok'); } catch (e) { /* not copied */ }
}

// The current conversation stays in the list; a new one starts
async function newChat() {
  if (chatBusy) return;
  if (chatMessages.length) saveChatHistory();
  openChatConversation(null);
  document.getElementById('chat-input')?.focus();
}

// ── Asking before a change ──

function onChatPermission(req) {
  const input = req.input || {};
  const detail = input.code || input.content || input.text || input.new_text || '';
  chatMessages.push({
    role: 'permission', id: req.id, state: 'pending',
    text: chatToolLabel(req.tool, input) || req.tool,
    detail: String(detail).slice(0, 1500)
  });
  chatDraft = '';
  renderChat();
}

function answerChatPermission(id, allow) {
  const m = chatMessages.find(x => x.role === 'permission' && x.id === id);
  if (!m || m.state !== 'pending') return;
  m.state = allow ? 'allowed' : 'denied';
  window.api.claudeChatPermissionAnswer(id, allow);
  renderChat();
}

// ── What Claude changed, with before/after and undo ──

function onChatChange(entry) {
  // An undo updates the change wherever it's shown
  for (const m of chatMessages) {
    if (m.role !== 'changes') continue;
    const item = m.items.find(x => x.id === entry.id);
    if (item) item.undone = !!entry.undone;
  }
  if (chatBusy && !entry.undone && !chatTurnChanges.some(x => x.id === entry.id)) {
    chatTurnChanges.push({ id: entry.id, text: t('claude_tool_' + entry.tool, entry.target || '') });
  }
  renderChat();
}

// Before/after of a file: the lines that changed, with a few around them
function chatDiffHtml(before, after) {
  const a = before.split(/\r?\n/), b = after.split(/\r?\n/);
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let q = 0;
  while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
  const removed = a.slice(p, a.length - q), added = b.slice(p, b.length - q);
  const ctx = 3, max = 300;
  const line = (cls, s) => `<span class="diff-${cls}">${escHtml(s) || ' '}</span>`;
  const out = [
    ...a.slice(Math.max(0, p - ctx), p).map(s => line('ctx', s)),
    ...removed.slice(0, max).map(s => line('del', s)),
    ...added.slice(0, max).map(s => line('add', s)),
    ...b.slice(b.length - q, b.length - q + ctx).map(s => line('ctx', s)),
  ];
  const cut = removed.length > max || added.length > max ? `<span class="diff-more">${escHtml(t('chat_diff_cut'))}</span>` : '';
  return `<pre class="chat-diff">${out.join('')}${cut}</pre>`;
}

async function toggleChatDiff(id) {
  if (chatDiffs[id]) { chatDiffs[id].open = !chatDiffs[id].open; renderChat(); return; }
  const c = await window.api.claudeChangeContents(id);
  if (!c) return;
  chatDiffs[id] = { open: true, html: c.files.map(f => `<div class="chat-diff-file">${escHtml(f.path)}${f.before ? '' : ` · ${escHtml(t('chat_new_file'))}`}</div>${chatDiffHtml(f.before, f.after)}`).join('') };
  renderChat();
}

async function undoChatChange(id) {
  let r = await window.api.claudeUndoChange(id, false);
  if (!r.ok && r.error === 'changed-later') {
    if (!await showConfirm(t('chat_undo_changed_later', (r.files || []).join(', ')), { type: 'warning' })) return;
    r = await window.api.claudeUndoChange(id, true);
  }
  if (!r.ok) { notify(t('chat_undo_failed'), 'err'); return; }
  delete chatDiffs[id];
  notify(t('chat_undone'), 'ok');
  if (gamePath) loadProjectData().then(() => { renderAssetBrowser(); renderBlocks(); updateCodePreview(); });
}

// ── Drawing the options under the box ──

function renderChatOptions() {
  const attach = document.getElementById('chat-attach');
  if (attach) {
    // Only the scene's name here (its code is made when a message goes)
    const has = blocks.length > 0;
    const label = document.getElementById('target-label')?.value || '';
    attach.classList.toggle('on', chatAttach && has);
    attach.setAttribute('aria-pressed', String(chatAttach && has));
    attach.querySelector('span:last-child').textContent = has
      ? t(chatAttach ? 'chat_attach_scene' : 'chat_attach_off', label || t('chat_new_scene'))
      : t('chat_attach_none');
    attach.title = t('chat_attach_hint');
  }
  const ask = document.getElementById('chat-ask');
  if (ask) ask.checked = chatAsk;
  const pick = document.getElementById('chat-agent');
  if (pick) {
    if (pick.value !== currentAgent()) pick.value = currentAgent();
    pick.disabled = chatBusy;
    pick.title = t('chat_agent_' + currentAgent());
  }
}

// What Claude Code sends while it works
function onChatEvent(msg) {
  if (msg.type === 'stream_event') {
    const ev = msg.event || {};
    if (ev.type === 'content_block_delta' && ev.delta && ev.delta.type === 'text_delta') {
      chatDraft = (chatDraft || '') + ev.delta.text;
      renderChat();
    }
    return;
  }
  if (msg.type === 'assistant' && msg.message) {
    // A finished part of the reply: its text, and the tools it uses
    for (const block of msg.message.content || []) {
      if (block.type === 'text' && block.text.trim()) chatMessages.push({ role: 'assistant', text: block.text });
      const label = block.type === 'tool_use' ? chatToolLabel(block.name, block.input) : null;
      if (label) chatMessages.push({ role: 'tool', id: block.id, text: label });
    }
    chatDraft = '';
    renderChat();
    return;
  }
  if (msg.type === 'user' && msg.message) {
    for (const block of msg.message.content || []) {
      if (block.type !== 'tool_result') continue;
      const tool = chatMessages.find(m => m.role === 'tool' && m.id === block.tool_use_id);
      if (tool) tool.done = true;
    }
    renderChat();
    return;
  }
  if (msg.type === 'result') {
    if (msg.is_error && msg.result) chatMessages.push({ role: 'error', text: String(msg.result) });
    if (msg.session_id) chatConv.session = msg.session_id;
    saveChatHistory(msg.session_id);
    return;
  }
  if (msg.type === 'nb-done') {
    chatBusy = false;
    chatDraft = null;
    if (msg.kind === 'no_images') chatMessages.push({ role: 'error', text: t('chat_error_no_images', agentName()), retry: false });
    else if (msg.kind === 'login') {
      // The sign-in screen comes back, with its button
      chatMessages.push({ role: 'error', text: t('chat_error_login', agentName()), retry: true });
      if (chatState) chatState.loggedIn = false;
    }
    else if (msg.code && msg.code !== 0 && msg.error) chatMessages.push({ role: 'error', text: t('chat_error_process', agentProgram(), msg.error), retry: true });
    // What this reply changed, to see it and undo it here
    if (chatTurnChanges.length) chatMessages.push({ role: 'changes', items: chatTurnChanges });
    chatTurnChanges = [];
    for (const m of chatMessages) if (m.role === 'permission' && m.state === 'pending') m.state = 'denied';
    saveChatHistory();
    renderChat();
    // Whatever Claude changed shows in the editor
    if (gamePath) { loadProjectData().then(() => { renderAssetBrowser(); renderBlocks(); updateCodePreview(); }); }
  }
}

function autosizeChatInput() {
  const input = document.getElementById('chat-input');
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 160) + 'px';
}

function onChatInputKey(e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendChat(); }
}

// The panel opens from the sidebar; each project has its own conversation
function openClaudeChat() {
  if (typeof showDockPanel === 'function' && dock) showDockPanel('claude', 'right');
  refreshChatStatus();
  setTimeout(() => document.getElementById('chat-input')?.focus(), 100);
}

// ── Pictures for the AI: pasted, dropped on the chat or chosen; they go with the next message ──
let chatImages = [];                // [{ mime, data (base64), thumb (small data URL) }]
const CHAT_IMAGE_SIDE = 1568;       // longest side the models work with; bigger ones are made smaller
const CHAT_IMAGES_MAX = 6;

const loadChatImage = (url) => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = url; });
const readAsDataUrl = (file) => new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(file); });
function drawScaled(img, side, mime, quality) {
  const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * k));
  c.height = Math.max(1, Math.round(img.naturalHeight * k));
  const ctx = c.getContext('2d');
  if (mime === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL(mime, quality);
}

async function addChatImageFile(file) {
  if (!file || !/^image\/(png|jpeg|gif|webp)$/i.test(file.type)) { notify(t('chat_image_bad'), 'err'); return; }
  if (chatImages.length >= CHAT_IMAGES_MAX) { notify(t('chat_image_too_many', CHAT_IMAGES_MAX), 'err'); return; }
  try {
    let url = await readAsDataUrl(file);
    const img = await loadChatImage(url);
    let mime = file.type.toLowerCase();
    // Big pictures are made smaller (PNG stays PNG if it's still light, else JPEG)
    if (Math.max(img.naturalWidth, img.naturalHeight) > CHAT_IMAGE_SIDE || file.size > 3.5e6) {
      url = drawScaled(img, CHAT_IMAGE_SIDE, mime === 'image/png' ? 'image/png' : 'image/jpeg', 0.9);
      if (url.length > 4.5e6) url = drawScaled(img, CHAT_IMAGE_SIDE, 'image/jpeg', 0.85);
      mime = /^data:(image\/\w+)/.exec(url)[1];
    }
    chatImages.push({ mime, data: url.slice(url.indexOf(',') + 1), thumb: drawScaled(img, 160, 'image/jpeg', 0.75) });
    renderChatImages();
  } catch (e) { notify(t('chat_image_bad'), 'err'); }
}

function renderChatImages() {
  const box = document.getElementById('chat-images');
  if (!box) return;
  box.hidden = !chatImages.length;
  box.innerHTML = chatImages.map((im, i) => `<div class="chat-image"><img src="${im.thumb}" alt="">
    <button type="button" onclick="removeChatImage(${i})" title="${escHtml(t('chat_image_remove'))}" aria-label="${escHtml(t('chat_image_remove'))}">${icon('close', 11)}</button></div>`).join('');
}
function removeChatImage(i) { chatImages.splice(i, 1); renderChatImages(); }
function pickChatImages() { document.getElementById('chat-image-input')?.click(); }
async function onChatImageFiles(input) {
  for (const f of [...input.files]) await addChatImageFile(f);
  input.value = '';
}

// Pasted in the box (Ctrl+V) or dropped on the chat
document.getElementById('chat-input')?.addEventListener('paste', async (e) => {
  const files = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith('image/'));
  if (!files.length) return;
  e.preventDefault();
  for (const f of files) await addChatImageFile(f);
});
{
  const panel = document.getElementById('claude-chat');
  panel?.addEventListener('dragover', (e) => { if ([...e.dataTransfer.items].some(i => i.kind === 'file')) { e.preventDefault(); panel.classList.add('chat-drop'); } });
  panel?.addEventListener('dragleave', (e) => { if (!panel.contains(e.relatedTarget)) panel.classList.remove('chat-drop'); });
  panel?.addEventListener('drop', async (e) => {
    const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
    panel.classList.remove('chat-drop');
    if (!files.length) return;
    e.preventDefault();
    for (const f of files) await addChatImageFile(f);
  });
}

// Another window asks the AI something (e.g. "Translate with AI" in Languages): it is sent
// now, or left in the box when a reply is still coming
window.api.onExternalChatPrompt?.((text) => {
  openClaudeChat();
  if (!chatBusy) sendChat(text);
  else { const input = document.getElementById('chat-input'); input.value = text; autosizeChatInput(); }
});

window.api.onClaudeChatEvent(onChatEvent);
window.api.onClaudeChatPermission(onChatPermission);
window.api.onClaudeChange(onChatChange);

let chatProject = null;
setInterval(() => {
  // A different project: its own conversation
  if (gamePath !== chatProject) {
    chatProject = gamePath;
    window.api.claudeChatReset();
    loadChatHistory();
    renderChat();
  }
  // The scene that would go with the message follows the editor
  renderChatOptions();
}, 1000);
refreshChatStatus();
