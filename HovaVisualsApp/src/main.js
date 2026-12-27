const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const https = require('node:https');
const crypto = require('node:crypto');

let settingsPath;
const defaults = {
  minecraftDir: '',
  preset: 'balanced',
  openMenuKey: 295,
  visuals: { fps: true, ping: true, coordinates: false, armorHud: true, targetHud: true, potionHud: true, totemCounter: true, worldClock: false, health: true, hunger: true, speed: false, direction: false, near: true, biome: false, dimension: false, experience: true, heldItem: false, keystrokes: true, compass: false, cps: false, yawPitch: false, chunkCoords: false, dayCount: false, moonPhase: false, weather: false, lightLevel: false, skyLight: false, blockLight: false, targetBlock: false, targetDistance: false, offhand: false, hotbarSlot: false, emptySlots: false, armorAverage: false, effectCount: false, nearbyEntities: false, nearbyMobs: false, droppedItems: false, biomeTemp: false, blockBelow: false, miniSword: false, miniShield: false, miniBow: false, miniCrossbow: false, miniTrident: false, miniTotem: false, miniPotion: false, miniGoldenApple: false, miniPearl: false, miniClock: false, miniCompass: false, miniElytra: false, flightStatus: false, heldDurabilityBar: false, armorDurabilityBars: false, enchantMarker: false, hotbarItemName: false, effectIcons: false, useProgress: false, offhandIcon: false }
};

function readSettings() {
  try {
    const saved = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
    return { ...defaults, ...saved, visuals: { ...defaults.visuals, ...(saved.visuals || {}) } };
  } catch { return structuredClone(defaults); }
}

function requestBuffer(url, headers = {}, redirects = 5) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, { headers: { 'User-Agent': 'Hova-Visuals-Installer', ...headers } }, response => {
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
    });
    request.setTimeout(30000, () => request.destroy(new Error('Превышено время ожидания загрузки. Проверь подключение к интернету.')));
    request.on('error', reject);
  });
}

function reportInstall(stage, percent, message) {
  for (const win of BrowserWindow.getAllWindows()) {
    win.webContents.send('minecraft:install-progress', { stage, percent, message });
  }
}

async function writeAtomically(filePath, data) {
  const tempPath = filePath + '.hova-' + crypto.randomBytes(5).toString('hex') + '.tmp';
  try {
    fs.writeFileSync(tempPath, data);
    fs.renameSync(tempPath, filePath);
  } catch (error) {
    try { fs.rmSync(tempPath, { force: true }); } catch {}
    throw error;
  }
}

function syncModConfig(settings) {
  if (!settings.minecraftDir) return false;
  const configDir = path.join(settings.minecraftDir, 'config');
  fs.mkdirSync(configDir, { recursive: true });
  const config = {
    openMenuKey: Number.isInteger(settings.openMenuKey) ? settings.openMenuKey : 295,
    showFps: !!settings.visuals.fps,
    showPing: !!settings.visuals.ping,
    showCoordinates: !!settings.visuals.coordinates,
    showArmorHud: !!settings.visuals.armorHud,
    showTargetHud: !!settings.visuals.targetHud,
    showPotionHud: !!settings.visuals.potionHud,
    showTotemCounter: !!settings.visuals.totemCounter,
    showWorldClock: !!settings.visuals.worldClock,
    showHealth: !!settings.visuals.health,
    showHunger: !!settings.visuals.hunger,
    showSpeed: !!settings.visuals.speed,
    showDirection: !!settings.visuals.direction,
    showNear: !!settings.visuals.near,
    showBiome: !!settings.visuals.biome,
    showDimension: !!settings.visuals.dimension,
    showExperience: !!settings.visuals.experience,
    showHeldItem: !!settings.visuals.heldItem,
    showKeystrokes: !!settings.visuals.keystrokes,
    showCompass: !!settings.visuals.compass,
    showCps: !!settings.visuals.cps,
    showYawPitch: !!settings.visuals.yawPitch,
    showChunkCoords: !!settings.visuals.chunkCoords,
    showDayCount: !!settings.visuals.dayCount,
    showMoonPhase: !!settings.visuals.moonPhase,
    showWeather: !!settings.visuals.weather,
    showLightLevel: !!settings.visuals.lightLevel,
    showSkyLight: !!settings.visuals.skyLight,
    showBlockLight: !!settings.visuals.blockLight,
    showTargetBlock: !!settings.visuals.targetBlock,
    showTargetDistance: !!settings.visuals.targetDistance,
    showOffhand: !!settings.visuals.offhand,
    showHotbarSlot: !!settings.visuals.hotbarSlot,
    showEmptySlots: !!settings.visuals.emptySlots,
    showArmorAverage: !!settings.visuals.armorAverage,
    showEffectCount: !!settings.visuals.effectCount,
    showNearbyEntities: !!settings.visuals.nearbyEntities,
    showNearbyMobs: !!settings.visuals.nearbyMobs,
    showDroppedItems: !!settings.visuals.droppedItems,
    showBiomeTemp: !!settings.visuals.biomeTemp,
    showBlockBelow: !!settings.visuals.blockBelow,
    showMiniSword: !!settings.visuals.miniSword,
    showMiniShield: !!settings.visuals.miniShield,
    showMiniBow: !!settings.visuals.miniBow,
    showMiniCrossbow: !!settings.visuals.miniCrossbow,
    showMiniTrident: !!settings.visuals.miniTrident,
    showMiniTotem: !!settings.visuals.miniTotem,
    showMiniPotion: !!settings.visuals.miniPotion,
    showMiniGoldenApple: !!settings.visuals.miniGoldenApple,
    showMiniPearl: !!settings.visuals.miniPearl,
    showMiniClock: !!settings.visuals.miniClock,
    showMiniCompass: !!settings.visuals.miniCompass,
    showMiniElytra: !!settings.visuals.miniElytra,
    showFlightStatus: !!settings.visuals.flightStatus,
    showHeldDurabilityBar: !!settings.visuals.heldDurabilityBar,
    showArmorDurabilityBars: !!settings.visuals.armorDurabilityBars,
    showEnchantMarker: !!settings.visuals.enchantMarker,
    showHotbarItemName: !!settings.visuals.hotbarItemName,
    showEffectIcons: !!settings.visuals.effectIcons,
    showUseProgress: !!settings.visuals.useProgress,
    showOffhandIcon: !!settings.visuals.offhandIcon,
    showYawPitch: !!settings.visuals.yawPitch,
    showChunkCoords: !!settings.visuals.chunkCoords,
    showDayCount: !!settings.visuals.dayCount,
    showMoonPhase: !!settings.visuals.moonPhase,
    showWeather: !!settings.visuals.weather,
    showLightLevel: !!settings.visuals.lightLevel,
    showSkyLight: !!settings.visuals.skyLight,
    showBlockLight: !!settings.visuals.blockLight,
    showTargetBlock: !!settings.visuals.targetBlock,
    showTargetDistance: !!settings.visuals.targetDistance,
    showOffhand: !!settings.visuals.offhand,
    showHotbarSlot: !!settings.visuals.hotbarSlot,
    showEmptySlots: !!settings.visuals.emptySlots,
    showArmorAverage: !!settings.visuals.armorAverage,
    showEffectCount: !!settings.visuals.effectCount,
    showNearbyEntities: !!settings.visuals.nearbyEntities,
    showNearbyMobs: !!settings.visuals.nearbyMobs,
    showDroppedItems: !!settings.visuals.droppedItems,
    showBiomeTemp: !!settings.visuals.biomeTemp,
    showBlockBelow: !!settings.visuals.blockBelow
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
  if (!settings.minecraftDir || !fs.existsSync(settings.minecraftDir) || !fs.statSync(settings.minecraftDir).isDirectory()) {
    throw new Error('Выбери существующую папку .minecraft перед установкой.');
  }
  const bundledMod = path.join(process.resourcesPath, 'hova-visuals-1.21.11.jar');
  if (!fs.existsSync(bundledMod)) throw new Error('В установщике не найден файл Hova Visuals. Переустанови приложение.');
  const modJar = fs.readFileSync(bundledMod);
  if (modJar.length < 4 || modJar[0] !== 0x50 || modJar[1] !== 0x4b) {
    throw new Error('Файл мода повреждён или имеет неверный формат.');
  }

  const modsDir = path.join(settings.minecraftDir, 'mods');
  fs.mkdirSync(modsDir, { recursive: true });
  const apiUrl = 'https://maven.fabricmc.net/net/fabricmc/fabric-api/fabric-api/0.139.5+1.21.11/fabric-api-0.139.5+1.21.11.jar';
  reportInstall('download', 12, 'Проверяем комплект мода и загружаем Fabric API…');
  const fabricApi = await requestBuffer(apiUrl);
  if (fabricApi.length < 4 || fabricApi[0] !== 0x50 || fabricApi[1] !== 0x4b) {
    throw new Error('Fabric API загрузился некорректно. Попробуй ещё раз.');
  }

  reportInstall('prepare', 58, 'Подготавливаем файлы в папке mods…');
  const modPath = path.join(modsDir, 'hova-visuals-1.21.11.jar');
  const apiPath = path.join(modsDir, 'fabric-api-0.139.5+1.21.11.jar');
  await writeAtomically(apiPath, fabricApi);
  reportInstall('install', 82, 'Устанавливаем Hova Visuals…');
  await writeAtomically(modPath, modJar);
  syncModConfig(settings);
  reportInstall('done', 100, 'Готово! Мод и Fabric API установлены.');
  return { installed: true, folder: modsDir, modBytes: modJar.length, apiBytes: fabricApi.length };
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
  win.webContents.on('render-process-gone', (_event, details) => { console.error('Hova renderer stopped:', details); dialog.showErrorBox('Hova Visuals — ошибка окна', 'Окно приложения завершило работу: ' + details.reason); });
  win.loadFile(path.join(__dirname, 'index.html')).catch(error => { console.error('Failed to load Hova UI:', error); dialog.showErrorBox('Hova Visuals — не удалось открыть окно', error.message); });
}

ipcMain.handle('settings:get', () => readSettings());
ipcMain.handle('settings:save', (_event, patch) => writeSettings(patch));
ipcMain.handle('minecraft:choose-folder', async () => {
  const result = await dialog.showOpenDialog({ title: 'Выберите папку .minecraft', properties: ['openDirectory', 'createDirectory'] });
  if (result.canceled || !result.filePaths[0]) return null;
  return writeSettings({ minecraftDir: result.filePaths[0] });
});
ipcMain.handle('minecraft:install-mod', () => installMod());

app.on('render-process-gone', (_event, webContents, details) => { console.error('Hova renderer stopped:', details); });
process.on('uncaughtException', error => { console.error('Hova startup error:', error); try { dialog.showErrorBox('Hova Visuals — ошибка запуска', error.stack || error.message); } catch {} });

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
}).catch(error => { console.error('Hova failed to initialize:', error); dialog.showErrorBox('Hova Visuals — ошибка запуска', error.stack || error.message); app.quit(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
