const { app, BrowserWindow, ipcMain, screen } = require('electron');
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

async function installBundledMod() {
  if (!app.isPackaged) return;
  const source = path.join(process.resourcesPath, 'hova-visuals-1.21.11.jar');
  const targetDir = path.join(app.getPath('appData'), '.minecraft', 'mods');
  const target = path.join(targetDir, 'hova-visuals-1.21.11.jar');
  try {
    const fs = require('node:fs/promises');
    await fs.access(source);
    await fs.mkdir(targetDir, { recursive: true });
    let same = false;
    try {
      const [a, b] = await Promise.all([fs.readFile(source), fs.readFile(target)]);
      same = a.equals(b);
    } catch {}
    if (!same) await fs.copyFile(source, target);
    console.log('[NovaVisuals] Fabric mod installed at', target);
  } catch (error) {
    console.error('[NovaVisuals] Could not install bundled Fabric mod:', error);
  }
}

app.whenReady().then(async () => {
  await installBundledMod();
  createOverlay();
});
app.on('window-all-closed', () => {});
app.on('before-quit', () => server.close());
