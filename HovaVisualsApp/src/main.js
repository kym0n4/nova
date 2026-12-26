const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

let settingsPath;
const defaults = {
  minecraftDir: '',
  preset: 'balanced',
  visuals: { fps: true, ping: true, coordinates: false }
};
function readSettings() {
  try {
    const saved = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
    return { ...defaults, ...saved, visuals: { ...defaults.visuals, ...(saved.visuals || {}) } };
  } catch { return structuredClone(defaults); }
}
function syncModConfig(settings) {
  if (!settings.minecraftDir) return false;
  const configDir = path.join(settings.minecraftDir, 'config');
  fs.mkdirSync(configDir, { recursive: true });
  const config = {
    showFps: !!settings.visuals.fps,
    showPing: !!settings.visuals.ping,
    showCoordinates: !!settings.visuals.coordinates
  };
  fs.writeFileSync(path.join(configDir, 'hova-visuals.json'), JSON.stringify(config, null, 2), 'utf8');
  return true;
}
function writeSettings(next) {
  const current = readSettings();
  const merged = {
    ...current,
    ...next,
    visuals: { ...current.visuals, ...(next.visuals || {}) }
  };
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(merged, null, 2), 'utf8');
  syncModConfig(merged);
  return merged;
}
function createWindow() {
  const win = new BrowserWindow({
    width: 1120, height: 760, minWidth: 900, minHeight: 640,
    backgroundColor: '#101512', title: 'Hova Visuals', autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}
ipcMain.handle('settings:get', () => readSettings());
ipcMain.handle('settings:save', (_event, patch) => writeSettings(patch));
ipcMain.handle('minecraft:choose-folder', async () => {
  const result = await dialog.showOpenDialog({ title: 'Выберите папку .minecraft', properties: ['openDirectory', 'createDirectory'] });
  if (result.canceled || !result.filePaths[0]) return null;
  return writeSettings({ minecraftDir: result.filePaths[0] });
});
app.whenReady().then(() => {
  settingsPath = path.join(app.getPath('userData'), 'settings.json');
  const saved = readSettings();
  syncModConfig(saved);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
