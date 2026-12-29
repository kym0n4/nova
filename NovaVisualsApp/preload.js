const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('novaOverlay', {
  close: () => ipcRenderer.send('overlay:close'),
  status: () => ipcRenderer.invoke('overlay:status'),
  getConfig: () => ipcRenderer.invoke('overlay:config:get'),
  setConfig: changes => ipcRenderer.invoke('overlay:config:set', changes),
  installMod: () => ipcRenderer.invoke('overlay:mod:install')
});
