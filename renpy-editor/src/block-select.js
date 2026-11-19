// ═══════════════════════════════════════════════════════════
// NovelBlocks — Selecting several blocks at once:
//   Ctrl+click   adds or removes a block
//   Shift+click  selects from the last block clicked to this one
//   Shift+↑/↓    extends the selection   ·   Ctrl+A  all   ·   Esc  none
// A bar above the list copies, cuts, duplicates or deletes them; the
// keyboard shortcuts (src/block-shortcuts.js) work on all of them too.
// ═══════════════════════════════════════════════════════════

const multiSel = new Set();   // indices of the selected blocks (empty: only previewIndex)

// The selected blocks, in order: several, or the one selected
function selectedIndices() {
  if (multiSel.size) return [...multiSel].filter(i => i < blocks.length).sort((a, b) => a - b);
  return blocks.length ? [previewBlockIndex()] : [];
}

function clearMultiSelection() {
  if (!multiSel.size) return;
  multiSel.clear();
  renderBlocks();
}

// Several selected: a click selects again, Ctrl adds or removes, Shift selects a range
function onBlockClick(e, i) {
  if (e.ctrlKey || e.metaKey) {
    if (!multiSel.size) multiSel.add(previewBlockIndex());
    if (multiSel.has(i) && multiSel.size > 1) {
      multiSel.delete(i);
      previewIndex = Math.max(...multiSel);
    } else {
      multiSel.add(i);
      previewIndex = i;
    }
    if (multiSel.size === 1) multiSel.clear();
    renderBlocks();
    document.getElementById('block-' + i)?.focus();
    return;
  }
  if (e.shiftKey) {
    selectRange(previewBlockIndex(), i);
    return;
  }
  if (multiSel.size) { multiSel.clear(); previewIndex = i; renderBlocks(); return; }
  selectPreviewBlock(i);
}

function selectRange(from, to) {
  multiSel.clear();
  for (let k = Math.min(from, to); k <= Math.max(from, to); k++) multiSel.add(k);
  if (multiSel.size === 1) multiSel.clear();
  previewIndex = to;
  renderBlocks();
  document.getElementById('block-' + to)?.focus();
}

// Shift+↑/↓ from the block that has the focus
let rangeAnchor = null;
function extendSelection(idx, dir) {
  const next = idx + dir;
  if (next < 0 || next >= blocks.length) return;
  if (!multiSel.size || rangeAnchor === null) rangeAnchor = idx;
  selectRange(rangeAnchor, next);
}

function selectAllBlocks() {
  if (blocks.length < 2) return;
  blocks.forEach((_, k) => multiSel.add(k));
  renderBlocks();
}

// The bar shown while several blocks are selected
function multiBarHtml() {
  const n = selectedIndices().length;
  if (!multiSel.size || n < 2) return '';
  const btn = (fn, iconName, key, extra = '') =>
    `<button class="block-btn${extra}" onclick="event.stopPropagation(); ${fn}">${icon(iconName, 14)}<span>${t(key)}</span></button>`;
  return `<div class="multi-bar" role="toolbar" aria-label="${escHtml(t('multi_selected', n))}">
    <span class="multi-count">${escHtml(t('multi_selected', n))}</span>
    ${btn('copyBlock()', 'copy', 'multi_copy')}
    ${btn('copyBlock(true)', 'export', 'multi_cut')}
    ${btn('duplicateSelectedBlocks()', 'copy-end', 'btn_duplicate')}
    ${btn('deleteSelectedBlocks()', 'trash', 'btn_delete', ' danger')}
    ${btn('clearMultiSelection()', 'close', 'multi_clear')}
  </div>`;
}

async function deleteSelectedBlocks() {
  const idx = selectedIndices();
  if (idx.length < 2) { if (idx.length) deleteBlock(idx[0]); return; }
  if (!await showConfirm(t('confirm_delete_blocks', idx.length), { danger: true })) return;
  for (const i of [...idx].reverse()) blocks.splice(i, 1);
  multiSel.clear();
  previewIndex = Math.min(idx[0], blocks.length - 1);
  renderBlocks(); updateCodePreview();
  focusSelectedBlock();
}

// A copy of the selected blocks right after the last of them, selected
function duplicateSelectedBlocks() {
  const idx = selectedIndices();
  if (!idx.length) return;
  const copies = idx.map(i => {
    const c = JSON.parse(JSON.stringify(blocks[i]));
    if (c.type === 'checkpoint') c.name = uniqueCheckpointName(c.name);
    return c;
  });
  const at = idx[idx.length - 1] + 1;
  blocks.splice(at, 0, ...copies);
  selectInsertedBlocks(at, copies.length);
}

// After pasting or duplicating, the new blocks are the selection
function selectInsertedBlocks(at, count) {
  multiSel.clear();
  if (count > 1) for (let k = at; k < at + count; k++) multiSel.add(k);
  previewIndex = at + count - 1;
  renderBlocks(); updateCodePreview();
  focusSelectedBlock();
}

document.addEventListener('keydown', (e) => {
  if (typeof blockShortcutsActive !== 'function' || !blockShortcutsActive(e)) return;
  if (e.key === 'Escape' && multiSel.size) { e.preventDefault(); clearMultiSelection(); }
  else if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'a') { e.preventDefault(); selectAllBlocks(); }
});
