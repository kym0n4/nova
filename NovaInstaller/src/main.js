const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const { spawn, spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const uninstallKey = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\NovaLauncher';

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
    show: true,
    title: 'Установщик NOVA',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false
    }
  });
  windowRef.loadFile(path.join(__dirname, 'index.html')).catch(error => {
    dialog.showErrorBox('Не удалось открыть установщик NOVA', error.message);
    app.quit();
  });
}
app.setAppUserModelId('com.novalauncher.installer');
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());

ipcMain.handle('window:minimize', () => windowRef?.minimize());
ipcMain.handle('window:close', () => { if (!installing) app.quit(); });
ipcMain.handle('installer:isUninstallMode', () => process.argv.includes('--uninstall'));
ipcMain.handle('installer:defaultPath', () => path.join(process.env.LOCALAPPDATA || path.join(app.getPath('home'), 'AppData', 'Local'), 'Programs', 'NovaLauncher'));
ipcMain.handle('installer:chooseFolder', async () => {
  const result = await dialog.showOpenDialog(windowRef, {
    title: 'Выберите папку для установки NOVA',
    defaultPath: path.join(process.env.LOCALAPPDATA || path.join(app.getPath('home'), 'AppData', 'Local'), 'Programs', 'NovaLauncher'),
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
  let nextIndex = 0;
  const workerCount = Math.min(8, Math.max(1, files.length));
  const report = relative => {
    completed++;
    if (completed === 1 || completed === files.length || completed % 2 === 0) {
      windowRef.webContents.send('installer:progress', {
        completed,
        total: files.length,
        percent: Math.round((completed / files.length) * 100),
        file: path.basename(relative)
      });
    }
  };
  async function worker() {
    while (true) {
      const index = nextIndex++;
      if (index >= files.length) return;
      const relative = files[index];
      const from = path.join(source, relative);
      const to = path.join(destination, relative);
      await fs.mkdir(path.dirname(to), { recursive: true });
      let lastError;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          await fs.copyFile(from, to);
          lastError = null;
          break;
        } catch (error) {
          lastError = error;
          if (error.code !== 'EBUSY' && error.code !== 'EPERM' && error.code !== 'ENOENT') break;
          await new Promise(resolve => setTimeout(resolve, 150 * (attempt + 1)));
        }
      }
      if (lastError) {
        throw new Error('Не удалось скопировать файл "' + relative + '": ' + lastError.message);
      }
      report(relative);
    }
  }
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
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
      description: 'Nova Launcher — игровой лаунчер',
      icon: installedExe,
      iconIndex: 0
    };
    if (options?.desktopShortcut !== false) {
      const desktopLink = path.join(app.getPath('desktop'), 'Nova Launcher.lnk');
      shell.writeShortcutLink(desktopLink, 'create', shortcutOptions);
    }
    const startMenu = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Nova Launcher');
    await fs.mkdir(startMenu, { recursive: true });
    shell.writeShortcutLink(path.join(startMenu, 'Nova Launcher.lnk'), 'create', shortcutOptions);
    await fs.writeFile(path.join(destination, 'nova-install.json'), JSON.stringify({
      product: 'NovaLauncher',
      version: app.getVersion(),
      installedAt: new Date().toISOString()
    }, null, 2), 'utf8');
    await fs.mkdir(app.getPath('userData'), { recursive: true });
    await fs.writeFile(path.join(app.getPath('userData'), 'install-location.json'), JSON.stringify({ destination }, null, 2), 'utf8');
    const portableExe = process.env.PORTABLE_EXECUTABLE_FILE;
    if (!portableExe) throw new Error('Не удалось определить файл установщика для регистрации удаления.');
    const uninstallerDir = path.join(process.env.LOCALAPPDATA || app.getPath('userData'), 'NovaLauncherUninstaller');
    await fs.mkdir(uninstallerDir, { recursive: true });
    // Never overwrite the previous uninstaller: Windows may still have it open
    // (or Defender may be scanning it), which causes EPERM on copyFile.
    const uninstallerExe = path.join(uninstallerDir, 'NovaLauncher-Uninstall-' + randomUUID() + '.exe');
    await fs.copyFile(portableExe, uninstallerExe, fs.constants?.COPYFILE_EXCL || 1);
    const uninstallCommand = '"' + uninstallerExe + '" --uninstall';
    const registryValues = [
      ['DisplayName', 'Nova Launcher'],
      ['DisplayVersion', app.getVersion()],
      ['Publisher', 'LINE TEAM'],
      ['InstallLocation', destination],
      ['DisplayIcon', installedExe],
      ['UninstallString', uninstallCommand],
      ['QuietUninstallString', uninstallCommand],
      ['NoModify', '1'],
      ['NoRepair', '1']
    ];
    for (const [name, value] of registryValues) {
      const result = spawnSync('reg.exe', ['add', uninstallKey, '/v', name, '/t', 'REG_SZ', '/d', String(value), '/f'], { windowsHide: true, encoding: 'utf8' });
      if (result.status !== 0) throw new Error('Не удалось зарегистрировать Nova Launcher в списке приложений: ' + (result.stderr || result.stdout || 'ошибка реестра'));
    }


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


ipcMain.handle('installer:uninstall', async (_event, options = {}) => {
  if (installing) throw new Error('Дождись завершения установки.');
  const report = (percent, title, detail) => {
    if (!windowRef || windowRef.isDestroyed()) return;
    windowRef.webContents.send('installer:progress', { completed: percent, total: 100, percent, file: title });
    windowRef.webContents.send('installer:stage', { title, detail });
  };
  const defaultDestination = path.join(process.env.LOCALAPPDATA || path.join(app.getPath('home'), 'AppData', 'Local'), 'Programs', 'NovaLauncher');
  const locationFile = path.join(app.getPath('userData'), 'install-location.json');
  let destination = defaultDestination;
  try {
    const saved = JSON.parse(await fs.readFile(locationFile, 'utf8'));
    if (typeof saved.destination === 'string' && saved.destination.trim()) destination = path.resolve(saved.destination);
  } catch {}
  const markerPath = path.join(destination, 'nova-install.json');
  const executablePath = path.join(destination, 'NovaLauncher.exe');
  try {
    const marker = JSON.parse(await fs.readFile(markerPath, 'utf8'));
    if (marker.product !== 'NovaLauncher') throw new Error('Не удалось подтвердить, что это папка NOVA.');
    await fs.access(executablePath);
  } catch (error) {
    throw new Error('Установка NOVA не найдена в стандартной папке. Если ты устанавливал её в другое место, сначала удали её вручную. ' + error.message);
  }

  report(8, 'Подготавливаем удаление…', 'Проверяем файлы и настройки NOVA');
  const desktop = app.getPath('desktop');
  const appData = app.getPath('appData');
  const userStartMenu = path.join(appData, 'Microsoft', 'Windows', 'Start Menu', 'Programs');
  const commonStartMenu = path.join(process.env.ProgramData || 'C:\\ProgramData', 'Microsoft', 'Windows', 'Start Menu', 'Programs');
  const commonDesktop = path.join(process.env.PUBLIC || 'C:\\Users\\Public', 'Desktop');
  const shortcutNames = ['Nova Launcher.lnk', 'NovaLauncher.lnk', 'NOVA.lnk'];
  const shortcutFiles = [
    ...shortcutNames.map(name => path.join(desktop, name)),
    ...shortcutNames.map(name => path.join(commonDesktop, name)),
    ...shortcutNames.map(name => path.join(userStartMenu, name)),
    ...shortcutNames.map(name => path.join(commonStartMenu, name)),
    path.join(userStartMenu, 'Nova Launcher', 'Nova Launcher.lnk'),
    path.join(commonStartMenu, 'Nova Launcher', 'Nova Launcher.lnk')
  ];
  const registryResult = spawnSync('reg.exe', ['delete', uninstallKey, '/f'], { windowsHide: true, encoding: 'utf8' });
  if (registryResult.status !== 0 && registryResult.status !== 1) throw new Error('Не удалось удалить запись NOVA из списка приложений.');
  report(25, 'Удаляем ярлыки…', 'Убираем ярлыки NOVA с рабочего стола и из меню Пуск');
  // Remove both the normal user shortcuts and possible all-users shortcuts.
  await Promise.all(shortcutFiles.map(file => fs.rm(file, { force: true }).catch(() => {})));
  await Promise.all([
    fs.rm(path.join(userStartMenu, 'Nova Launcher'), { recursive: true, force: true }).catch(() => {}),
    fs.rm(path.join(commonStartMenu, 'Nova Launcher'), { recursive: true, force: true }).catch(() => {})
  ]);

  report(45, 'Закрываем NOVA…', 'Завершаем работу лаунчера перед удалением');
  // The launcher may still be running from its install folder and lock its own EXE.
  // Stop only NovaLauncher.exe (not java.exe / Minecraft), then retry deletion.
  spawnSync('taskkill.exe', ['/IM', 'NovaLauncher.exe', '/T', '/F'], { windowsHide: true, encoding: 'utf8' });
  await new Promise(resolve => setTimeout(resolve, 500));
  report(55, 'Удаляем NOVA…', 'Удаляем файлы лаунчера');
  let directoryRemoved = false;
  let lastRemoveError;
  for (let attempt = 0; attempt < 12; attempt++) {
    try {
      await fs.rm(destination, { recursive: true, force: true, maxRetries: 2, retryDelay: 250 });
      directoryRemoved = true;
      break;
    } catch (error) {
      lastRemoveError = error;
      if (!['EBUSY', 'EPERM', 'ENOTEMPTY'].includes(error.code)) throw error;
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  // If Windows/Defender still holds a file open, let a hidden PowerShell
  // cleanup finish after this uninstaller exits instead of showing an error.
  if (!directoryRemoved) {
    const deferred = "for ($i=0; $i -lt 40; $i++) { try { Remove-Item -LiteralPath '" + destination.replace(/'/g, "''") + "' -Recurse -Force -ErrorAction Stop; break } catch { Start-Sleep -Milliseconds 750 } }";
    const deferredCleanup = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', deferred], { detached: true, stdio: 'ignore', windowsHide: true });
    deferredCleanup.unref();
    report(68, 'Завершаем удаление…', 'Windows временно удерживает файлы. Очистка продолжится автоматически после закрытия удаляющей программы.');
  }

  if (options.removeMinecraftData === true) {
    report(72, 'Удаляем Minecraft…', 'Удаляем .minecraft, миры, моды и настройки');
    const minecraftDirectory = path.join(app.getPath('appData'), '.minecraft');
    await fs.rm(minecraftDirectory, { recursive: true, force: true, maxRetries: 3, retryDelay: 250 });
  } else {
    report(82, 'Сохраняем Minecraft…', 'Игровые миры и настройки остаются на компьютере');
  }

  await fs.rm(locationFile, { force: true });
  const uninstallerDir = path.join(process.env.LOCALAPPDATA || app.getPath('userData'), 'NovaLauncherUninstaller');
  report(100, 'Удаление завершено!', 'NOVA удалена. Это окно закроется автоматически.');
  const cleanupCommand = "Start-Sleep -Seconds 3; for ($i=0; $i -lt 30; $i++) { try { Remove-Item -LiteralPath '" + uninstallerDir.replace(/'/g, "''") + "' -Recurse -Force -ErrorAction Stop; break } catch { Start-Sleep -Milliseconds 750 } }";
  const cleanup = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', cleanupCommand], { detached: true, stdio: 'ignore', windowsHide: true });
  cleanup.unref();
  await new Promise(resolve => setTimeout(resolve, 900));
  app.quit();
  return { removed: true };
});
