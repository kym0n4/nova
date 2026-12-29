const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('novaOverlay', {
  close: () => ipcRenderer.send('overlay:close'),
  status: () => ipcRenderer.invoke('overlay:status')
});
