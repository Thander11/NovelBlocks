const { contextBridge, ipcRenderer } = require('electron');

const GIT_CALLS = ['status', 'diff', 'commit', 'log', 'commit-files', 'branches', 'checkout', 'delete-branch', 'merge', 'merge-abort',
  'resolve', 'sync', 'undo-commit', 'discard', 'stash-pop', 'stash-drop', 'init', 'set-remote', 'set-identity', 'clone',
  'open-download', 'open-new-repo', 'open-url', 'gitignore', 'untrack-ignored', 'gitignore-rules'];

contextBridge.exposeInMainWorld('api', {
  // Project
  selectProjectFolder: () => ipcRenderer.invoke('select-project-folder'),
  reselectProjectFolder: () => ipcRenderer.invoke('reselect-project-folder'),
  loadLastProject: () => ipcRenderer.invoke('load-last-project'),
  launchRenpyProject: () => ipcRenderer.invoke('launch-renpy-project'),
  checkRenpy: () => ipcRenderer.invoke('check-renpy'),
  openRenpyWebsite: () => ipcRenderer.invoke('open-renpy-website'),
  selectRenpyExecutable: () => ipcRenderer.invoke('select-renpy-executable'),
  installRenpy: (opts) => ipcRenderer.invoke('install-renpy', opts),
  listRenpyInstalls: () => ipcRenderer.invoke('list-renpy-installs'),
  useRenpyExecutable: (exe) => ipcRenderer.invoke('use-renpy-executable', exe),
  cancelRenpyInstall: () => ipcRenderer.invoke('cancel-renpy-install'),
  selectProjectsDirectory: () => ipcRenderer.invoke('select-projects-directory'),
  ensureProjectsDirectory: () => ipcRenderer.invoke('ensure-projects-directory'),
  createRenpyProject: (opts) => ipcRenderer.invoke('create-renpy-project', opts),
  readFile: (relativePath) => ipcRenderer.invoke('read-file', relativePath),
  writeFile: (relativePath, content) => ipcRenderer.invoke('write-file', relativePath, content),
  fileExists: (relativePath) => ipcRenderer.invoke('file-exists', relativePath),
  listRpyFiles: () => ipcRenderer.invoke('list-rpy-files'),
  // Chat with Claude through the user's Claude Code
  claudeChatStatus: (agent) => ipcRenderer.invoke('claude-chat-status', agent),
  claudeChatSend: (text, opts) => ipcRenderer.invoke('claude-chat-send', text, opts),
  claudeChatReset: () => ipcRenderer.invoke('claude-chat-reset'),
  claudeChatPermissionAnswer: (id, allow) => ipcRenderer.invoke('claude-chat-permission-answer', id, allow),
  onClaudeChatPermission: (cb) => ipcRenderer.on('claude-chat-permission', (_, req) => cb(req)),
  claudeChangeContents: (id) => ipcRenderer.invoke('claude-change-contents', id),
  claudeChatStop: () => ipcRenderer.invoke('claude-chat-stop'),
  claudeChatInstall: (agent) => ipcRenderer.invoke('claude-chat-install', agent),
  claudeChatLogin: (agent) => ipcRenderer.invoke('claude-chat-login', agent),
  onClaudeChatEvent: (cb) => ipcRenderer.on('claude-chat-event', (_, msg) => cb(msg)),
  // Checkpoints: test the story from a point, list them, delete them
  checkpointTest: (opts) => ipcRenderer.invoke('checkpoint-test', opts),
  checkpointList: () => ipcRenderer.invoke('checkpoint-list'),
  checkpointDelete: (opts) => ipcRenderer.invoke('checkpoint-delete', opts),
  createRpyFile: (name) => ipcRenderer.invoke('create-rpy-file', name),
  listAudioFiles: () => ipcRenderer.invoke('list-audio-files'),
  listImagesInDir: (relDir) => ipcRenderer.invoke('list-images-in-dir', relDir),
  getGamePath: () => ipcRenderer.invoke('get-game-path'),

  // Game settings: name, version and icons
  getGameInfo: () => ipcRenderer.invoke('get-game-info'),
  saveGameInfo: (info) => ipcRenderer.invoke('save-game-info', info),
  selectGameIcon: () => ipcRenderer.invoke('select-game-icon'),
  setGameIcon: (srcPath) => ipcRenderer.invoke('set-game-icon', srcPath),

  // Patch: content kept out of the game and packed apart
  patchGet: () => ipcRenderer.invoke('patch-get'),
  patchSave: (cfg) => ipcRenderer.invoke('patch-save', cfg),
  patchMoveImage: (name, toPatch) => ipcRenderer.invoke('patch-move-image', name, toPatch),
  patchWriteOwner: (owner, code) => ipcRenderer.invoke('patch-write-owner', owner, code),

  // Android: setting up Ren'Py's Android tools and building packages
  androidStatus: () => ipcRenderer.invoke('android-status'),
  androidSetup: (step, options) => ipcRenderer.invoke('android-setup', step, options),
  androidSaveConfig: (cfg) => ipcRenderer.invoke('android-save-config', cfg),
  androidBuild: (opts) => ipcRenderer.invoke('android-build', opts),
  androidCancel: () => ipcRenderer.invoke('android-cancel'),
  androidOpenTerms: () => ipcRenderer.invoke('android-open-terms'),
  onAndroidProgress: (cb) => ipcRenderer.on('android-progress', (_, msg) => cb(msg)),

  // Updates of the editor itself
  updateStatus: () => ipcRenderer.invoke('update-status'),
  updateCheck: () => ipcRenderer.invoke('update-check'),
  updateInstall: () => ipcRenderer.invoke('update-install'),
  onUpdateStatus: (cb) => ipcRenderer.on('update-status', (_, s) => cb(s)),

  // Problems and suggestions sent to the author
  reportInfo: () => ipcRenderer.invoke('report-info'),
  reportSend: (report) => ipcRenderer.invoke('report-send', report),
  reportOpenIssue: (report) => ipcRenderer.invoke('report-open-issue', report),

  // Build the game with Ren'Py
  getBuildDefaults: () => ipcRenderer.invoke('get-build-defaults'),
  selectBuildFolder: (current) => ipcRenderer.invoke('select-build-folder', current),
  openFolder: (folder) => ipcRenderer.invoke('open-folder', folder),
  buildGame: (opts) => ipcRenderer.invoke('build-game', opts),
  cancelBuild: () => ipcRenderer.invoke('cancel-build'),
  onBuildProgress: (cb) => ipcRenderer.on('build-progress', (_, msg) => cb(msg)),

  // Declaration window
  openDeclarationWindow: (tab) => ipcRenderer.invoke('open-declaration-window', tab),
  reloadApp: () => ipcRenderer.invoke('reload-app'),
  onExternalChatPrompt: (cb) => ipcRenderer.on('chat-external-prompt', (_, text) => cb(text)),

  // Closing the app: the page checks the embedded editors for unsaved changes first
  onConfirmClose: (cb) => ipcRenderer.on('confirm-close', () => cb()),
  declarationsUnsaved: () => ipcRenderer.invoke('declarations-unsaved'),
  closeConfirmed: () => ipcRenderer.invoke('close-confirmed'),

  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (s) => ipcRenderer.invoke('save-settings', s),
  getSpellcheckLanguages: () => ipcRenderer.invoke('get-spellcheck-languages'),

  // Connection with the user's own Claude (MCP server)
  claudeGetStatus: () => ipcRenderer.invoke('claude-get-status'),
  claudeSetEnabled: (enabled) => ipcRenderer.invoke('claude-set-enabled', enabled),
  claudeNewToken: () => ipcRenderer.invoke('claude-new-token'),
  claudeSetPort: (port) => ipcRenderer.invoke('claude-set-port', port),
  onClaudeStatus: (cb) => ipcRenderer.on('claude-status', (_, s) => cb(s)),
  claudeListChanges: () => ipcRenderer.invoke('claude-list-changes'),
  claudeDesktopStatus: () => ipcRenderer.invoke('claude-desktop-status'),
  claudeDesktopAdd: () => ipcRenderer.invoke('claude-desktop-add'),
  claudeUndoChange: (id, force) => ipcRenderer.invoke('claude-undo-change', id, force),
  onClaudeChange: (cb) => ipcRenderer.on('claude-change', (_, entry) => cb(entry)),
  // Claude asks the editor something: cb(tool, args) resolves with the answer
  onMcpCall: (cb) => ipcRenderer.on('mcp-call', async (_, id, tool, args) => {
    try { ipcRenderer.send('mcp-result', id, true, await cb(tool, args)); }
    catch (e) { ipcRenderer.send('mcp-result', id, false, String(e && e.message || e)); }
  }),

  // i18n
  readI18n: (lang) => ipcRenderer.invoke('read-i18n', lang),

  // Events from main process
  onReloadData: (cb) => ipcRenderer.on('reload-data', cb),
  onSettingsChanged: (cb) => ipcRenderer.on('settings-changed', (_, s) => cb(s)),
  onFileChanged: (cb) => ipcRenderer.on('file-changed', (_, filename) => cb(filename)),
  openProjectPath: (folder) => ipcRenderer.invoke('open-project-path', folder),
  tutorialFolder: () => ipcRenderer.invoke('tutorial-folder'),
  tutorialPlay: () => ipcRenderer.invoke('tutorial-play'),
  // Git and GitHub (git.js): git(name, ...args) calls 'git-<name>'
  git: (name, ...args) => GIT_CALLS.includes(name) ? ipcRenderer.invoke('git-' + name, ...args) : Promise.reject(new Error('unknown git call')),
  onGitProgress: (cb) => ipcRenderer.on('git-progress', (_, p) => cb(p)),
  onGitFilesChanged: (cb) => ipcRenderer.on('git-files-changed', () => cb()),
  onProjectCreationProgress: (cb) => ipcRenderer.on('project-creation-progress', (_, step) => cb(step)),
  onRenpyInstallProgress: (cb) => ipcRenderer.on('renpy-install-progress', (_, data) => cb(data)),
  // Themed dialogs requested by the main process: cb(opts) resolves with the pressed button index
  onShowAppDialog: (cb) => ipcRenderer.on('show-app-dialog', async (_, id, opts) => {
    ipcRenderer.send('app-dialog-response', id, await cb(opts));
  }),
});
