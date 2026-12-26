const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nova', {
  paths: () => ipcRenderer.invoke('app:paths'),
  openMinecraftFolder: () => ipcRenderer.invoke('app:openMinecraftFolder'),
  minecraftFolderOverview: () => ipcRenderer.invoke('app:minecraftFolderOverview'),
  listVersions: () => ipcRenderer.invoke('versions:list'),
  pickInstall: kind => ipcRenderer.invoke('files:pickInstall',kind),
  listFiles: kind => ipcRenderer.invoke('files:list',kind),
  searchCatalog: cfg => ipcRenderer.invoke('catalog:search',cfg),
  installCatalog: cfg => ipcRenderer.invoke('catalog:install',cfg),
  checkJava: () => ipcRenderer.invoke('java:check'),
  openJavaDownload: () => ipcRenderer.invoke('java:openDownload'),
  openLink: url => ipcRenderer.invoke('links:open',url),
  createServer: cfg => ipcRenderer.invoke('server:create',cfg),
  acceptEula: folder => ipcRenderer.invoke('server:acceptEula',folder),
  startServer: cfg => ipcRenderer.invoke('server:start',cfg),
  stopServer: () => ipcRenderer.invoke('server:stop'),
  onServerLog: cb => ipcRenderer.on('server:log',(_e,line)=>cb(line)),
  onServerState: cb => ipcRenderer.on('server:state',(_e,state)=>cb(state))
});
