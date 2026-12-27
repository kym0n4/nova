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
    <div class="hero"><div><div class="eyebrow green">ТВОЯ ИГРА. ТВОИ ПРАВИЛА.</div><h2>Добро пожаловать<br><em>в Hova Visuals.</em></h2><p>Открой свой лаунчер, настрой визуалы здесь и заходи в игру.</p><p class="hint">Сначала открой Minecraft Launcher самостоятельно. Настройки визуалов применятся в игре автоматически.</p></div><div class="orb">H</div></div>
    <div class="section-head"><div class="eyebrow">БЫСТРЫЙ ДОСТУП</div><h3>Центр управления</h3></div>
    <div class="cards">
      <article class="tile" data-go="FPS Boost"><span class="tile-icon">◉</span><h4>Ускорение FPS</h4><p>Выбери профиль производительности приложения.</p><b class="link">Настроить →</b></article>
      <article class="tile" data-go="Визуальные настройки"><span class="tile-icon">✧</span><h4>Визуальные настройки</h4><p>Включай и выключай элементы интерфейса.</p><b class="link">Открыть →</b></article>
      <article class="tile" data-go="Настройки"><span class="tile-icon">⚙</span><h4>Настройки</h4><p>Укажи папку .minecraft для синхронизации настроек.</p><b class="link">Открыть →</b></article>
    </div>`,
  'FPS Boost': () => `
    <div class="section-head"><div class="eyebrow green">ПРОИЗВОДИТЕЛЬНОСТЬ</div><h3>Профиль FPS</h3><p>Выбери профиль — он сохранится в настройках Hova Visuals.</p></div>
    <div class="cards three">
      <article class="tile"><span class="tile-icon">⚖</span><h4>Сбалансированный</h4><p>Умеренное снижение нагрузки.</p><button class="primary preset" data-preset="balanced">Применить</button></article>
      <article class="tile"><span class="tile-icon">⚡</span><h4>Производительность</h4><p>Приоритет FPS и более лёгкая графика.</p><button class="primary preset" data-preset="performance">Применить</button></article>
      <article class="tile"><span class="tile-icon">▣</span><h4>Слабый ПК</h4><p>Максимально лёгкий профиль.</p><button class="primary preset" data-preset="potato">Применить</button></article>
    </div><div class="tile info"><h4>Текущий профиль</h4><p id="preset-status"></p><p class="hint">Профиль сохраняется в приложении. Для применения графических параметров непосредственно в игре нужна поддержка соответствующих настроек в установленном моде.</p></div>`,
  'Установка мода': () => `
    <div class="section-head"><div class="eyebrow green">MINECRAFT 1.21.11</div><h3>Установка Hova Visuals</h3><p>Установи мод и Fabric API прямо в папку mods. Лаунчер Minecraft запускать не нужно — открой его самостоятельно после установки.</p></div>
    <div class="tile"><h4>Папка игры</h4><p id="install-folder" class="path-value"></p><button class="secondary" data-action="folder">Выбрать папку .minecraft</button></div>
    <div class="tile info"><h4>Что будет установлено</h4><p>Hova Visuals для Minecraft 1.21.11 и Fabric API 0.139.5.</p><p class="hint">Fabric Loader 0.18.1 или новее должен быть установлен в выбранный профиль Minecraft заранее.</p><button class="primary" data-action="install">Установить мод в папку mods</button></div>
  `,
  'Визуальные настройки': () => `
    <div class="section-head"><div class="eyebrow green">ИНТЕРФЕЙС</div><h3>Элементы HUD</h3><p>Измени параметры и сохрани их в приложении.</p></div>
    <div class="tile settings-list">
      <label class="toggle-row"><span><b>Счётчик FPS</b><small>Показывать значение FPS</small></span><input type="checkbox" data-visual="fps"></label>
      <label class="toggle-row"><span><b>Пинг</b><small>Показывать задержку соединения</small></span><input type="checkbox" data-visual="ping"></label>
      <label class="toggle-row"><span><b>Координаты</b><small>Показывать координаты игрока</small></span><input type="checkbox" data-visual="coordinates"></label>
      <label class="toggle-row"><span><b>Armor HUD</b><small>Прочность надетой брони</small></span><input type="checkbox" data-visual="armorHud"></label>
      <label class="toggle-row"><span><b>Target HUD</b><small>Здоровье существа под прицелом</small></span><input type="checkbox" data-visual="targetHud"></label>
      
    </div><p class="hint">Изменения записываются в .minecraft/config/hova-visuals.json. Если Minecraft уже открыт, перезапусти игру, чтобы перечитать настройки.</p>`,
  'Профили игры': () => `
    <div class="section-head"><div class="eyebrow green">MINECRAFT</div><h3>Папка игры</h3><p>Укажи расположение .minecraft, чтобы приложение знало, где установлена игра.</p></div>
    <div class="tile"><h4>Папка Minecraft</h4><p id="game-folder" class="path-value"></p><button class="primary" data-action="folder">Выбрать папку .minecraft</button></div>`,
  'Настройки': () => `
    <div class="section-head"><div class="eyebrow green">ПРИЛОЖЕНИЕ</div><h3>Настройки</h3></div>
    <div class="tile"><h4>Папка Minecraft</h4><p id="game-folder" class="path-value"></p><button class="primary" data-action="folder">Выбрать папку .minecraft</button><p class="hint">Сюда Hova Visuals записывает игровые настройки. Сам лаунчер открывай вручную.</p></div>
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
  if (page === 'Настройки') document.getElementById('game-folder').textContent = settings.minecraftDir || 'Папка ещё не выбрана';
  if (page === 'Установка мода') document.getElementById('install-folder').textContent = settings.minecraftDir || 'Папка ещё не выбрана';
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
  if (action === 'install') {
    const button = event.target.closest('[data-action="install"]');
    button.disabled = true; button.textContent = 'Установка...';
    try {
      const result = await window.hova.installMod();
      setStatus('Мод и Fabric API установлены в ' + result.folder);
      button.textContent = 'Установлено';
    } catch (error) {
      setStatus(error.message || 'Не удалось установить мод.', true);
      button.disabled = false; button.textContent = 'Повторить установку';
    }
    return;
  }
    if (action === 'folder') {
    const result = await window.hova.chooseMinecraftFolder();
    if (result) { settings = result; show(title.textContent === 'Установка мода' ? 'Установка мода' : 'Настройки'); setStatus('Папка Minecraft сохранена, конфиг мода обновлён.'); }
  }
  });
content.addEventListener('change', async event => {
  const input = event.target.closest('[data-visual]');
  if (!input) return;
  settings.visuals[input.dataset.visual] = input.checked;
  await window.hova.saveSettings({ visuals: settings.visuals });
  setStatus(settings.minecraftDir ? 'Настройки сохранены и синхронизированы с .minecraft.' : 'Настройки сохранены. Сначала выбери папку .minecraft в разделе «Настройки».');
});
(async () => { await refreshSettings(); show('Главная'); })();
