const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');

let settingsPath;
const defaults = {
  minecraftDir: '',
  launcherPath: '',
  preset: 'balanced',
  visuals: { fps: true, ping: true, coordinates: true, particles: true }
};
function readSettings() {
  try { return { ...defaults, ...JSON.parse(fs.readFileSync(settingsPath, 'utf8')) }; }
  catch { return structuredClone(defaults); }
}
function writeSettings(next) {
  const merged = { ...readSettings(), ...next };
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}
function findLauncher() {
  const candidates = [
    process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'], 'Minecraft Launcher', 'MinecraftLauncher.exe'),
    process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Minecraft Launcher', 'MinecraftLauncher.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs', 'Minecraft Launcher', 'MinecraftLauncher.exe')
  ].filter(Boolean);
  return candidates.find(p => fs.existsSync(p)) || '';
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
ipcMain.handle('minecraft:choose-launcher', async () => {
  const result = await dialog.showOpenDialog({
    title: 'Выберите Minecraft Launcher', properties: ['openFile'],
    filters: [{ name: 'Программы Windows', extensions: ['exe'] }]
  });
  if (result.canceled || !result.filePaths[0]) return null;
  return writeSettings({ launcherPath: result.filePaths[0] });
});
ipcMain.handle('minecraft:launch', async () => {
  const settings = readSettings();
  const launcher = settings.launcherPath || findLauncher();
  if (!launcher || !fs.existsSync(launcher)) {
    return { ok: false, needsSetup: true, message: 'Не удалось найти Minecraft Launcher. Укажи путь к MinecraftLauncher.exe в разделе «Настройки».' };
  }
  try {
    const child = spawn(launcher, [], { detached: true, stdio: 'ignore', windowsHide: false });
    child.unref();
    if (!settings.launcherPath) writeSettings({ launcherPath: launcher });
    return { ok: true, message: 'Minecraft Launcher запущен. Выбери версию и нажми «Играть» в лаунчере.' };
  } catch (error) {
    return { ok: false, message: 'Не удалось запустить лаунчер: ' + error.message };
  }
});
app.whenReady().then(() => {
  settingsPath = path.join(app.getPath('userData'), 'settings.json');
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
