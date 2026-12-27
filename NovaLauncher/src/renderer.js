'use strict';

/*
 * NovaLauncher renderer — rebuilt as isolated, failure-tolerant modules.
 * A failed optional service must never disable navigation or other sections.
 */
(() => {
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const api = window.nova || {};
  let createdServer = null;
  let visualConfig = {};
  let currentCatalog = { mods: [], packs: [] };

  const report = (id, message) => { const node = $(id); if (node) node.textContent = String(message ?? ''); };
  const setDisabled = (id, value) => { const node = $(id); if (node) node.disabled = !!value; };
  const on = (id, event, handler) => { const node = $(id); if (node) node.addEventListener(event, e => { Promise.resolve(handler(e)).catch(err => report('homeMessage', 'Ошибка: ' + (err?.message || err))); }); };
  const call = async (name, ...args) => {
    if (typeof api[name] !== 'function') throw new Error('Функция лаунчера недоступна: ' + name);
    return api[name](...args);
  };
  const safe = async (label, fn) => {
    try { await fn(); }
    catch (error) { console.error('[Nova][' + label + ']', error); }
  };
  const setText = (id, value) => { const node = $(id); if (node) node.textContent = value; };
  const fillSelect = (id, items, selected) => {
    const node = $(id); if (!node) return;
    node.replaceChildren();
    items.forEach(item => {
      const option = document.createElement('option');
      option.value = String(item.value);
      option.textContent = String(item.label);
      node.appendChild(option);
    });
    if (selected != null && items.some(x => String(x.value) === String(selected))) node.value = String(selected);
  };
  const showPage = page => {
    if (!$('page-' + page)) return;
    all('.page').forEach(node => node.classList.toggle('active', node.id === 'page-' + page));
    all('.nav[data-page]').forEach(node => node.classList.toggle('active', node.dataset.page === page));
    if (page === 'mods') safe('mods', () => loadFiles('mods'));
    if (page === 'packs') safe('packs', () => loadFiles('resourcepacks'));
    if (page === 'visuals') safe('visuals', loadVisuals);
    if (page === 'folder') safe('folder', loadFolder);
  };

  // Navigation is initialized first and does not depend on any backend call.
  all('.nav[data-page]').forEach(button => button.addEventListener('click', () => showPage(button.dataset.page)));
  all('[data-url]').forEach(button => button.addEventListener('click', () => safe('open-link', () => call('openLink', button.dataset.url))));
  all('[data-visual-tab]').forEach(button => button.addEventListener('click', () => {
    const settings = button.dataset.visualTab === 'settings';
    all('[data-visual-tab]').forEach(tab => tab.classList.toggle('active', tab === button));
    if ($('visualSettingsPanel')) $('visualSettingsPanel').hidden = !settings;
    if ($('visualModesGrid')) $('visualModesGrid').hidden = settings;
    if ($('visualModeFilters')) $('visualModeFilters').hidden = settings;
    if (settings) safe('visual-settings', loadVisuals);
  }));

  // Nickname and local preferences.
  const getNick = () => (localStorage.getItem('nova-nick') || 'NovaPlayer');
  const setNick = value => {
    ['nickname', 'settingsNick'].forEach(id => { if ($(id)) $(id).value = value; });
    setText('sideNick', value || 'Игрок');
    setText('statNick', value || 'Игрок');
  };
  const saveNick = () => {
    const value = ($('nickname')?.value || '').trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(value)) {
      report('homeMessage', 'Ник должен содержать 3–16 символов: латиница, цифры или _.');
      return false;
    }
    localStorage.setItem('nova-nick', value);
    setNick(value);
    report('homeMessage', 'Ник сохранён: ' + value);
    return true;
  };
  setNick(getNick());
  on('saveNick', 'click', saveNick);
  on('saveSettingsNick', 'click', () => { if ($('nickname') && $('settingsNick')) $('nickname').value = $('settingsNick').value; saveNick(); });
  on('settingsNick', 'input', () => { if ($('nickname')) $('nickname').value = $('settingsNick').value; });

  // Version list and game launch/install.
  const rememberChoice = () => {
    const version = $('homeVersion')?.value || $('versionSelect')?.value || '';
    const loader = $('loaderSelect')?.value || 'vanilla';
    if (version) localStorage.setItem('nova-game-version', version);
    localStorage.setItem('nova-game-loader', loader);
    if ($('homeVersion') && $('versionSelect')) $('versionSelect').value = version;
  };
  on('homeVersion', 'change', rememberChoice);
  on('versionSelect', 'change', () => { if ($('homeVersion')) $('homeVersion').value = $('versionSelect').value; rememberChoice(); });
  on('loaderSelect', 'change', rememberChoice);

  async function loadVersions() {
    report('versionMessage', 'Получаем список версий…');
    const data = await call('listVersions');
    const versions = Array.isArray(data?.versions) ? data.versions : [];
    const items = versions.slice(0, 150).map(v => ({ value: v.id || v, label: v.id || v }));
    if (!items.length) throw new Error('Список версий пуст.');
    const latest = data?.latest?.release || items[0].value;
    const saved = localStorage.getItem('nova-game-version') || latest;
    ['homeVersion', 'versionSelect', 'serverVersion', 'modsGameVersion', 'packsGameVersion', 'visualsGameVersion'].forEach(id => {
      const node = $(id);
      if (!node) return;
      const chosen = items.some(x => String(x.value) === String(node.value)) ? node.value : saved;
      fillSelect(id, items, chosen);
    });
    const loader = localStorage.getItem('nova-game-loader');
    if (loader && $('loaderSelect')) $('loaderSelect').value = loader;
    report('versionMessage', 'Доступно версий: ' + versions.length);
  }
  on('refreshVersions', 'click', loadVersions);
  safe('versions', loadVersions).catch(() => report('versionMessage', 'Не удалось загрузить версии. Проверь подключение к интернету.'));

  const progress = (percent, label) => {
    if ($('gameProgressWrap')) $('gameProgressWrap').hidden = percent == null;
    if (percent != null && $('gameProgressBar')) $('gameProgressBar').style.width = Math.max(0, Math.min(100, percent)) + '%';
    if (percent != null) setText('gameProgressValue', Math.round(percent) + '%');
    if (label) report('homeMessage', label);
  };
  on('installVersion', 'click', async () => {
    const version = $('versionSelect')?.value;
    if (!version) return report('versionMessage', 'Сначала выбери версию.');
    setDisabled('installVersion', true);
    report('versionMessage', 'Устанавливаем Minecraft ' + version + '…');
    try {
      const result = await call('installGame', { version, loader: $('loaderSelect')?.value || 'vanilla', nickname: getNick() });
      report('versionMessage', 'Установка завершена: ' + (result?.version || version));
      if ($('homeVersion')) $('homeVersion').value = version;
      rememberChoice();
    } finally { setDisabled('installVersion', false); }
  });
  on('playBtn', 'click', async () => {
    if (!saveNick()) return;
    const version = $('homeVersion')?.value;
    if (!version) return report('homeMessage', 'Сначала выбери версию Minecraft.');
    setDisabled('playBtn', true);
    progress(0, 'Запускаем Minecraft ' + version + '…');
    try {
      await call('launchGame', { version, loader: $('loaderSelect')?.value || 'vanilla', nickname: getNick() });
      progress(100, 'Minecraft запускается. Приятной игры!');
    } catch (error) {
      report('homeMessage', 'Не удалось запустить игру: ' + error.message);
      setDisabled('playBtn', false);
    }
  });
  if (typeof api.onGameProgress === 'function') api.onGameProgress(data => {
    const total = Number(data?.totalSize || data?.total || 0);
    const done = Number(data?.doneSize || data?.done || 0);
    const percent = data?.stage === 'done' ? 100 : total > 0 ? done / total * 100 : null;
    progress(percent, data?.message || ('Подготовка: ' + (data?.stage || 'Minecraft')));
  });
  if (typeof api.onGameState === 'function') api.onGameState(state => {
    if (!state?.running) { setDisabled('playBtn', false); progress(null); report('homeMessage', 'Minecraft завершил работу.'); }
  });

  // Files, mods and resource packs.
  async function loadFiles(kind) {
    const isMods = kind === 'mods';
    const listId = isMods ? 'modsList' : 'packsList';
    const root = $(listId);
    if (!root) return;
    root.replaceChildren();
    const names = await call('listFiles', kind);
    (Array.isArray(names) ? names : []).forEach(name => {
      const row = document.createElement('div'); row.className = 'file-item'; row.textContent = String(name); root.appendChild(row);
    });
    if (!names?.length) { const empty = document.createElement('div'); empty.className = 'hint'; empty.textContent = 'Пока файлов нет.'; root.appendChild(empty); }
    const paths = await call('paths');
    report(isMods ? 'modsPath' : 'packsPath', (paths?.minecraft || '') + (isMods ? '\\mods' : '\\resourcepacks'));
    const mods = await call('listFiles', 'mods').catch(() => []);
    const packs = await call('listFiles', 'resourcepacks').catch(() => []);
    setText('statFiles', (mods?.length || 0) + ' / ' + (packs?.length || 0));
  }
  on('addMods', 'click', async () => {
    const result = await call('pickInstall', 'mods');
    if (!result?.cancelled) { report('modsPath', 'Добавлено: ' + (result?.copied || []).join(', ')); await loadFiles('mods'); }
  });
  on('addPacks', 'click', async () => {
    const result = await call('pickInstall', 'resourcepacks');
    if (!result?.cancelled) { report('packsPath', 'Добавлено: ' + (result?.copied || []).join(', ')); await loadFiles('resourcepacks'); }
  });

  async function searchCatalog(kind) {
    const mod = kind === 'mod';
    const prefix = mod ? 'mods' : 'packs';
    const target = $(prefix + 'Catalog');
    if (!target) return;
    target.textContent = 'Поиск на Modrinth…';
    const hits = await call('searchCatalog', {
      kind, query: $(prefix + 'Query')?.value?.trim() || '',
      gameVersion: $(prefix + 'GameVersion')?.value || '',
      loader: mod ? ($('modsLoader')?.value || 'fabric') : 'any'
    });
    currentCatalog[mod ? 'mods' : 'packs'] = Array.isArray(hits) ? hits : [];
    target.replaceChildren();
    if (!hits?.length) { target.textContent = 'Ничего не найдено.'; return; }
    hits.forEach(hit => {
      const row = document.createElement('div'); row.className = 'catalog-item';
      if (hit.icon) { const img = document.createElement('img'); img.src = hit.icon; img.alt = ''; row.appendChild(img); }
      const meta = document.createElement('div'); meta.className = 'meta';
      const title = document.createElement('b'); title.textContent = hit.title || 'Без названия';
      const desc = document.createElement('small'); desc.textContent = (hit.description || '') + ' · ' + Number(hit.downloads || 0).toLocaleString() + ' загрузок';
      meta.append(title, desc); row.appendChild(meta);
      const button = document.createElement('button'); button.textContent = 'УСТАНОВИТЬ';
      button.addEventListener('click', async () => {
        button.disabled = true; button.textContent = '…';
        try {
          await call('installCatalog', { projectId: hit.id, kind, gameVersion: $(prefix + 'GameVersion')?.value || '', loader: mod ? ($('modsLoader')?.value || 'fabric') : 'any' });
          button.textContent = 'ГОТОВО'; await loadFiles(mod ? 'mods' : 'resourcepacks');
        } catch (error) { button.disabled = false; button.textContent = 'ПОВТОРИТЬ'; button.title = error.message; }
      });
      row.appendChild(button); target.appendChild(row);
    });
  }
  on('searchMods', 'click', () => searchCatalog('mod'));
  on('searchPacks', 'click', () => searchCatalog('resourcepack'));

  // Java page and status card.
  async function checkJava() {
    const result = await call('checkJava');
    setText('javaTitle', result?.installed ? 'Java ' + (result.version || '') + ' обнаружена' : 'Java не найдена');
    setText('javaDetail', result?.installed ? 'Среда выполнения доступна.' : 'Установи Java для запуска Minecraft и сервера.');
    setText('statJava', result?.installed ? 'Найдена' : 'Не найдена');
    setText('statJavaDetail', result?.version || 'Требуется установка');
  }
  on('checkJava', 'click', checkJava);
  on('downloadJava', 'click', async () => {
    setDisabled('downloadJava', true); setText('javaDetail', 'Загружаем Java…');
    try {
      const result = await call('installJava', Number($('javaVersion')?.value || 21));
      setText('javaTitle', 'Java ' + result.major + ' установлена');
      setText('javaDetail', result.executable || 'Готова к использованию.');
      setText('statJava', 'Установлена'); setText('statJavaDetail', 'Java ' + result.major);
    } finally { setDisabled('downloadJava', false); }
  });
  if (typeof api.onJavaProgress === 'function') api.onJavaProgress(data => setText('javaDetail', 'Установка Java: ' + JSON.stringify(data).slice(0, 160)));
  safe('java-check', checkJava);

  // Minecraft directory.
  async function loadFolder() {
    const root = $('minecraftFolderList');
    if (!root) return;
    root.textContent = 'Загружаем файлы…';
    const data = await call('minecraftFolderOverview');
    report('minecraftFolderPath', data?.folder || '');
    root.replaceChildren();
    (data?.items || []).forEach(item => {
      const row = document.createElement('div'); row.className = 'file-item';
      const name = document.createElement('span'); name.textContent = (item.directory ? '📁 ' : '📄 ') + item.name;
      const size = document.createElement('small'); size.textContent = item.directory ? 'Папка' : (Number(item.size || 0) / 1048576).toFixed(1) + ' МБ';
      row.append(name, size); root.appendChild(row);
    });
    if (!data?.items?.length) root.textContent = 'Папка Minecraft пока пуста.';
  }
  on('refreshMinecraftFolder', 'click', loadFolder);
  on('openMinecraftFolder', 'click', async () => { await call('openMinecraftFolder'); report('minecraftFolderPath', 'Папка открыта.'); });

  // Saved server addresses and local server process.
  async function renderSavedServers() {
    const root = $('savedServersList'); if (!root) return;
    const entries = await call('listSavedServers');
    root.replaceChildren();
    if (!entries?.length) { root.textContent = 'Пока нет сохранённых адресов.'; return; }
    entries.forEach(entry => {
      const row = document.createElement('div'); row.className = 'file-row';
      const info = document.createElement('div'); info.className = 'file-info';
      const name = document.createElement('b'); name.textContent = entry.name;
      const address = document.createElement('small'); address.textContent = entry.address + (Number(entry.port) === 25565 ? '' : ':' + entry.port);
      info.append(name, address);
      const remove = document.createElement('button'); remove.className = 'outline'; remove.textContent = 'УДАЛИТЬ';
      remove.addEventListener('click', async () => { await call('removeServerEntry', entry.id); await renderSavedServers(); });
      row.append(info, remove); root.appendChild(row);
    });
  }
  on('saveServerEntry', 'click', async () => {
    setDisabled('saveServerEntry', true);
    try {
      await call('saveServerEntry', { name: $('savedServerName')?.value || 'Nova', address: $('savedServerAddress')?.value || '', port: $('savedServerPort')?.value || '25565' });
      report('savedServerMessage', 'Сервер сохранён.'); if ($('savedServerAddress')) $('savedServerAddress').value = '';
      await renderSavedServers();
    } finally { setDisabled('saveServerEntry', false); }
  });
  safe('saved-servers', renderSavedServers);
  on('createServer', 'click', async () => {
    report('serverMessage', 'Создаём серверные файлы…');
    createdServer = await call('createServer', { name: $('serverName')?.value || 'NovaWorld', type: $('serverType')?.value || 'vanilla', version: $('serverVersion')?.value || '1.21.11' });
    report('serverMessage', (createdServer.label || 'Сервер') + ' создан. Прими EULA для запуска.');
    report('serverFolder', createdServer.folder || '');
    setDisabled('startServer', !($('eula')?.checked));
  });
  on('startServer', 'click', async () => {
    if (!createdServer) return report('serverMessage', 'Сначала создай сервер.');
    if (!$('eula')?.checked) return report('serverMessage', 'Сначала подтверди EULA.');
    await call('acceptEula', createdServer.folder);
    if ($('serverLog')) $('serverLog').textContent = 'Запускаем локальный сервер…\n';
    const result = await call('startServer', { folder: createdServer.folder, ram: $('serverRam')?.value || '4', gameVersion: $('serverVersion')?.value || '' });
    report('serverFolder', 'Локально: ' + (result.localAddress || 'localhost:25565') + ' · LAN: ' + (result.lanAddresses || []).join(', '));
  });
  on('stopServer', 'click', () => call('stopServer'));
  on('eula', 'change', () => setDisabled('startServer', !createdServer || !$('eula').checked));
  if (typeof api.onServerLog === 'function') api.onServerLog(line => {
    if (!$('serverLog')) return;
    $('serverLog').textContent += String(line); $('serverLog').scrollTop = $('serverLog').scrollHeight;
  });
  if (typeof api.onServerState === 'function') api.onServerState(state => {
    setText('serverState', state?.running ? (state.ready ? '● ГОТОВ К ИГРЕ' : '● ЗАПУСКАЕТСЯ') : '● ОСТАНОВЛЕН');
    setDisabled('stopServer', !state?.running);
    if (state?.ready) report('serverMessage', 'Сервер готов. На этом ПК подключайся к localhost:25565.');
  });

  // HUD options and editor. Each option is rendered independently from backend state.
  const visualGroups = [
    ['Производительность', [['fpsBoost','FPS Boost']]],
    ['Анимации', [['animateInventory','Анимация инвентаря'],['animateContainers','Анимация сундуков'],['animateClickGui','Анимация меню Hova']]],
    ['Основной HUD', [['showFps','FPS'],['showPing','Пинг'],['showCoordinates','Координаты'],['showArmorHud','Броня'],['showTargetHud','Цель'],['showPotionHud','Эффекты'],['showTotemCounter','Тотемы'],['showWorldClock','Часы мира'],['showHealth','Здоровье'],['showHunger','Голод'],['showSpeed','Скорость'],['showDirection','Направление'],['showNear','Игроки рядом'],['showBiome','Биом'],['showDimension','Измерение'],['showExperience','Опыт'],['showHeldItem','Предмет в руке'],['showKeystrokes','Клавиши'],['showCompass','Компас'],['showCps','CPS']]],
    ['Информация о мире', [['showYawPitch','Yaw / Pitch'],['showChunkCoords','Координаты чанка'],['showDayCount','День мира'],['showMoonPhase','Фаза луны'],['showWeather','Погода'],['showLightLevel','Освещение'],['showSkyLight','Небесный свет'],['showBlockLight','Свет блока'],['showTargetBlock','Блок под прицелом'],['showTargetDistance','Дистанция до цели'],['showBlockBelow','Блок под ногами'],['showBiomeTemp','Температура биома']]],
    ['Инвентарь и предметы', [['showOffhand','Вторая рука'],['showHotbarSlot','Слот хотбара'],['showEmptySlots','Пустые слоты'],['showArmorAverage','Средняя прочность брони'],['showEffectCount','Количество эффектов'],['showNearbyEntities','Сущности рядом'],['showNearbyMobs','Мобы рядом'],['showDroppedItems','Выпавшие предметы'],['showMiniSword','Меч'],['showMiniShield','Щит'],['showMiniBow','Лук'],['showMiniCrossbow','Арбалет'],['showMiniTrident','Трезубец'],['showMiniTotem','Тотем'],['showMiniPotion','Зелье'],['showMiniGoldenApple','Золотое яблоко'],['showMiniPearl','Эндер-жемчуг'],['showMiniClock','Часы'],['showMiniCompass','Компас'],['showMiniElytra','Элитры'],['showFlightStatus','Статус полёта'],['showHeldDurabilityBar','Прочность предмета'],['showArmorDurabilityBars','Прочность брони'],['showEnchantMarker','Зачарование'],['showHotbarItemName','Название предмета'],['showEffectIcons','Иконки эффектов'],['showUseProgress','Прогресс использования'],['showOffhandIcon','Иконка второй руки']]]
  ];
  const visualLabels = Object.fromEntries(visualGroups.flatMap(group => group[1]));
  function renderVisualOptions(config) {
    const root = $('visualsOptions'); if (!root) return;
    root.replaceChildren();
    visualGroups.forEach(([heading, options]) => {
      const title = document.createElement('div'); title.className = 'visual-group'; title.textContent = heading; root.appendChild(title);
      options.forEach(([key, label]) => {
        const wrapper = document.createElement('label'); wrapper.className = 'visual-toggle';
        const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.dataset.visualKey = key;
        checkbox.checked = config[key] !== false;
        const text = document.createElement('span'); text.textContent = label;
        wrapper.append(checkbox, text); root.appendChild(wrapper);
      });
    });
  }
  async function loadVisuals() {
    const config = await call('getVisualsConfig');
    visualConfig = config && typeof config === 'object' ? config : {};
    renderVisualOptions(visualConfig);
    const mappings = { fpsStyle:'fpsStyle', fpsShowLabel:'fpsShowLabel', fpsShowIcon:'fpsShowIcon', visualMenuKey:'openMenuKey', visualLocalTime:'localNight', visualTimeKey:'timeToggleKey', visualTimeEnabled:'timeOverrideEnabled', visualTimeWidget:'showTimeWidget' };
    Object.entries(mappings).forEach(([id,key]) => { if ($(id) && visualConfig[key] != null) $(id).value = String(visualConfig[key]); });
    [['fpsShowLabel','fpsShowLabel'],['fpsShowIcon','fpsShowIcon'],['visualTimeEnabled','timeOverrideEnabled'],['visualTimeWidget','showTimeWidget'],['visualLocalTime','localNight']].forEach(([id,key]) => { if ($(id) && visualConfig[key] != null) $(id).checked = !!visualConfig[key]; });
    updateVisualsButton(visualConfig.visualsEnabled !== false);
    report('visualsInstallState', 'Настройки загружены');
    updateHudStyle();
  }
  function updateVisualsButton(enabled) {
    if ($('toggleVisuals')) { $('toggleVisuals').dataset.enabled = String(enabled); $('toggleVisuals').textContent = enabled ? 'ВЫКЛЮЧИТЬ ВИЗУАЛЫ' : 'ВКЛЮЧИТЬ ВИЗУАЛЫ'; $('toggleVisuals').classList.toggle('visuals-disabled', !enabled); }
    setText('visualsMasterState', enabled ? 'Визуалы включены в игре' : 'Визуалы отключены в игре');
  }
  async function saveVisuals() {
    const next = { ...visualConfig };
    all('[data-visual-key]').forEach(input => { next[input.dataset.visualKey] = input.checked; });
    ['fpsStyle','fpsShowLabel','fpsShowIcon','visualMenuKey','visualLocalTime','visualTimeKey','visualTimeEnabled','visualTimeWidget'].forEach(id => {
      if ($(id)) next[id] = $(id).type === 'checkbox' ? $(id).checked : $(id).value;
    });
    readHud(next);
    await call('saveVisualsConfig', next);
    visualConfig = next;
    report('visualsProfileMessage', 'Настройки визуалов сохранены.');
    report('visualsMessage', 'Настройки сохранены.');
  }
  on('saveVisuals', 'click', saveVisuals);
  on('toggleVisuals', 'click', async () => {
    const next = { ...visualConfig, visualsEnabled: $('toggleVisuals')?.dataset.enabled !== 'true' };
    await call('saveVisualsConfig', next); visualConfig = next; updateVisualsButton(next.visualsEnabled);
    report('visualsMessage', next.visualsEnabled ? 'Визуалы включены.' : 'Визуалы отключены.');
  });
  on('installVisuals', 'click', async () => {
    const button = $('installVisuals'); setDisabled('installVisuals', true); setText('installVisuals', 'ПОДГОТОВКА…');
    try {
      const result = await call('installVisuals', { loader: $('visualsLoader')?.value || 'fabric', gameVersion: $('visualsGameVersion')?.value || '1.21.11' });
      report('visualsMessage', result?.external ? 'Открыта официальная страница загрузки.' : 'Hova Visuals установлен.');
    } finally { setDisabled('installVisuals', false); setText('installVisuals', 'УСТАНОВИТЬ FABRIC ВИЗУАЛЫ'); }
  });
  on('refreshVisuals', 'click', loadVisuals);
  on('visualsLoader', 'change', () => {
    const optifine = $('visualsLoader')?.value === 'optifine';
    setText('visualsLoaderInfo', optifine ? 'Откроется официальная страница OptiFine. Hova Visuals работает с Fabric.' : 'Установит Hova Visuals и Fabric API.');
    setText('installVisuals', optifine ? 'ОТКРЫТЬ ЗАГРУЗКУ OPTIFINE' : 'УСТАНОВИТЬ FABRIC ВИЗУАЛЫ');
  });

  const palettes = [
    ['#050907','#20f05a','#eaf5ec','#65f58a'],
    ['#06101a','#48aaff','#edf7ff','#8bcaff'],
    ['#170809','#ff435b','#fff0f1','#ff8190'],
    ['#10091b','#a86bff','#f6efff','#c49bff'],
    ['#171207','#e4b341','#fff8e5','#ffd56b'],
    ['#061515','#26d9d0','#eaffff','#74fff2']
  ];
  function updateHudStyle() {
    const stage = $('hudEditorStage'); if (!stage) return;
    const style = stage.style;
    style.setProperty('--hud-bg', $('hudBgColor')?.value || '#050907');
    style.setProperty('--hud-border', $('hudBorderColor')?.value || '#20f05a');
    style.setProperty('--hud-text', $('hudTextColor')?.value || '#eaf5ec');
    style.setProperty('--hud-accent', $('hudAccentColor')?.value || '#65f58a');
    style.setProperty('--hud-alpha', (Number($('hudAlpha')?.value || 240) / 255).toFixed(2));
    style.setProperty('--hud-border-width', ($('hudBorderWidth')?.value || 2) + 'px');
    style.setProperty('--hud-radius', ($('hudRadius')?.value || 7) + 'px');
    stage.classList.toggle('no-glow', !$('hudGlow')?.checked);
    ['hudAlpha','hudBorderWidth','hudRadius'].forEach(id => setText(id + 'Value', $(id)?.value || ''));
  }
  function readHud(config) {
    config.cardBackgroundColor = $('hudBgColor')?.value || '#050907';
    config.cardBorderColor = $('hudBorderColor')?.value || '#20f05a';
    config.cardTextColor = $('hudTextColor')?.value || '#eaf5ec';
    config.cardAccentColor = $('hudAccentColor')?.value || '#65f58a';
    config.cardBackgroundAlpha = Number($('hudAlpha')?.value || 240);
    config.cardBorderWidth = Number($('hudBorderWidth')?.value || 2);
    config.cardCornerRadius = Number($('hudRadius')?.value || 7);
    config.cardGlow = !!$('hudGlow')?.checked;
    config.cardPreset = Number($('hudPreset')?.value || 0);
  }
  ['hudBgColor','hudBorderColor','hudTextColor','hudAccentColor','hudAlpha','hudBorderWidth','hudRadius','hudGlow'].forEach(id => on(id, 'input', updateHudStyle));
  on('hudPreset', 'change', () => {
    const p = palettes[Number($('hudPreset')?.value)] || palettes[0];
    ['hudBgColor','hudBorderColor','hudTextColor','hudAccentColor'].forEach((id,i) => { if ($(id)) $(id).value = p[i]; });
    updateHudStyle();
  });
  if ($('hudEditorStage')) {
    let drag = null;
    $('hudEditorStage').querySelectorAll('.hud-editor-card').forEach(card => {
      card.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        const stage = $('hudEditorStage').getBoundingClientRect();
        const scaleX = 960 / stage.width, scaleY = 540 / stage.height;
        drag = { card, x:event.clientX, y:event.clientY, left:card.offsetLeft, top:card.offsetTop, scaleX, scaleY };
        card.classList.add('dragging'); card.setPointerCapture(event.pointerId);
      });
      card.addEventListener('pointermove', event => {
        if (!drag || drag.card !== card) return;
        card.style.left = Math.max(0, Math.min(960-card.offsetWidth, drag.left+(event.clientX-drag.x)*drag.scaleX))+'px';
        card.style.top = Math.max(0, Math.min(540-card.offsetHeight, drag.top+(event.clientY-drag.y)*drag.scaleY))+'px';
      });
      const end = () => { if (drag?.card === card) { card.classList.remove('dragging'); drag = null; } };
      card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
    });
  }
  on('saveHudEditor', 'click', async () => { const cfg = await call('getVisualsConfig'); readHud(cfg); await call('saveVisualsConfig', cfg); report('hudEditorMessage', 'Стиль HUD сохранён.'); });
  all('[data-visual-key]').forEach(input => input.addEventListener('change', () => {
    const stage = $('hudEditorStage'); if (!stage) return;
    const key = input.dataset.visualKey; const old = stage.querySelector('[data-feature="' + key + '"]');
    if (input.checked && !old) { const card = document.createElement('div'); card.className='hud-editor-card hud-feature-card'; card.dataset.feature=key; card.textContent=visualLabels[key] || key; card.style.left='12px'; card.style.top=(12+stage.querySelectorAll('.hud-feature-card').length*42)+'px'; stage.appendChild(card); }
    if (!input.checked && old) old.remove();
  }));

  // Mode cards are generated from stable presets; applying one updates checkboxes only.
  const modes = [
    ['Ranked PvP','PvP','⚔','Clean competitive HUD',['showFps','showPing','showArmorHud','showTargetHud','showPotionHud','showTotemCounter','showHealth','showHunger','showKeystrokes','showCps']],
    ['Crystal PvP','PvP','◇','Information for fast fights',['showFps','showPing','showArmorHud','showTargetHud','showTotemCounter','showCps','showHeldItem','showOffhand']],
    ['Sword PvP','PvP','⚔','Minimal combat indicators',['showFps','showPing','showTargetHud','showHealth','showCps']],
    ['BedWars','PvP','▣','Combat and movement',['showFps','showPing','showHealth','showHunger','showKeystrokes','showDirection']],
    ['Survival','Выживание','♧','Everyday survival information',['showHealth','showHunger','showArmorHud','showPotionHud','showBiome','showWorldClock']],
    ['Hardcore','Выживание','♥','Health-first compact layout',['showHealth','showArmorHud','showPotionHud','showCoordinates']],
    ['Explorer','Исследование','⌖','Navigation and world data',['showCoordinates','showCompass','showBiome','showDimension','showWeather','showDayCount']],
    ['Cave Finder','Исследование','◉','Light and location indicators',['showCoordinates','showLightLevel','showBlockLight','showSkyLight','showTargetBlock']],
    ['Builder','Строительство','▦','Coordinates and block info',['showCoordinates','showBiome','showDirection','showTargetBlock','showBlockBelow']],
    ['Redstone','Строительство','▧','Precise block information',['showCoordinates','showTargetBlock','showTargetDistance','showChunkCoords']],
    ['FPS Boost','Производительность','↗','Reduced visual information',['fpsBoost','showFps','showPing']],
    ['Minimal','Производительность','—','Only essential indicators',['showFps','showPing']],
    ['Full HUD','Все','✦','Show all available indicators',Object.keys(visualLabels)],
    ['Streamer','Все','◉','Readable and useful overlays',['showFps','showCoordinates','showKeystrokes','showCompass','showHealth']],
    ['Speedrun','Исследование','⏱','Movement and world details',['showFps','showCoordinates','showSpeed','showDirection','showDayCount']],
    ['PvE','Выживание','♜','Mobs and equipment',['showHealth','showArmorHud','showNearbyMobs','showNearbyEntities','showHeldDurabilityBar']],
    ['SkyBlock','Выживание','☁','Compact status panel',['showHealth','showHunger','showExperience','showPotionHud']],
    ['Creative','Строительство','✧','Clean build workspace',['showCoordinates','showDirection','showTargetBlock']],
    ['Arena','PvP','◎','Target and armor focused',['showTargetHud','showArmorHud','showPing','showCps']],
    ['Cinematic','Производительность','◌','Almost no HUD elements',['showFps']]
  ];
  function renderModes(filter='Все') {
    const root=$('visualModesGrid'); if(!root)return;
    root.replaceChildren();
    modes.filter(mode=>filter==='Все'||mode[1]===filter||mode[1]==='Все').forEach(mode=>{
      const card=document.createElement('article');card.className='visual-mode-card';
      const top=document.createElement('div');top.className='visual-mode-top';
      const icon=document.createElement('span');icon.className='visual-mode-icon';icon.textContent=mode[2];
      const tag=document.createElement('span');tag.className='visual-mode-tag';tag.textContent=mode[1];top.append(icon,tag);
      const title=document.createElement('h4');title.textContent=mode[0];
      const desc=document.createElement('p');desc.textContent=mode[3];
      const apply=document.createElement('button');apply.className='mode-apply';apply.textContent='ПРИМЕНИТЬ ПРОФИЛЬ';
      apply.addEventListener('click',()=>{
        all('[data-visual-key]').forEach(input=>input.checked=mode[4].includes(input.dataset.visualKey));
        report('visualsProfileMessage','Профиль «'+mode[0]+'» выбран. Нажми «Сохранить», чтобы применить его в игре.');
        all('[data-visual-tab]').find(x=>x.dataset.visualTab==='settings')?.click();
      });
      card.append(top,title,desc,apply);root.appendChild(card);
    });
  }
  renderModes();
  all('[data-mode-filter]').forEach(button=>button.addEventListener('click',()=>{
    all('[data-mode-filter]').forEach(x=>x.classList.toggle('active',x===button));renderModes(button.dataset.modeFilter);
  }));

  // Responsive stage scaling and safe window resize handling.
  function resizeStage() {
    const wrap=$('hudEditorStage')?.parentElement; const stage=$('hudEditorStage');
    if (!wrap || !stage) return;
    const scale=Math.min(1,wrap.clientWidth/960);
    stage.style.transform='scale('+scale+')';
    stage.style.transformOrigin='top left';
    wrap.style.height=(540*scale)+'px';
  }
  window.addEventListener('resize', resizeStage);
  safe('hud-stage', async () => { resizeStage(); updateHudStyle(); });

  // Initial data loading is deliberately independent: no Promise.all and no global startup chain.
  safe('initial-versions', loadVersions);
  safe('initial-java', checkJava);
  safe('initial-servers', renderSavedServers);
  safe('initial-visuals', loadVisuals);
  safe('initial-files', async () => {
    const paths=await call('paths');
    if (paths?.minecraft) report('modsPath', paths.minecraft + '\\mods');
    const mods=await call('listFiles','mods').catch(()=>[]);
    const packs=await call('listFiles','resourcepacks').catch(()=>[]);
    setText('statFiles',(mods?.length||0)+' / '+(packs?.length||0));
  });
  console.info('[Nova] Renderer initialized.');
})();