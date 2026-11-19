// ═══════════════════════════════════════════════════════════
// NovelBlocks — Keyboard shortcuts of the scene's blocks:
//   Ctrl+C / Ctrl+X  copy / cut the selected block
//   Ctrl+V           paste it right below the selected one
//   Ctrl+S           save the scene
//   Ctrl+Z / Ctrl+Y  undo / redo (also Ctrl+Shift+Z)
// Typing in a field or in the code keeps the usual shortcuts there.
// ═══════════════════════════════════════════════════════════

let blockClipboard = null;    // a copy of the copied block
const BLOCK_HISTORY_MAX = 100;
const blockHistory = { undo: [], redo: [], last: null, restoring: false };

// ── Undo / redo ──
// Every time the list is drawn, a change since the last time is one step back.

const blocksState = () => ({ json: JSON.stringify(blocks), sel: previewIndex });

function noteBlocksChange() {
  if (blockHistory.restoring) return;
  const now = blocksState();
  if (blockHistory.last === null) { blockHistory.last = now; return; }
  if (now.json === blockHistory.last.json) { blockHistory.last.sel = now.sel; return; }
  blockHistory.undo.push(blockHistory.last);
  if (blockHistory.undo.length > BLOCK_HISTORY_MAX) blockHistory.undo.shift();
  blockHistory.redo = [];
  blockHistory.last = now;
}

// A scene just opened starts with no history
function resetBlockHistory() {
  blockHistory.undo = [];
  blockHistory.redo = [];
  blockHistory.last = null;
}

function restoreBlocksState(state) {
  blockHistory.restoring = true;
  blocks = JSON.parse(state.json);
  previewIndex = Math.min(state.sel, blocks.length - 1);
  renderBlocks();
  updateCodePreview();
  blockHistory.restoring = false;
  blockHistory.last = blocksState();
  focusSelectedBlock();
}

function undoBlocks() {
  if (!blockHistory.undo.length) { notify(t('undo_nothing'), 'err'); return; }
  blockHistory.redo.push(blocksState());
  restoreBlocksState(blockHistory.undo.pop());
}

function redoBlocks() {
  if (!blockHistory.redo.length) { notify(t('redo_nothing'), 'err'); return; }
  blockHistory.undo.push(blocksState());
  restoreBlocksState(blockHistory.redo.pop());
}

// ── Copy, cut and paste ──

// The selected block: the one clicked, or the last one
function selectedBlockIndex() {
  return blocks.length ? previewBlockIndex() : -1;
}

function copyBlock(cut = false) {
  const i = selectedBlockIndex();
  if (i < 0) return;
  blockClipboard = JSON.parse(JSON.stringify(blocks[i]));
  // Its code also goes to the system clipboard, to paste it anywhere else
  try { navigator.clipboard.writeText(generateCode([blocks[i]]).replace(/^ {4}/gm, '')); } catch (e) { /* only the editor's copy */ }
  if (cut) {
    blocks.splice(i, 1);
    previewIndex = Math.min(i, blocks.length - 1);
    renderBlocks(); updateCodePreview();
    focusSelectedBlock();
  }
  notify(t(cut ? 'block_cut' : 'block_copied', t(blockMeta(blockClipboard).labelKey)), 'ok');
}

// Pastes at `at`, or right below the selected block (before a final "return")
function pasteBlock(at) {
  if (!blockClipboard) { notify(t('paste_nothing'), 'err'); return; }
  closeInsertMenu();
  const clone = JSON.parse(JSON.stringify(blockClipboard));
  if (clone.type === 'checkpoint') clone.name = uniqueCheckpointName(clone.name);
  if (at === undefined) {
    const i = selectedBlockIndex();
    const isReturn = (b) => b && b.type === 'custom' && (b.code || '').trim() === 'return';
    at = i < 0 ? 0 : isReturn(blocks[i]) ? i : i + 1;
  }
  blocks.splice(at, 0, clone);
  previewIndex = at;
  renderBlocks(); updateCodePreview();
  focusSelectedBlock();
}

function focusSelectedBlock() {
  const el = document.getElementById('block-' + previewBlockIndex());
  if (el) { el.scrollIntoView({ block: 'nearest' }); el.focus({ preventScroll: true }); }
}

// ── The keys ──

// Shortcuts only work in the scene's block list: not while typing, nor with a
// window or another screen open on top
function blockShortcutsActive(e) {
  const target = e.target;
  if (target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return false;
  if (document.querySelector('#modal-overlay.open, .app-overlay.open, .app-dialog-overlay, #insert-menu')) return false;
  if (document.querySelector('#manual-screen.open, #map-overlay.open, #editor-host.open')) return false;
  const builder = document.getElementById('panel-builder');
  return !!builder && builder.offsetParent !== null && !!gamePath;
}

document.addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
  const key = e.key.toLowerCase();
  if (!['c', 'x', 'v', 's', 'z', 'y'].includes(key)) return;
  if (!blockShortcutsActive(e)) return;
  // Text selected on the page is copied as text, as usual
  if ((key === 'c' || key === 'x') && String(window.getSelection())) return;
  e.preventDefault();
  if (key === 'c') copyBlock();
  else if (key === 'x') copyBlock(true);
  else if (key === 'v') pasteBlock();
  else if (key === 's') appendToScript();
  else if (key === 'z' && !e.shiftKey) undoBlocks();
  else if (key === 'y' || (key === 'z' && e.shiftKey)) redoBlocks();
});
