const { contextBridge, ipcRenderer } = require('electron');

// The Languages window (src/translations-renderer.js), embedded in the main window
contextBridge.exposeInMainWorld('tlApi', {
  readFile: (relativePath) => ipcRenderer.invoke('read-file', relativePath),
  writeFile: (relativePath, content) => ipcRenderer.invoke('write-file', relativePath, content),
  fileExists: (relativePath) => ipcRenderer.invoke('file-exists', relativePath),
  listFiles: (relativeDir) => ipcRenderer.invoke('tl-list-files', relativeDir),
  languages: () => ipcRenderer.invoke('tl-languages'),
  generate: (language) => ipcRenderer.invoke('tl-generate', language),
  currentIds: (language) => ipcRenderer.invoke('tl-current-ids', language),
  testGame: (language) => ipcRenderer.invoke('tl-test-game', language),
  exportFile: (name, content) => ipcRenderer.invoke('tl-export', name, content),
  importFile: () => ipcRenderer.invoke('tl-import'),
  askAi: (text) => ipcRenderer.invoke('tl-ask-ai', text),
  listProjectFonts: () => ipcRenderer.invoke('list-project-fonts'),
  copyFileToProject: (src, dest) => ipcRenderer.invoke('copy-image-to-project', src, dest),
  selectMediaFile: (kind) => ipcRenderer.invoke('select-media-file', kind),
  getGamePath: () => ipcRenderer.invoke('get-game-path'),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  readI18n: (lang) => ipcRenderer.invoke('read-i18n', lang),
  onSettingsChanged: (cb) => ipcRenderer.on('settings-changed', (_, s) => cb(s)),
  onChanged: (cb) => ipcRenderer.on('tl-changed', (_, language) => cb(language)),
});
