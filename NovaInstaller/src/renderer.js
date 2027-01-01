const $ = id => document.getElementById(id);
let installedExecutable = '';
let installedFolder = '';
let busy = false;

function showScreen(name, step) {
  document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
  $(name).classList.add('active');
  [1,2,3].forEach(number => {
    const dot = $('stepDot' + number);
    dot.classList.toggle('active', number === step);
    dot.classList.toggle('done', number < step);
  });
}
$('minimize').addEventListener('click', () => window.novaSetup.minimize());
$('close').addEventListener('click', () => window.novaSetup.close());
$('toOptions').addEventListener('click', () => showScreen('optionsScreen', 2));
$('toUninstall').addEventListener('click', () => showScreen('uninstallScreen', 2));
$('backWelcomeUninstall').addEventListener('click', () => showScreen('welcomeScreen', 1));
$('startUninstall').addEventListener('click', async () => {
  if (busy) return;
  const removeMinecraftData = $('removeMinecraftData').checked;
  const confirmation = removeMinecraftData
    ? 'Удалить Nova Launcher, Minecraft, все миры, моды и настройки? Это действие нельзя отменить.'
    : 'Удалить только Nova Launcher? Minecraft и все игровые миры останутся на компьютере.';
  if (!confirm(confirmation)) return;
  busy = true;
  $('startUninstall').disabled = true;
  $('uninstallStatus').textContent = 'Удаляем файлы NOVA и ярлыки…';
  try {
    await window.novaSetup.uninstall({ removeMinecraftData });
    $('uninstallStatus').textContent = 'Nova Launcher полностью удалена.';
    $('startUninstall').textContent = 'Удалено ✓';
  } catch (error) {
    $('uninstallStatus').textContent = error.message || 'Не удалось удалить NOVA.';
    $('startUninstall').disabled = false;
    busy = false;
  }
});
$('backWelcome').addEventListener('click', () => showScreen('welcomeScreen', 1));
$('browseFolder').addEventListener('click', async () => {
  const selected = await window.novaSetup.chooseFolder();
  if (selected) $('installPath').value = selected;
});
$('startInstall').addEventListener('click', async () => {
  if (busy) return;
  const destination = $('installPath').value.trim();
  if (!destination) return alert('Укажи папку для установки NOVA.');
  busy = true;
  showScreen('installScreen', 3);
  try {
    const result = await window.novaSetup.install({
      destination,
      desktopShortcut: $('desktopShortcut').checked
    });
    installedFolder = result.destination;
    installedExecutable = result.executable;
    $('donePath').textContent = installedFolder;
    $('progressPercent').textContent = '100%';
    $('progressBar').style.width = '100%';
    $('currentFile').textContent = 'Установка завершена';
    $('installTitle').innerHTML = 'Всё готово!';
    $('installDetail').textContent = 'NOVA успешно установлена на твой компьютер.';
    showScreen('doneScreen', 3);
  } catch (error) {
    busy = false;
    alert(error.message || 'Во время установки произошла ошибка.');
    showScreen('optionsScreen', 2);
  }
});
window.novaSetup.onProgress(data => {
  $('progressPercent').textContent = data.percent + '%';
  $('progressBar').style.width = data.percent + '%';
  $('progressCount').textContent = data.completed + ' из ' + data.total + ' файлов';
  $('currentFile').textContent = 'Установка: ' + data.file;
});
window.novaSetup.onStage(data => {
  $('installTitle').textContent = data.title;
  $('installDetail').textContent = data.detail;
});
$('openFolder').addEventListener('click', () => window.novaSetup.openFolder(installedFolder));
$('launchNova').addEventListener('click', () => window.novaSetup.launch(installedExecutable));

window.novaSetup.defaultPath().then(folder => { $('installPath').value = folder; });
window.novaSetup.isUninstallMode().then(enabled => {
  if (enabled) showScreen('uninstallScreen', 2);
});
