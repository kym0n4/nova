const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hova', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (patch) => ipcRenderer.invoke('settings:save', patch),
  chooseMinecraftFolder: () => ipcRenderer.invoke('minecraft:choose-folder'),
  chooseLauncher: () => ipcRenderer.invoke('minecraft:choose-launcher'),
  launchMinecraft: () => ipcRenderer.invoke('minecraft:launch')
});
