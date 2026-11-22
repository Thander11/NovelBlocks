// ═══════════════════════════════════════════════════════════
// NovelBlocks — The Claude chat panel. The messages come from the
// user's own Claude Code (claude-chat.js in main) and are drawn here
// as a chat in the app's style. The conversation of each project is
// kept in this computer (localStorage) and continues where it was.
// ═══════════════════════════════════════════════════════════

let chatState = null;         // { installed, loggedIn, busy } from main
let chatMessages = [];        // [{ role: 'user'|'assistant'|'tool'|'error', text, tool }]
let chatDraft = null;         // the reply being written right now
let chatBusy = false;

const chatKey = () => 'nbChat:' + (gamePath || '');

function loadChatHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(chatKey()) || 'null');
    chatMessages = saved?.messages || [];
    window.api.claudeChatResume(saved?.session || null);
  } catch (e) { chatMessages = []; }
}

function saveChatHistory(session) {
  try {
    const prev = JSON.parse(localStorage.getItem(chatKey()) || '{}');
    localStorage.setItem(chatKey(), JSON.stringify({ messages: chatMessages.slice(-200), session: session || prev.session || null }));
  } catch (e) { /* only a convenience */ }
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
  box.innerHTML = notice || chatMessages.map(bubble).join('') + draft;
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

async function newChat() {
  if (chatBusy) return;
  if (chatMessages.length && !await showConfirm(t('chat_confirm_new'))) return;
  await window.api.claudeChatNew();
  chatMessages = [];
  chatDraft = null;
  try { localStorage.removeItem(chatKey()); } catch (e) { /* nothing kept */ }
  renderChat();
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
