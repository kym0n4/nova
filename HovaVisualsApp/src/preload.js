const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hova', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (patch) => ipcRenderer.invoke('settings:save', patch),
  chooseMinecraftFolder: () => ipcRenderer.invoke('minecraft:choose-folder'),
  installMod: () => ipcRenderer.invoke('minecraft:install-mod')
});
