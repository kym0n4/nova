const { app, BrowserWindow, ipcMain, screen, dialog } = require('electron');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');

let overlay = null;
let visible = false;

function createOverlay() {
  if (overlay && !overlay.isDestroyed()) return overlay;
  const display = screen.getPrimaryDisplay();
  overlay = new BrowserWindow({
    x: display.bounds.x, y: display.bounds.y,
    width: display.bounds.width, height: display.bounds.height,
    frame: false, transparent: true, backgroundColor: '#00000000',
    resizable: false, movable: false, fullscreen: false,
    alwaysOnTop: true, skipTaskbar: true, hasShadow: false,
    focusable: false, show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  overlay.setAlwaysOnTop(true, 'screen-saver');
  overlay.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  const windowRef = overlay;
  overlay.once('ready-to-show', () => {
    if (overlay === windowRef && !windowRef.isDestroyed()) {
      // Keep keyboard focus in Minecraft so its Right Shift poll can reopen the overlay.
      // The overlay remains mouse-interactive, but never steals game keyboard focus.
      windowRef.setFocusable(false);
      windowRef.showInactive();
      visible = true;
    }
  });
  overlay.loadFile(path.join(__dirname, 'index.html')).catch(error => {
    console.error('[NovaVisuals] Failed to load interface:', error);
  });
  overlay.on('closed', () => { overlay = null; visible = false; });
  return overlay;
}

function showOverlay() {
  const win = createOverlay();
  const display = screen.getPrimaryDisplay();
  win.setBounds(display.bounds);
  win.setFocusable(false);
  win.showInactive();
  visible = true;
}
function hideOverlay() {
  if (overlay && !overlay.isDestroyed()) overlay.hide();
  visible = false;
}
function toggleOverlay() { visible ? hideOverlay() : showOverlay(); }

ipcMain.on('overlay:close', hideOverlay);
ipcMain.handle('overlay:status', () => ({ running: true, visible }));

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost');
  if (req.method !== 'POST' || !['/toggle', '/close', '/open'].includes(req.url)) {
    res.writeHead(404); return res.end();
  }
  if (req.url === '/toggle') toggleOverlay();
  if (req.url === '/close') hideOverlay();
  if (req.url === '/open') showOverlay();
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, visible }));
});
server.on('error', err => console.error('[NovaVisuals] bridge error:', err));
server.listen(47831, '127.0.0.1');

function defaultMinecraftDir() {
  return path.join(app.getPath('appData'), '.minecraft');
}
let selectedGameDir = null;
async function getGameDir() {
  if (selectedGameDir) return selectedGameDir;
  try { selectedGameDir = (await fs.readFile(path.join(app.getPath('userData'), 'minecraft-dir.txt'), 'utf8')).trim(); } catch {}
  return selectedGameDir || defaultMinecraftDir();
}
async function installModInto(gameDir) {
  if (!app.isPackaged) throw new Error('Установщик мода доступен в установленной версии приложения.');
  const source = path.join(process.resourcesPath, 'hova-visuals-1.21.11.jar');
  await fs.access(source);
  const modsDir = path.join(gameDir, 'mods');
  await fs.mkdir(modsDir, { recursive: true });
  const target = path.join(modsDir, 'hova-visuals-1.21.11.jar');
  await fs.copyFile(source, target);
  selectedGameDir = gameDir;
  await fs.mkdir(app.getPath('userData'), { recursive: true });
  await fs.writeFile(path.join(app.getPath('userData'), 'minecraft-dir.txt'), gameDir, 'utf8');
  return { ok: true, path: target };
}
async function readGameConfig() {
  const file = path.join(await getGameDir(), 'config', 'hova-visuals.json');
  try { return JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
}
async function writeGameConfig(changes) {
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) throw new Error('Некорректные настройки');
  const allowed = new Set([
    'showFps','showPing','showCoordinates','showArmorHud','showTargetHud','showPotionHud',
    'showTotemCounter','showWorldClock','showHealth','showHunger','showSpeed','showDirection',
    'showNear','showBiome','showDimension','showExperience','showHeldItem','showKeystrokes',
    'showCompass','showCps','showBlockBelow','showBiomeTemp','showDroppedItems','showNearbyMobs',
    'showNearbyEntities','showEffectCount','showArmorAverage','showEmptySlots','showHotbarSlot',
    'showOffhand','showTargetDistance','showTargetBlock','showBlockLight','showSkyLight',
    'showLightLevel','showWeather','showMoonPhase','showDayCount','showChunkCoords','showYawPitch',
    'showMiniSword','showMiniShield','showMiniBow','showMiniCrossbow','showMiniTrident','showMiniTotem',
    'showMiniPotion','showMiniGoldenApple','showMiniPearl','showMiniClock','showMiniCompass',
    'showMiniElytra','showFlightStatus','showHeldDurabilityBar','showArmorDurabilityBars',
    'showEnchantMarker','showHotbarItemName','showEffectIcons','showUseProgress','showOffhandIcon',
    'standaloneFpsEnabled','fpsShowLabel','fpsShowIcon','fpsBoost','animateInventory','animateContainers',
    'animateClickGui','visualsEnabled'
  ]);
  const clean = {};
  for (const [key, value] of Object.entries(changes)) {
    if (!allowed.has(key) || typeof value !== 'boolean') continue;
    clean[key] = value;
  }
  const dir = path.join(await getGameDir(), 'config');
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, 'hova-visuals.json');
  const current = await readGameConfig();
  await fs.writeFile(file, JSON.stringify({ ...current, ...clean }, null, 2), 'utf8');
  return { ok: true, config: { ...current, ...clean } };
}
ipcMain.handle('overlay:config:get', readGameConfig);
ipcMain.handle('overlay:config:set', (_event, changes) => writeGameConfig(changes));
ipcMain.handle('overlay:mod:install', async () => {
  const choice = await dialog.showOpenDialog({ title: 'Выбери папку Minecraft', properties: ['openDirectory','createDirectory'], defaultPath: defaultMinecraftDir() });
  if (choice.canceled || !choice.filePaths[0]) return { canceled: true };
  return installModInto(choice.filePaths[0]);
});

app.whenReady().then(async () => {
  createOverlay();
});
app.on('window-all-closed', () => {});
app.on('before-quit', () => server.close());
