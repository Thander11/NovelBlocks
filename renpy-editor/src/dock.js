// ═══════════════════════════════════════════════════════════
// NovelBlocks — Dockable panels (like Photoshop, Clip Studio or
// OBS): every part of the Scenes screen and the manual is a panel
// that can be dragged by its tab to a side, next to another panel
// (as tabs) or out of the grid as a floating window. The layout is
// remembered (settings.dockLayout). Built on dockview-core.
//
// The panels keep the editor's own elements (#block-list,
// #code-preview…), moved into them, so the rest of the code finds
// them as always. A closed panel's element waits in #dock-store.
// ═══════════════════════════════════════════════════════════

const DOCK_PANELS = {
  files:   { title: 'panel_files',    icon: 'file',     nodes: ['panel-assets'] },
  palette: { title: 'palette_title',  icon: 'plus',     nodes: ['block-palette'] },
  blocks:  { title: 'panel_blocks',   icon: 'scenes',   nodes: ['block-list'] },
  scene:   { title: 'scene_preview',  icon: 'play',     nodes: ['scene-preview-section'] },
  code:    { title: 'code_preview',   icon: 'code',     nodes: ['code-header', 'code-preview'] },
  manual:  { title: 'manual',         icon: 'book',     nodes: ['manual-screen'] },
  claude:  { title: 'chat_title',     icon: 'message',  nodes: ['claude-chat'] },
  git:     { title: 'git_title',      icon: 'git-branch', nodes: ['git-panel'] },
};
const DOCK_DEFAULT_OPEN = ['files', 'palette', 'blocks', 'scene', 'code'];

let dock = null;              // dockview's api
let dockSaveTimer = null;

// The elements of each panel, kept from the start: a closed panel's ones are
// out of the page, where looking them up by id wouldn't find them
const dockNodeRefs = {};
function dockNodes(id) {
  if (!dockNodeRefs[id]) dockNodeRefs[id] = DOCK_PANELS[id].nodes.map(n => document.getElementById(n)).filter(Boolean);
  return dockNodeRefs[id];
}

// Each panel is a box holding the editor's own elements
function createDockPanel(options) {
  const id = options.name;
  const element = document.createElement('div');
  element.className = `dock-panel dock-panel-${id}`;
  return {
    element,
    init() {
      for (const node of dockNodes(id)) element.appendChild(node);
      if (id === 'scene') observeScenePanel(element);
    },
    // Closed: the elements wait outside the layout, so the code still finds them
    dispose() {
      const store = document.getElementById('dock-store');
      for (const node of dockNodes(id)) if (element.contains(node)) store.appendChild(node);
    }
  };
}

// A button at the right of every group's tabs: float / dock (tabs have their own close)
function createDockActions(group) {
  const element = document.createElement('div');
  element.className = 'dock-actions';
  const render = () => {
    const floating = group.api.location.type === 'floating';
    element.innerHTML = `
      <button type="button" class="dock-action" data-act="float" title="${escHtml(t(floating ? 'dock_attach' : 'dock_float'))}" aria-label="${escHtml(t(floating ? 'dock_attach' : 'dock_float'))}">${icon(floating ? 'dock-in' : 'dock-out', 14)}</button>`;
  };
  element.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    const panel = group.activePanel;
    if (!act || !panel) return;
    if (group.api.location.type === 'floating') group.api.moveTo({ position: 'right' });
    else floatPanel(panel);
  });
  let sub = null;
  return {
    element,
    init() {
      render();
      sub = group.api.onDidLocationChange(render);
    },
    dispose() { sub && sub.dispose(); }
  };
}

function floatPanel(panel, size = {}) {
  const box = document.getElementById('main').getBoundingClientRect();
  const w = Math.min(size.width || 520, box.width - 80), h = Math.min(size.height || 420, box.height - 80);
  dock.addFloatingGroup(panel, { x: Math.max(20, (box.width - w) / 2), y: size.y || 40, width: w, height: h });
}

// The scene preview keeps the game's proportions inside its panel
function observeScenePanel(element) {
  new ResizeObserver(() => {
    const head = element.querySelector('#scene-preview-section .row');
    const free = element.clientHeight - (head ? head.offsetHeight : 0) - 24;
    if (typeof applyPreviewHeight === 'function' && free > 40) applyPreviewHeight(free);
  }).observe(element);
}

// ── Layout ──

function addDockPanel(id, position) {
  if (dock.getPanel(id)) return dock.getPanel(id);
  return dock.addPanel({ id, component: id, title: t(DOCK_PANELS[id].title), ...position });
}

function defaultDockLayout() {
  // Every panel goes, floating ones too, before laying them out again
  for (const panel of [...dock.panels]) panel.api.close();
  dock.clear();
  addDockPanel('blocks');
  addDockPanel('files', { position: { referencePanel: 'blocks', direction: 'left' }, initialWidth: 210 });
  addDockPanel('palette', { position: { referencePanel: 'blocks', direction: 'left' }, initialWidth: 190 });
  addDockPanel('scene', { position: { referencePanel: 'blocks', direction: 'right' }, initialWidth: Math.round(innerWidth * 0.36) });
  addDockPanel('code', { position: { referencePanel: 'scene', direction: 'below' } });
  dock.getPanel('blocks').api.setActive();
}

function saveDockLayout() {
  clearTimeout(dockSaveTimer);
  dockSaveTimer = setTimeout(() => {
    window.api.saveSettings({ dockLayout: dock.toJSON() }).catch(() => {});
  }, 400);
}

function resetDockLayout() {
  togglePanelMenu(false);
  defaultDockLayout();
  saveDockLayout();
  renderDockMenu();
}

// A saved layout is used only if each panel is there once and is one of ours
function dockLayoutIsValid() {
  const ids = dock.panels.map(p => p.id);
  return ids.length > 0 && new Set(ids).size === ids.length && ids.every(id => DOCK_PANELS[id]);
}

// A panel opened (or focused) from the "Show" menu or elsewhere
function showDockPanel(id, where) {
  let panel = dock.getPanel(id);
  if (!panel) {
    const ref = dock.getPanel('blocks') || dock.panels[0];
    panel = addDockPanel(id, ref ? { position: { referencePanel: ref.id, direction: where || 'within' } } : {});
    // The manual opens as a window of its own, over the rest
    if (id === 'manual') floatPanel(panel, { width: 820, height: Math.round(innerHeight * 0.8), y: 30 });
  }
  panel.api.setActive();
  return panel;
}

function setDockPanelVisible(id, visible) {
  if (visible) showDockPanel(id, { files: 'left', palette: 'left', scene: 'right', code: 'right' }[id]);
  else dock.getPanel(id)?.api.close();
  renderDockMenu();
}

// The header's "Show" menu: a checkbox per panel and "Reset layout"
function renderDockMenu() {
  const menu = document.getElementById('panel-menu');
  if (!menu || !dock) return;
  // The manual isn't one of them: it opens with its button and closes as a window
  menu.innerHTML = Object.keys(DOCK_PANELS).filter(id => id !== 'manual').map(id => `
    <label class="panel-menu-item"><input type="checkbox" ${dock.getPanel(id) ? 'checked' : ''} onchange="setDockPanelVisible('${id}', this.checked)">
      <span>${escHtml(t(DOCK_PANELS[id].title))}</span></label>`).join('') + `
    <button type="button" class="panel-menu-reset" onclick="resetDockLayout()">${icon('undo', 13)}<span>${escHtml(t('dock_reset'))}</span></button>
    <p class="panel-menu-hint">${escHtml(t('dock_hint'))}</p>`;
}

// New language: the tabs' titles too
function retitleDockPanels() {
  if (!dock) return;
  for (const panel of dock.panels) panel.api.setTitle(t(DOCK_PANELS[panel.id]?.title || panel.id));
  renderDockMenu();
}

function initDock(saved) {
  const host = document.getElementById('main');
  const store = document.createElement('div');
  store.id = 'dock-store';
  store.hidden = true;
  document.body.appendChild(store);
  // The old fixed layout's pieces wait in the store until their panel takes them
  for (const id of Object.keys(DOCK_PANELS)) for (const node of dockNodes(id)) store.appendChild(node);
  host.innerHTML = '';
  host.classList.add('docked');
  document.getElementById('app').classList.add('dock-mode');

  dock = window['dockview-core'].createDockview(host, {
    theme: { name: 'novelblocks', className: 'nb-dock', gap: 6 },
    createComponent: createDockPanel,
    createRightHeaderActionComponent: createDockActions,
    floatingGroupBounds: 'boundedWithinViewport',
    // Panels behind another tab stay in the page (hidden), so the editor always finds their elements
    defaultRenderer: 'always',
    singleTabMode: 'default',
  });
  let restored = false;
  if (saved && saved.grid) {
    try { dock.fromJSON(saved); restored = dockLayoutIsValid(); } catch (e) { restored = false; }
  }
  if (!restored) defaultDockLayout();
  // The manual never opens by itself at the start
  dock.getPanel('manual')?.api.close();
  if (!dock.panels.length) defaultDockLayout();
  retitleDockPanels();
  dock.onDidLayoutChange(() => { saveDockLayout(); renderDockMenu(); });
}

// ── The rest of the editor, in dock mode ──

// The old "Show" checkboxes become the panels' own
function setPanelVisible(name, visible) {
  const id = { preview: 'scene' }[name] || name;
  if (dock) setDockPanelVisible(id, visible);
}
