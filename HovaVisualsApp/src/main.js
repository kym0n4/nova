const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const https = require('node:https');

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

function requestBuffer(url, headers = {}, redirects = 5) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Hova-Visuals-Installer', ...headers } }, response => {
      if ([301, 302, 303, 307, 308].includes(response.statusCode) && response.headers.location && redirects > 0) {
        response.resume();
        return resolve(requestBuffer(new URL(response.headers.location, url).toString(), headers, redirects - 1));
      }
      if (response.statusCode !== 200) {
        response.resume();
        return reject(new Error('Download failed: HTTP ' + response.statusCode));
      }
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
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
  const merged = { ...current, ...next, visuals: { ...current.visuals, ...(next.visuals || {}) } };
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(merged, null, 2), 'utf8');
  syncModConfig(merged);
  return merged;
}

async function installMod() {
  const settings = readSettings();
  if (!settings.minecraftDir || !fs.existsSync(settings.minecraftDir)) {
    throw new Error('Сначала выбери существующую папку .minecraft в разделе «Настройки».');
  }
  const releases = JSON.parse((await requestBuffer('https://api.github.com/repos/kym0n4/nova/releases?per_page=30', { Accept: 'application/vnd.github+json' })).toString('utf8'));
  let asset;
  for (const release of releases) {
    asset = (release.assets || []).find(item => item.name === 'hova-visuals-1.21.11.jar');
    if (asset) break;
  }
  if (!asset) throw new Error('Сборка для Minecraft 1.21.11 ещё не опубликована. Попробуй позже.');
  const modsDir = path.join(settings.minecraftDir, 'mods');
  fs.mkdirSync(modsDir, { recursive: true });
  const modJar = await requestBuffer(asset.browser_download_url);
  const apiUrl = 'https://maven.fabricmc.net/net/fabricmc/fabric-api/fabric-api/0.139.5+1.21.11/fabric-api-0.139.5+1.21.11.jar';
  const fabricApi = await requestBuffer(apiUrl);
  fs.writeFileSync(path.join(modsDir, 'hova-visuals-1.21.11.jar'), modJar);
  fs.writeFileSync(path.join(modsDir, 'fabric-api-0.139.5+1.21.11.jar'), fabricApi);
  syncModConfig(settings);
  return { installed: true, folder: modsDir };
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
ipcMain.handle('minecraft:install-mod', () => installMod());

app.whenReady().then(() => {
  settingsPath = path.join(app.getPath('userData'), 'settings.json');
  let saved = readSettings();
  if (!saved.minecraftDir && process.platform === 'win32') {
    const standard = path.join(process.env.APPDATA || '', '.minecraft');
    if (fs.existsSync(standard)) saved = writeSettings({ minecraftDir: standard });
  }
  syncModConfig(saved);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
