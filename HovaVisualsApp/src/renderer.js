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
    <div class="installer-hero">
      <div class="installer-copy"><div class="eyebrow green">МАСТЕР УСТАНОВКИ · FABRIC 1.21.11</div><h2>Всё готово<br><em>для игры.</em></h2><p>Установщик аккуратно добавит Hova Visuals и Fabric API в выбранную папку Minecraft. Остальные файлы игры останутся нетронутыми.</p><div class="installer-tags"><span>✓ Без NovaLauncher</span><span>✓ Без автозапуска игры</span></div></div>
      <div class="installer-art"><div class="installer-ring ring-one"></div><div class="installer-ring ring-two"></div><div class="installer-logo">H</div><span class="art-caption">HOVA / CLIENT VISUALS</span></div>
    </div>
    <div class="installer-grid">
      <div class="tile install-location"><div class="tile-topline"><span class="tile-icon">⌂</span><span class="step-label">ШАГ 01</span></div><h4>Папка Minecraft</h4><p id="install-folder" class="path-value"></p><button class="secondary" data-action="folder">Выбрать папку</button></div>
      <div class="tile install-package"><div class="tile-topline"><span class="tile-icon">▣</span><span class="step-label">ШАГ 02</span></div><h4>Состав пакета</h4><div class="package-line"><span>Hova Visuals</span><b>1.21.11</b></div><div class="package-line"><span>Fabric API</span><b>0.139.5</b></div><div class="package-line"><span>Зависимость</span><b>Fabric Loader 0.18.1+</b></div></div>
    </div>
    <div class="tile install-action">
      <div class="install-action-head"><div><div class="eyebrow green">ПОСЛЕДНИЙ ШАГ</div><h4>Установка компонентов</h4><p id="install-message">Выбери папку игры и нажми кнопку — всё остальное сделает установщик.</p></div><div class="install-state" id="install-state">ОЖИДАНИЕ</div></div>
      <div class="progress-track"><div id="install-progress" class="progress-fill"></div></div>
      <div class="progress-meta"><span id="install-stage">Ожидает запуска</span><b id="install-percent">0%</b></div>
      <button class="primary install-button" data-action="install">Установить Hova Visuals <span>→</span></button>
      <p class="hint install-footnote">Нужен интернет для загрузки Fabric API. Fabric Loader должен быть установлен в профиле игры заранее. Перед установкой закрой Minecraft.</p>
    </div>
  `,
  'Визуальные настройки': () => `
    <div class="section-head"><div class="eyebrow green">ИНТЕРФЕЙС</div><h3>Элементы HUD</h3><p>Измени параметры и сохрани их в приложении.</p></div>
    <div class="settings-tabs"><button class="primary" data-visual-tab="visual">Визуальные</button><button class="secondary" data-visual-tab="combat">Помощь в бою</button></div>
    <div class="tile settings-list">
      <label class="toggle-row"><span><b>Счётчик FPS</b><small>Показывать значение FPS</small></span><input type="checkbox" data-visual="fps"></label>
      <label class="toggle-row"><span><b>Пинг</b><small>Показывать задержку соединения</small></span><input type="checkbox" data-visual="ping"></label>
      <label class="toggle-row"><span><b>Координаты</b><small>Показывать координаты игрока</small></span><input type="checkbox" data-visual="coordinates"></label>
      <label class="toggle-row"><span><b>Armor HUD</b><small>Прочность надетой брони</small></span><input type="checkbox" data-visual="armorHud"></label>
      <label class="toggle-row"><span><b>Target HUD</b><small>Здоровье существа под прицелом</small></span><input type="checkbox" data-visual="targetHud"></label>
      <label class="toggle-row"><span><b>Potion HUD</b><small>Активные эффекты и оставшееся время</small></span><input type="checkbox" data-visual="potionHud"></label>
      <label class="toggle-row"><span><b>Totem Counter</b><small>Количество тотемов в инвентаре</small></span><input type="checkbox" data-visual="totemCounter"></label>
      <label class="toggle-row"><span><b>Игровые часы</b><small>Время суток в мире Minecraft</small></span><input type="checkbox" data-visual="worldClock"></label>
      <label class="toggle-row"><span><b>Health HUD</b><small>Текущее здоровье игрока</small></span><input type="checkbox" data-visual="health"></label>
      <label class="toggle-row"><span><b>Hunger HUD</b><small>Уровень сытости</small></span><input type="checkbox" data-visual="hunger"></label>
      <label class="toggle-row"><span><b>Speed HUD</b><small>Скорость передвижения в блоках в секунду</small></span><input type="checkbox" data-visual="speed"></label>
      <label class="toggle-row"><span><b>Direction HUD</b><small>Направление взгляда игрока</small></span><input type="checkbox" data-visual="direction"></label>
      <label class="toggle-row"><span><b>NEAR</b><small>Игроки поблизости и расстояние до них (до 64 блоков)</small></span><input type="checkbox" data-visual="near"></label>
      <label class="toggle-row"><span><b>Biome HUD</b><small>Название текущего биома</small></span><input type="checkbox" data-visual="biome"></label>
      <label class="toggle-row"><span><b>Dimension HUD</b><small>Текущее измерение: Overworld, Nether или End</small></span><input type="checkbox" data-visual="dimension"></label>
      <label class="toggle-row"><span><b>XP / Level HUD</b><small>Уровень опыта и прогресс полосы</small></span><input type="checkbox" data-visual="experience"></label>
      <label class="toggle-row"><span><b>Held Item HUD</b><small>Предмет в руке и его прочность</small></span><input type="checkbox" data-visual="heldItem"></label>
      <label class="toggle-row"><span><b>Keystrokes HUD</b><small>Подсветка WASD, Shift и пробела при нажатии</small></span><input type="checkbox" data-visual="keystrokes"></label>
      <label class="toggle-row"><span><b>Compass HUD</b><small>Сторона света и угол поворота</small></span><input type="checkbox" data-visual="compass"></label>
      <label class="toggle-row"><span><b>CPS Counter</b><small>Счётчик левых и правых кликов в секунду</small></span><input type="checkbox" data-visual="cps"></label>
      <label class="toggle-row"><span><b>Yaw / Pitch</b><small>Угол поворота и наклон камеры</small></span><input type="checkbox" data-visual="yawPitch"></label>
      <label class="toggle-row"><span><b>Chunk Coords</b><small>Координаты текущего чанка</small></span><input type="checkbox" data-visual="chunkCoords"></label>
      <label class="toggle-row"><span><b>Day Counter</b><small>Номер игрового дня</small></span><input type="checkbox" data-visual="dayCount"></label>
      <label class="toggle-row"><span><b>Moon Phase</b><small>Фаза луны в мире</small></span><input type="checkbox" data-visual="moonPhase"></label>
      <label class="toggle-row"><span><b>Weather HUD</b><small>Ясно, дождь или гроза</small></span><input type="checkbox" data-visual="weather"></label>
      <label class="toggle-row"><span><b>Light Level</b><small>Общий уровень освещения</small></span><input type="checkbox" data-visual="lightLevel"></label>
      <label class="toggle-row"><span><b>Sky Light</b><small>Уровень небесного света</small></span><input type="checkbox" data-visual="skyLight"></label>
      <label class="toggle-row"><span><b>Block Light</b><small>Уровень света от блоков</small></span><input type="checkbox" data-visual="blockLight"></label>
      <label class="toggle-row"><span><b>Target Block</b><small>Название блока под прицелом</small></span><input type="checkbox" data-visual="targetBlock"></label>
      <label class="toggle-row"><span><b>Target Distance</b><small>Расстояние до точки под прицелом</small></span><input type="checkbox" data-visual="targetDistance"></label>
      <label class="toggle-row"><span><b>Offhand HUD</b><small>Предмет во второй руке</small></span><input type="checkbox" data-visual="offhand"></label>
      <label class="toggle-row"><span><b>Hotbar Slot</b><small>Номер выбранного слота</small></span><input type="checkbox" data-visual="hotbarSlot"></label>
      <label class="toggle-row"><span><b>Empty Slots</b><small>Количество пустых слотов инвентаря</small></span><input type="checkbox" data-visual="emptySlots"></label>
      <label class="toggle-row"><span><b>Armor Average</b><small>Средняя прочность брони</small></span><input type="checkbox" data-visual="armorAverage"></label>
      <label class="toggle-row"><span><b>Effect Counter</b><small>Количество активных эффектов</small></span><input type="checkbox" data-visual="effectCount"></label>
      <label class="toggle-row"><span><b>Nearby Entities</b><small>Количество сущностей в радиусе 16 блоков</small></span><input type="checkbox" data-visual="nearbyEntities"></label>
      <label class="toggle-row"><span><b>Nearby Mobs</b><small>Количество мобов в радиусе 32 блоков</small></span><input type="checkbox" data-visual="nearbyMobs"></label>
      <label class="toggle-row"><span><b>Dropped Items</b><small>Предметы на земле поблизости</small></span><input type="checkbox" data-visual="droppedItems"></label>
      <label class="toggle-row"><span><b>Biome Temperature</b><small>Температура текущего биома</small></span><input type="checkbox" data-visual="biomeTemp"></label>
      <label class="toggle-row"><span><b>Block Underfoot</b><small>Название блока под ногами</small></span><input type="checkbox" data-visual="blockBelow"></label>
      <label class="toggle-row"><span><b>Мини-меч</b><small>Иконка меча, когда он в руке</small></span><input type="checkbox" data-visual="miniSword"></label>
      <label class="toggle-row"><span><b>Мини-щит</b><small>Иконка щита в руке</small></span><input type="checkbox" data-visual="miniShield"></label>
      <label class="toggle-row"><span><b>Мини-лук</b><small>Иконка лука в руке</small></span><input type="checkbox" data-visual="miniBow"></label>
      <label class="toggle-row"><span><b>Мини-арбалет</b><small>Иконка арбалета в руке</small></span><input type="checkbox" data-visual="miniCrossbow"></label>
      <label class="toggle-row"><span><b>Мини-трезубец</b><small>Иконка трезубца в руке</small></span><input type="checkbox" data-visual="miniTrident"></label>
      <label class="toggle-row"><span><b>Мини-тотем</b><small>Иконка тотема в руке</small></span><input type="checkbox" data-visual="miniTotem"></label>
      <label class="toggle-row"><span><b>Мини-зелье</b><small>Иконка зелья в руке</small></span><input type="checkbox" data-visual="miniPotion"></label>
      <label class="toggle-row"><span><b>Золотое яблоко</b><small>Иконка золотого яблока в руке</small></span><input type="checkbox" data-visual="miniGoldenApple"></label>
      <label class="toggle-row"><span><b>Эндер-жемчуг</b><small>Иконка жемчуга в руке</small></span><input type="checkbox" data-visual="miniPearl"></label>
      <label class="toggle-row"><span><b>Часы</b><small>Иконка часов в руке</small></span><input type="checkbox" data-visual="miniClock"></label>
      <label class="toggle-row"><span><b>Компас-предмет</b><small>Иконка компаса в руке</small></span><input type="checkbox" data-visual="miniCompass"></label>
      <label class="toggle-row"><span><b>Элитры</b><small>Иконка элитр, если они надеты</small></span><input type="checkbox" data-visual="miniElytra"></label>
      <label class="toggle-row"><span><b>Статус полёта</b><small>Индикатор полёта на элитрах</small></span><input type="checkbox" data-visual="flightStatus"></label>
      <label class="toggle-row"><span><b>Прочность в руке</b><small>Полоска прочности выбранного предмета</small></span><input type="checkbox" data-visual="heldDurabilityBar"></label>
      <label class="toggle-row"><span><b>Прочность брони</b><small>Полоски прочности элементов брони</small></span><input type="checkbox" data-visual="armorDurabilityBars"></label>
      <label class="toggle-row"><span><b>Зачарования</b><small>Метка ✦ для зачарованного предмета</small></span><input type="checkbox" data-visual="enchantMarker"></label>
      <label class="toggle-row"><span><b>Название над хотбаром</b><small>Название выбранного предмета над хотбаром</small></span><input type="checkbox" data-visual="hotbarItemName"></label>
      <label class="toggle-row"><span><b>Иконки эффектов</b><small>Иконки активных эффектов</small></span><input type="checkbox" data-visual="effectIcons"></label>
      <label class="toggle-row"><span><b>Использование предмета</b><small>Полоса прогресса использования предмета</small></span><input type="checkbox" data-visual="useProgress"></label>
      <label class="toggle-row"><span><b>Иконка второй руки</b><small>Мини-иконка предмета во второй руке</small></span><input type="checkbox" data-visual="offhandIcon"></label>
    </div><p class="hint">Изменения записываются в .minecraft/config/hova-visuals.json. Если Minecraft уже открыт, перезапусти игру, чтобы перечитать настройки.</p>`,
  'Профили игры': () => `
    <div class="section-head"><div class="eyebrow green">MINECRAFT</div><h3>Папка игры</h3><p>Укажи расположение .minecraft, чтобы приложение знало, где установлена игра.</p></div>
    <div class="tile"><h4>Папка Minecraft</h4><p id="game-folder" class="path-value"></p><button class="primary" data-action="folder">Выбрать папку .minecraft</button></div>`,
  'Настройки': () => `
    <div class="section-head"><div class="eyebrow green">ПРИЛОЖЕНИЕ</div><h3>Настройки</h3></div>
    <div class="tile"><h4>Клавиша открытия меню</h4><p class="hint">Выбери клавишу. После изменения полностью перезапусти Minecraft.</p><select id="open-menu-key" class="setting-select"><option value="295">F6 (по умолчанию)</option><option value="296">F7</option><option value="297">F8</option><option value="298">F9</option><option value="299">F10</option><option value="300">F11</option><option value="301">F12</option><option value="344">Right Shift</option><option value="340">Left Shift</option><option value="345">Right Ctrl</option><option value="341">Left Ctrl</option><option value="346">Right Alt</option><option value="342">Left Alt</option><option value="268">Home</option><option value="260">Insert</option><option value="269">End</option></select><p id="key-save-status" class="hint">Текущая клавиша: F6</p></div>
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
    const combatKeys = new Set(['armorHud','targetHud','potionHud','totemCounter','keystrokes','cps','targetDistance','targetBlock','heldDurabilityBar','armorDurabilityBars','enchantMarker','effectIcons','useProgress','offhandIcon','miniSword','miniShield','miniBow','miniCrossbow','miniTrident','miniTotem','miniPotion','miniGoldenApple','miniPearl']);
    content.querySelectorAll('[data-visual]').forEach(input => {
      input.checked = !!settings.visuals[input.dataset.visual];
      input.closest('.toggle-row').dataset.group = combatKeys.has(input.dataset.visual) ? 'combat' : 'visual';
    });
    content.querySelectorAll('[data-visual-tab]').forEach(button => button.addEventListener('click', () => {
      const group = button.dataset.visualTab;
      content.querySelectorAll('[data-visual-tab]').forEach(tab => {
        tab.classList.toggle('primary', tab.dataset.visualTab === group);
        tab.classList.toggle('secondary', tab.dataset.visualTab !== group);
      });
      content.querySelectorAll('.toggle-row').forEach(row => row.style.display = row.dataset.group === group ? 'flex' : 'none');
    }));
    content.querySelectorAll('.toggle-row').forEach(row => row.style.display = row.dataset.group === 'visual' ? 'flex' : 'none');
  }
  if (page === 'Профили игры') document.getElementById('game-folder').textContent = settings.minecraftDir || 'Папка ещё не выбрана';
  if (page === 'Настройки') {
    document.getElementById('game-folder').textContent = settings.minecraftDir || 'Папка ещё не выбрана';
    const keySelect = document.getElementById('open-menu-key');
    keySelect.value = String(settings.openMenuKey ?? 295);
    document.getElementById('key-save-status').textContent = 'Клавиша открытия: ' + (keySelect.selectedOptions[0]?.textContent || 'F6');
  }
  if (page === 'Установка мода') {
    document.getElementById('install-folder').textContent = settings.minecraftDir || 'Папка ещё не выбрана';
    const installButton = content.querySelector('[data-action="install"]');
    if (installButton) installButton.disabled = !settings.minecraftDir;
  }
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
    button.disabled = true;
    button.innerHTML = 'Установка… <span>◌</span>';
    document.getElementById('install-state').textContent = 'В ПРОЦЕССЕ';
    document.getElementById('install-state').classList.remove('success');
    document.getElementById('install-progress').style.width = '3%';
    try {
      const result = await window.hova.installMod();
      setStatus('Hova Visuals и Fabric API установлены.');
      document.getElementById('install-state').textContent = 'ГОТОВО';
      document.getElementById('install-state').classList.add('success');
      document.getElementById('install-message').textContent = 'Компоненты успешно установлены. Теперь можно открыть Minecraft Launcher вручную.';
      document.getElementById('install-stage').textContent = 'Установка завершена';
      document.getElementById('install-percent').textContent = '100%';
      document.getElementById('install-progress').style.width = '100%';
      button.innerHTML = 'Установлено <span>✓</span>';
      button.disabled = true;
    } catch (error) {
      setStatus(error.message || 'Не удалось установить мод.', true);
      document.getElementById('install-state').textContent = 'ОШИБКА';
      document.getElementById('install-message').textContent = error.message || 'Не удалось завершить установку. Проверь папку и подключение к интернету.';
      document.getElementById('install-stage').textContent = 'Установка прервана';
      button.disabled = false;
      button.innerHTML = 'Повторить установку <span>↻</span>';
    }
    return;
  }
    if (action === 'folder') {
    const result = await window.hova.chooseMinecraftFolder();
    if (result) { settings = result; show(title.textContent === 'Установка мода' ? 'Установка мода' : 'Настройки'); setStatus('Папка Minecraft сохранена, конфиг мода обновлён.'); }
  }
  });
content.addEventListener('change', async event => {
  const keySelect = event.target.closest('#open-menu-key');
  if (keySelect) {
    settings.openMenuKey = Number(keySelect.value);
    await window.hova.saveSettings({ openMenuKey: settings.openMenuKey });
    document.getElementById('key-save-status').textContent = 'Клавиша сохранена: ' + (keySelect.selectedOptions[0]?.textContent || 'выбрана') + '. Перезапусти Minecraft.';
    setStatus('Клавиша открытия меню сохранена в конфиг мода.');
    return;
  }
  const input = event.target.closest('[data-visual]');
  if (!input) return;
  settings.visuals[input.dataset.visual] = input.checked;
  await window.hova.saveSettings({ visuals: settings.visuals });
  setStatus(settings.minecraftDir ? 'Настройки сохранены и синхронизированы с .minecraft.' : 'Настройки сохранены. Сначала выбери папку .minecraft в разделе «Настройки».');
});
window.hova.onInstallProgress(progress => {
  if (title.textContent !== 'Установка мода') return;
  document.getElementById('install-progress').style.width = progress.percent + '%';
  document.getElementById('install-percent').textContent = progress.percent + '%';
  document.getElementById('install-stage').textContent = progress.stage === 'download' ? 'Загрузка' : progress.stage === 'prepare' ? 'Подготовка файлов' : progress.stage === 'install' ? 'Копирование компонентов' : 'Готово';
  document.getElementById('install-message').textContent = progress.message;
});
(async () => { await refreshSettings(); show('Главная'); })();
