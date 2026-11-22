// ═══════════════════════════════════════════════════════════
// NovelBlocks — The Claude chat panel. The messages come from the
// user's own Claude Code (claude-chat.js in main) and are drawn here
// as a chat in the app's style. Each project keeps its conversations
// in this computer (localStorage); any of them can be opened again
// and continued, since Claude Code resumes its session.
// ═══════════════════════════════════════════════════════════

let chatState = null;         // { installed, loggedIn, busy } from main
let chatMessages = [];        // [{ role: 'user'|'assistant'|'tool'|'error', text, tool }]
let chatDraft = null;         // the reply being written right now
let chatBusy = false;

// ── The project's conversations ──
// { current: id, list: [{ id, title, session, messages, updated }] }

const CHAT_MAX_CONVERSATIONS = 50;
let chatStore = { current: null, list: [] };
let chatConv = null;          // the open conversation
let chatShowHistory = false;  // the list of conversations instead of the messages

const chatKey = () => 'nbChats:' + (gamePath || '');
const newChatConversation = () => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: '', session: null, messages: [], updated: Date.now() });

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
  window.api.claudeChatResume(chatConv.session || null);
  if (!quiet) { saveChatHistory(); renderChat(); }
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
          <span class="chat-history-meta">${escHtml(when(c.updated))} · ${escHtml(chatQuestionCount(c))}</span>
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
  let notice = '';
  if (!s) notice = `<div class="chat-empty">…</div>`;
  else if (!s.installed) notice = `<div class="chat-setup">
      <div class="chat-setup-title">${icon('message', 18)}${escHtml(t('chat_needs_install_title'))}</div>
      <p>${escHtml(t('chat_needs_install'))}</p>
      <div class="chat-setup-actions">
        <button class="btn btn-primary btn-sm" onclick="window.api.claudeChatInstall()">${escHtml(t('chat_install'))}</button>
        <button class="btn btn-secondary btn-sm" onclick="refreshChatStatus()">${escHtml(t('chat_check_again'))}</button>
      </div></div>`;
  else if (!s.loggedIn) notice = `<div class="chat-setup">
      <div class="chat-setup-title">${icon('message', 18)}${escHtml(t('chat_needs_login_title'))}</div>
      <p>${escHtml(t('chat_needs_login'))}</p>
      <div class="chat-setup-actions">
        <button class="btn btn-primary btn-sm" onclick="window.api.claudeChatLogin()">${escHtml(t('chat_login'))}</button>
        <button class="btn btn-secondary btn-sm" onclick="refreshChatStatus()">${escHtml(t('chat_check_again'))}</button>
      </div></div>`;
  else if (!chatMessages.length && !chatDraft) notice = `<div class="chat-empty">
      <div class="chat-empty-title">${escHtml(t('chat_welcome_title'))}</div>
      <p>${escHtml(t('chat_welcome'))}</p>
      <div class="chat-suggestions">${['chat_suggest_1', 'chat_suggest_2', 'chat_suggest_3'].map(k =>
        `<button class="chat-suggestion" onclick="sendChat(${escHtml(JSON.stringify(t(k)))})">${escHtml(t(k))}</button>`).join('')}</div></div>`;

  const bubble = (m) => {
    if (m.role === 'user') return `<div class="chat-msg user"><div class="chat-bubble">${escHtml(m.text).replace(/\n/g, '<br>')}</div></div>`;
    if (m.role === 'tool') return `<div class="chat-tool">${icon(m.done ? 'check' : 'history', 13)}<span>${escHtml(m.text)}</span></div>`;
    if (m.role === 'error') return `<div class="chat-msg error"><div class="chat-bubble">${icon('alert', 14)}<span>${escHtml(m.text)}</span></div></div>`;
    return `<div class="chat-msg assistant"><div class="chat-avatar">${icon('message', 14)}</div><div class="chat-bubble">${chatMarkdown(m.text)}</div></div>`;
  };
  const draft = chatDraft !== null
    ? `<div class="chat-msg assistant"><div class="chat-avatar">${icon('message', 14)}</div><div class="chat-bubble">${chatDraft ? chatMarkdown(chatDraft) : '<span class="chat-typing"><i></i><i></i><i></i></span>'}</div></div>`
    : '';
  const stick = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
  box.innerHTML = chatShowHistory && s && s.installed && s.loggedIn ? chatHistoryHtml() : notice || chatMessages.map(bubble).join('') + draft;
  document.getElementById('chat-history-btn')?.classList.toggle('active', chatShowHistory);
  if (stick || chatBusy) box.scrollTop = box.scrollHeight;

  const ready = s && s.installed && s.loggedIn;
  const input = document.getElementById('chat-input');
  input.disabled = !ready || !gamePath;
  input.placeholder = t(gamePath ? 'chat_placeholder' : 'open_project_first');
  document.getElementById('chat-send').hidden = chatBusy;
  document.getElementById('chat-stop').hidden = !chatBusy;
  document.getElementById('chat-send').disabled = !ready || !gamePath;
}

// ── Talking ──

async function refreshChatStatus() {
  chatState = await window.api.claudeChatStatus();
  renderChat();
}

async function sendChat(text) {
  const input = document.getElementById('chat-input');
  const message = (text ?? input.value).trim();
  if (!message || chatBusy) return;
  chatShowHistory = false;
  if (!gamePath) { notify(t('open_project_first'), 'err'); return; }
  input.value = '';
  autosizeChatInput();
  chatMessages.push({ role: 'user', text: message });
  chatDraft = '';
  chatBusy = true;
  renderChat();
  const r = await window.api.claudeChatSend(message);
  if (!r.ok) {
    chatBusy = false;
    chatDraft = null;
    chatMessages.push({ role: 'error', text: t('chat_error_' + (r.error || 'launch').replace(/-/g, '_')) });
    renderChat();
  }
  saveChatHistory();
}

function stopChat() {
  window.api.claudeChatStop();
}

// The current conversation stays in the list; a new one starts
async function newChat() {
  if (chatBusy) return;
  if (chatMessages.length) saveChatHistory();
  await window.api.claudeChatNew();
  openChatConversation(null);
  document.getElementById('chat-input')?.focus();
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
    saveChatHistory(msg.session_id);
    return;
  }
  if (msg.type === 'nb-done') {
    chatBusy = false;
    chatDraft = null;
    if (msg.code && msg.code !== 0 && msg.error) chatMessages.push({ role: 'error', text: t('chat_error_process', msg.error) });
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

window.api.onClaudeChatEvent(onChatEvent);

let chatProject = null;
setInterval(() => {
  // A different project: its own conversation
  if (gamePath !== chatProject) {
    chatProject = gamePath;
    loadChatHistory();
    renderChat();
  }
}, 1000);
refreshChatStatus();
