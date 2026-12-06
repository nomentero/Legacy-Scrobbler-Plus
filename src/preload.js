const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('ipc', {
  md5: (value) => ipcRenderer.invoke('crypto:md5', value),
  listenBrainzRequest: (endpoint, method, token, payload) =>
    ipcRenderer.invoke('listenbrainz:request', { endpoint, method, token, payload }),
  readFile: (path, action) => ipcRenderer.invoke('read:file', { path, action }),
  deletePlaycount: (path) => ipcRenderer.invoke('delete:file', { path }),
  ejectDevice: (path) => ipcRenderer.invoke('device:eject', { path }),
  showWindow: () => ipcRenderer.invoke('window:show'),
  setStartup: (enabled) => ipcRenderer.invoke('app:set-startup', enabled),
  showNotification: (title, body) =>
    ipcRenderer.invoke('notify:sync', { title, body }),
  onSyncPrompt: (handler) => ipcRenderer.on('sync:prompt', handler),
  onScanProgress: (handler) => ipcRenderer.on('scan:progress', handler),
  readConfig: (action, key) =>
    ipcRenderer.invoke('read:config', { action, key }),
  writeConfig: (action, key, value) =>
    ipcRenderer.invoke('write:config', { action, key, value }),
  openFile: () => ipcRenderer.invoke('dialog:openFile')
})
