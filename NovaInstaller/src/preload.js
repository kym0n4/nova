const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('novaSetup', {
  minimize: () => ipcRenderer.invoke('window:minimize'),
  close: () => ipcRenderer.invoke('window:close'),
  defaultPath: () => ipcRenderer.invoke('installer:defaultPath'),
  isUninstallMode: () => ipcRenderer.invoke('installer:isUninstallMode'),
  chooseFolder: () => ipcRenderer.invoke('installer:chooseFolder'),
  openFolder: folder => ipcRenderer.invoke('installer:openFolder', folder),
  install: options => ipcRenderer.invoke('installer:install', options),
  uninstall: () => ipcRenderer.invoke('installer:uninstall'),
  launch: executable => ipcRenderer.invoke('installer:launch', executable),
  onProgress: callback => ipcRenderer.on('installer:progress', (_event, data) => callback(data)),
  onStage: callback => ipcRenderer.on('installer:stage', (_event, data) => callback(data))
});
