const content = document.getElementById('content');
const title = document.getElementById('page-title');
const status = document.getElementById('global-status');
let settings = null;

const presets = {
  balanced: { label: 'Сбалансированный', description: 'Умеренная оптимизация без сильного снижения качества.' },
  performance: { label: 'Производительность', description: 'Приоритет частоты кадров и более лёгкой графики.' },
  potato: { label: 'Слабый ПК', description: 'Максимально лёгкий режим для маломощных компьютеров.' }
};
const pages = {
  'Главная': () => `
    <div class="hero"><div><div class="eyebrow green">ТВОЯ ИГРА. ТВОИ ПРАВИЛА.</div><h2>Добро пожаловать<br><em>в Hova Visuals.</em></h2><p>Настраивай приложение и запускай Minecraft из одного места.</p><button class="primary" data-action="launch">▶ Запустить Minecraft</button><p class="hint" id="launch-status"></p></div><div class="orb">H</div></div>
    <div class="section-head"><div class="eyebrow">БЫСТРЫЙ ДОСТУП</div><h3>Центр управления</h3></div>
    <div class="cards">
      <article class="tile" data-go="FPS Boost"><span class="tile-icon">◉</span><h4>Ускорение FPS</h4><p>Выбери профиль производительности.</p><b class="link">Настроить →</b></article>
      <article class="tile" data-go="Визуальные настройки"><span class="tile-icon">✧</span><h4>Визуальные настройки</h4><p>Включай и выключай элементы интерфейса.</p><b class="link">Открыть →</b></article>
      <article class="tile" data-go="Настройки"><span class="tile-icon">⚙</span><h4>Настройки</h4><p>Укажи папку игры и путь к лаунчеру.</p><b class="link">Открыть →</b></article>
    </div>`,
  'FPS Boost': () => `
    <div class="section-head"><div class="eyebrow green">ПРОИЗВОДИТЕЛЬНОСТЬ</div><h3>Профиль FPS</h3><p>Выбери профиль — он сохранится в настройках Hova Visuals.</p></div>
    <div class="cards three">
      <article class="tile"><span class="tile-icon">⚖</span><h4>Сбалансированный</h4><p>Умеренное снижение нагрузки.</p><button class="primary preset" data-preset="balanced">Применить</button></article>
      <article class="tile"><span class="tile-icon">⚡</span><h4>Производительность</h4><p>Приоритет FPS и более лёгкая графика.</p><button class="primary preset" data-preset="performance">Применить</button></article>
      <article class="tile"><span class="tile-icon">▣</span><h4>Слабый ПК</h4><p>Максимально лёгкий профиль.</p><button class="primary preset" data-preset="potato">Применить</button></article>
    </div><div class="tile info"><h4>Текущий профиль</h4><p id="preset-status"></p><p class="hint">Профиль сохраняется в приложении. Для применения графических параметров непосредственно в игре нужна поддержка соответствующих настроек в установленном моде.</p></div>`,
  'Визуальные настройки': () => `
    <div class="section-head"><div class="eyebrow green">ИНТЕРФЕЙС</div><h3>Элементы HUD</h3><p>Измени параметры и сохрани их в приложении.</p></div>
    <div class="tile settings-list">
      <label class="toggle-row"><span><b>Счётчик FPS</b><small>Показывать значение FPS</small></span><input type="checkbox" data-visual="fps"></label>
      <label class="toggle-row"><span><b>Пинг</b><small>Показывать задержку соединения</small></span><input type="checkbox" data-visual="ping"></label>
      <label class="toggle-row"><span><b>Координаты</b><small>Показывать координаты игрока</small></span><input type="checkbox" data-visual="coordinates"></label>
      <label class="toggle-row"><span><b>Частицы</b><small>Настройка отображения частиц (сохраняется в приложении)</small></span><input type="checkbox" data-visual="particles"></label>
    </div><p class="hint">Переключатели сохраняются в приложении. Они не меняют игровые настройки автоматически, если установленная версия мода не поддерживает синхронизацию.</p>`,
  'Профили игры': () => `
    <div class="section-head"><div class="eyebrow green">MINECRAFT</div><h3>Папка игры</h3><p>Укажи расположение .minecraft, чтобы приложение знало, где установлена игра.</p></div>
    <div class="tile"><h4>Папка Minecraft</h4><p id="game-folder" class="path-value"></p><button class="primary" data-action="folder">Выбрать папку .minecraft</button></div>`,
  'Настройки': () => `
    <div class="section-head"><div class="eyebrow green">ПРИЛОЖЕНИЕ</div><h3>Настройки</h3></div>
    <div class="tile"><h4>Minecraft Launcher</h4><p id="launcher-path" class="path-value"></p><button class="primary" data-action="launcher">Выбрать MinecraftLauncher.exe</button><p class="hint">После выбора кнопка «Запустить Minecraft» будет открывать этот лаунчер.</p></div>
    <div class="tile info"><h4>О Hova Visuals</h4><p>Самостоятельное приложение для Windows. Оно не требует NovaLauncher.</p></div>`
};
function setStatus(message, bad=false) {
  status.textContent = message;
  status.classList.toggle('error', bad);
}
function show(page) {
  title.textContent = page;
  content.innerHTML = (pages[page] || pages['Главная'])();
  document.querySelectorAll('.nav').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  if (page === 'FPS Boost') document.getElementById('preset-status').textContent = presets[settings.preset]?.label || presets.balanced.label;
  if (page === 'Визуальные настройки') {
    content.querySelectorAll('[data-visual]').forEach(input => input.checked = !!settings.visuals[input.dataset.visual]);
  }
  if (page === 'Профили игры') document.getElementById('game-folder').textContent = settings.minecraftDir || 'Папка ещё не выбрана';
  if (page === 'Настройки') document.getElementById('launcher-path').textContent = settings.launcherPath || 'Лаунчер ещё не выбран';
}
async function refreshSettings() { settings = await window.hova.getSettings(); }
document.querySelectorAll('.nav').forEach(button => button.addEventListener('click', () => show(button.dataset.page)));
content.addEventListener('click', async event => {
  const go = event.target.closest('[data-go]');
  if (go) return show(go.dataset.go);
  const preset = event.target.closest('[data-preset]');
  if (preset) {
    settings.preset = preset.dataset.preset;
    await window.hova.saveSettings({ preset: settings.preset });
    const label = presets[settings.preset].label;
    document.getElementById('preset-status').textContent = label;
    setStatus('Профиль «' + label + '» сохранён.');
    return;
  }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'launch') {
    const result = await window.hova.launchMinecraft();
    const el = document.getElementById('launch-status');
    if (el) el.textContent = result.message;
    setStatus(result.message, !result.ok);
    if (result.needsSetup) show('Настройки');
  }
  if (action === 'folder') {
    const result = await window.hova.chooseMinecraftFolder();
    if (result) { settings = result; show('Профили игры'); setStatus('Папка Minecraft сохранена.'); }
  }
  if (action === 'launcher') {
    const result = await window.hova.chooseLauncher();
    if (result) { settings = result; show('Настройки'); setStatus('Путь к лаунчеру сохранён.'); }
  }
});
content.addEventListener('change', async event => {
  const input = event.target.closest('[data-visual]');
  if (!input) return;
  settings.visuals[input.dataset.visual] = input.checked;
  await window.hova.saveSettings({ visuals: settings.visuals });
  setStatus('Настройки сохранены.');
});
(async () => { await refreshSettings(); show('Главная'); })();
