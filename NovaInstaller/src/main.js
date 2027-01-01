const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const { spawn } = require('node:child_process');

let windowRef;
let installing = false;

function createWindow() {
  windowRef = new BrowserWindow({
    width: 1000,
    height: 680,
    minWidth: 900,
    minHeight: 620,
    frame: false,
    resizable: true,
    maximizable: false,
    backgroundColor: '#07100b',
    show: false,
    title: 'Установщик NOVA',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  windowRef.loadFile(path.join(__dirname, 'index.html'));
  windowRef.once('ready-to-show', () => windowRef.show());
}
app.setAppUserModelId('com.novalauncher.installer');
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());

ipcMain.handle('window:minimize', () => windowRef?.minimize());
ipcMain.handle('window:close', () => { if (!installing) app.quit(); });
ipcMain.handle('installer:defaultPath', () => path.join(process.env.LOCALAPPDATA || path.join(app.getPath('home'), 'AppData', 'Local'), 'Programs', 'NovaLauncher'));
ipcMain.handle('installer:chooseFolder', async () => {
  const result = await dialog.showOpenDialog(windowRef, {
    title: 'Выберите папку для установки NOVA',
    defaultPath: path.join(app.getPath('localAppData'), 'Programs', 'NovaLauncher'),
    properties: ['openDirectory', 'createDirectory']
  });
  return result.canceled ? null : result.filePaths[0];
});
ipcMain.handle('installer:openFolder', async (_event, folder) => {
  if (typeof folder !== 'string' || !folder) return;
  await shell.openPath(folder);
});

async function collectFiles(root, relative = '') {
  const entries = await fs.readdir(path.join(root, relative), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const rel = path.join(relative, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(root, rel));
    else if (entry.isFile()) files.push(rel);
  }
  return files;
}

async function copyWithProgress(source, destination, files) {
  let completed = 0;
  for (const relative of files) {
    const from = path.join(source, relative);
    const to = path.join(destination, relative);
    await fs.mkdir(path.dirname(to), { recursive: true });
    await fs.copyFile(from, to);
    completed++;
    if (completed === 1 || completed === files.length || completed % 3 === 0) {
      windowRef.webContents.send('installer:progress', {
        completed,
        total: files.length,
        percent: Math.round((completed / files.length) * 100),
        file: path.basename(relative)
      });
    }
  }
}

ipcMain.handle('installer:install', async (_event, options) => {
  if (installing) throw new Error('Установка уже выполняется.');
  if (process.platform !== 'win32') throw new Error('Этот установщик предназначен для Windows.');
  const requestedDestination = String(options?.destination || '').trim();
  if (!requestedDestination) throw new Error('Выбери папку для установки NOVA.');
  const destination = path.resolve(requestedDestination);
  if (destination === path.parse(destination).root) throw new Error('Выбери отдельную папку для NOVA.');
  installing = true;
  try {
    const payload = path.join(process.resourcesPath, 'payload');
    const executable = path.join(payload, 'NovaLauncher.exe');
    await fs.access(executable);
    const files = await collectFiles(payload);
    if (!files.length) throw new Error('В установочном пакете не найдены файлы NOVA.');
    await fs.mkdir(destination, { recursive: true });
    windowRef.webContents.send('installer:stage', { title: 'Подготавливаем папку', detail: 'Проверяем файлы и создаём место для NOVA' });
    await copyWithProgress(payload, destination, files);

    const installedExe = path.join(destination, 'NovaLauncher.exe');
    const shortcutOptions = {
      target: installedExe,
      cwd: destination,
      description: 'Запуск игрового лаунчера NOVA',
      icon: installedExe,
      iconIndex: 0
    };
    if (options?.desktopShortcut !== false) {
      const desktopLink = path.join(app.getPath('desktop'), 'NOVA.lnk');
      shell.writeShortcutLink(desktopLink, 'create', shortcutOptions);
    }
    const startMenu = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'NOVA');
    await fs.mkdir(startMenu, { recursive: true });
    shell.writeShortcutLink(path.join(startMenu, 'NOVA.lnk'), 'create', shortcutOptions);
    await fs.writeFile(path.join(destination, 'nova-install.json'), JSON.stringify({
      product: 'NovaLauncher',
      version: app.getVersion(),
      installedAt: new Date().toISOString()
    }, null, 2), 'utf8');

    windowRef.webContents.send('installer:stage', { title: 'Всё готово!', detail: 'NOVA установлена и ждёт тебя' });
    return { destination, files: files.length, executable: installedExe };
  } catch (error) {
    throw new Error('Не удалось завершить установку: ' + error.message);
  } finally {
    installing = false;
  }
});

ipcMain.handle('installer:launch', async (_event, executable) => {
  const target = path.resolve(String(executable || ''));
  await fs.access(target);
  const child = spawn(target, [], { detached: true, stdio: 'ignore', cwd: path.dirname(target) });
  child.unref();
  app.quit();
});
