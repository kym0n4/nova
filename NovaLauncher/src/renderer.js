const $=id=>document.getElementById(id);
/* Reliable navigation: capture clicks before page-level handlers. */
document.addEventListener('click',event=>{
 const button=event.target.closest('.nav[data-page]');
 if(!button)return;
 event.preventDefault();
 navigate(button.dataset.page);
},true);

let createdServer=null;
function msg(id,text){$(id).textContent=text}
function setNick(name){$('nickname').value=name;$('settingsNick').value=name;$('sideNick').textContent=name||'Игрок';$('statNick').textContent=name||'Игрок'}
function saveNick(){
 const n=$('nickname').value.trim();
 if(!/^[A-Za-z0-9_]{3,16}$/.test(n)){msg('homeMessage','Ник: 3–16 символов, только латиница, цифры и _.');return false}
 localStorage.setItem('nova-nick',n);setNick(n);msg('homeMessage',`Ник ${n} сохранён.`);return true
}
function navigate(page){
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===`page-${page}`));
 document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 if(page==='mods')loadFiles('mods');if(page==='visuals')loadVisuals();if(page==='packs')loadFiles('resourcepacks');if(page==='folder')loadMinecraftFolder();
}
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.page)));
$('saveNick').onclick=saveNick;$('saveSettingsNick').onclick=()=>{$('nickname').value=$('settingsNick').value;saveNick()};
$('settingsNick').addEventListener('input',e=>$('nickname').value=e.target.value);
setNick(localStorage.getItem('nova-nick')||'');
document.querySelectorAll('.swatch').forEach(b=>b.onclick=()=>{
 const c=b.dataset.color;document.documentElement.style.setProperty('--accent',c);
 localStorage.setItem('nova-color',c);document.querySelectorAll('.swatch').forEach(x=>x.classList.toggle('selected',x===b));
});
const savedColor=localStorage.getItem('nova-color');if(savedColor){document.documentElement.style.setProperty('--accent',savedColor);document.querySelectorAll('.swatch').forEach(b=>b.classList.toggle('selected',b.dataset.color===savedColor))}
function rememberGameChoice(){
 const version=$('homeVersion').value;
 const loader=$('loaderSelect').value;
 if(version){localStorage.setItem('nova-game-version',version);$('versionSelect').value=version;}
 if(loader)localStorage.setItem('nova-game-loader',loader);
}
$('homeVersion').addEventListener('change',rememberGameChoice);
$('versionSelect').addEventListener('change',()=>{$('homeVersion').value=$('versionSelect').value;rememberGameChoice()});
$('loaderSelect').addEventListener('change',rememberGameChoice);
async function loadVersions(){
 try{
  const data=await window.nova.listVersions();
  for(const id of ['versionSelect','serverVersion','homeVersion','modsGameVersion','packsGameVersion']){
   const el=$(id);el.innerHTML='';
   const versions=data.versions.slice(0,100);
   versions.forEach(v=>{const o=document.createElement('option');o.value=v.id;o.textContent=v.id;el.appendChild(o)});
   if(id==='homeVersion'){const saved=localStorage.getItem('nova-game-version');const latest=data.latest.release;el.value=versions.some(v=>v.id===saved)?saved:latest}
  }
  const savedVersion=localStorage.getItem('nova-game-version');
  if(savedVersion && data.versions.some(v=>v.id===savedVersion)){$('homeVersion').value=savedVersion;$('versionSelect').value=savedVersion;}
  const savedLoader=localStorage.getItem('nova-game-loader');
  if(savedLoader && [...$('loaderSelect').options].some(o=>o.value===savedLoader))$('loaderSelect').value=savedLoader;
  msg('versionMessage',`Загружено ${data.versions.length} релизов.`);
 }catch(e){msg('versionMessage',`Не удалось получить список: ${e.message}`)}
}
$('refreshVersions').onclick=loadVersions;loadVersions();
async function loadMinecraftFolder(){
 const target=$('minecraftFolderList'); target.innerHTML='<div class="hint">Загружаем содержимое…</div>';
 try{
  const data=await window.nova.minecraftFolderOverview();
  $('minecraftFolderPath').textContent=data.folder;
  target.innerHTML='';
  if(!data.items.length){target.innerHTML='<div class="hint">Папка пока пустая. Установленные файлы Minecraft появятся здесь.</div>';return}
  data.items.forEach(item=>{
   const row=document.createElement('div');row.className='file-item';
   const name=document.createElement('span');name.textContent=(item.directory?'📁 ':'📄 ')+item.name;
   const size=document.createElement('small');size.textContent=item.directory?'Папка':(item.size<1024?item.size+' Б':(item.size/1024/1024).toFixed(1)+' МБ');
   row.append(name,size);target.appendChild(row);
  });
 }catch(e){target.innerHTML='<div class="hint">Не удалось прочитать папку: '+e.message+'</div>'}
}
$('refreshMinecraftFolder').onclick=loadMinecraftFolder;
$('openMinecraftFolder').onclick=async()=>{try{await window.nova.openMinecraftFolder();msg('minecraftFolderPath','Папка открыта в Проводнике.')}catch(e){msg('minecraftFolderPath','Ошибка: '+e.message)}};

$('installVersion').onclick=async()=>{
 const version=$('versionSelect').value;
 const loader=$('loaderSelect').value;
 if(!version){msg('versionMessage','Сначала выбери версию Minecraft.');return}
 $('installVersion').disabled=true;$('homeVersion').value=version;rememberGameChoice();setGameProgress(0,'Подготавливаем Minecraft '+version+'…');msg('versionMessage',`Подготавливаем Minecraft ${version}…`);
 try{
  const result=await window.nova.installGame({version,loader,nickname:$('nickname').value.trim()||'NovaPlayer'});
  $('homeVersion').value=version;
  msg('versionMessage',`Minecraft ${result.version} установлен. Можно запускать игру.`);
 }catch(e){msg('versionMessage',`Ошибка установки: ${e.message}`)}
 finally{$('installVersion').disabled=false}
};
$('playBtn').onclick=async()=>{
 if(!saveNick())return;
 const version=$('homeVersion').value;
 if(!version){msg('homeMessage','Сначала выбери версию Minecraft.');return}
 $('playBtn').disabled=true;rememberGameChoice();setGameProgress(0,'Подготавливаем запуск Minecraft '+version+'…');msg('homeMessage',`Подготавливаем запуск Minecraft ${version}…`);
 try{await window.nova.launchGame({version,loader:$('loaderSelect').value,nickname:$('nickname').value.trim()});msg('homeMessage','Minecraft запускается. Приятной игры!')}
 catch(e){msg('homeMessage',`Не удалось запустить игру: ${e.message}`);$('playBtn').disabled=false}
};
function setGameProgress(percent,label){
 const wrap=$('gameProgressWrap'),bar=$('gameProgressBar'),value=$('gameProgressValue');
 if(Number.isFinite(percent)){wrap.hidden=false;const safe=Math.max(0,Math.min(100,Math.round(percent)));bar.style.width=safe+'%';value.textContent=safe+'%';}
 else wrap.hidden=true;
 if(label){msg('homeMessage',label);msg('versionMessage',label);}
}
window.nova.onGameProgress(data=>{
 const text=data.message || (data.stage==='java'?'Проверяем Java…':String(data.stage||'').startsWith('install-')?'Установка: '+data.stage.replace('install-','')+'…':data.stage==='launch'?'Запускаем игру…':'Подготовка Minecraft…');
 let percent=null;
 if(Number(data.totalSize)>0 && Number.isFinite(Number(data.doneSize)))percent=Number(data.doneSize)/Number(data.totalSize)*100;
 else if(Number(data.total)>0 && Number.isFinite(Number(data.done)))percent=Number(data.done)/Number(data.total)*100;
 if(data.stage==='done')percent=100;
 setGameProgress(percent,text);
});
window.nova.onGameState(state=>{
 if(!state.running){$('playBtn').disabled=false;msg('homeMessage',state.code===0?'Minecraft закрыт.':'Minecraft завершился. Проверь сообщения, если игра закрылась с ошибкой.');if(typeof renderSavedServers==='function')renderSavedServers();}
});
window.nova.onGameLog(data=>{if(data.message)console.log('[Nova Minecraft]',data.step,data.message)});

document.querySelectorAll('[data-url]').forEach(b=>b.onclick=()=>window.nova.openLink(b.dataset.url));
async function loadFiles(kind){
 const names=await window.nova.listFiles(kind);const list=$(kind==='mods'?'modsList':'packsList');list.innerHTML='';
 if(!names.length){list.innerHTML='<div class="hint">Пока ничего не установлено.</div>'}
 names.forEach(n=>{const d=document.createElement('div');d.className='file-item';d.textContent=n;list.appendChild(d)});
 const paths=await window.nova.paths();$(kind==='mods'?'modsPath':'packsPath').textContent=paths.minecraft+'\\'+kind;
 const mods=await window.nova.listFiles('mods'),packs=await window.nova.listFiles('resourcepacks');$('statFiles').textContent=mods.length+' / '+packs.length;
}
$('addMods').onclick=async()=>{const r=await window.nova.pickInstall('mods');if(!r.cancelled){msg('modsPath',`Добавлено: ${r.copied.join(', ')}`);loadFiles('mods')}};
$('addPacks').onclick=async()=>{const r=await window.nova.pickInstall('resourcepacks');if(!r.cancelled){msg('packsPath',`Добавлено: ${r.copied.join(', ')}`);loadFiles('resourcepacks')}};

async function searchCatalog(kind){
 const isMod=kind==='mod';
 const query=$(isMod?'modsQuery':'packsQuery').value.trim();
 const gameVersion=$(isMod?'modsGameVersion':'packsGameVersion').value;
 const loader=isMod?$('modsLoader').value:'any';
 const target=$(isMod?'modsCatalog':'packsCatalog');
 target.innerHTML='<div class="hint">Ищем на Modrinth…</div>';
 try{
  const hits=await window.nova.searchCatalog({kind,query,gameVersion,loader});
  target.innerHTML='';
  if(!hits.length){target.innerHTML='<div class="hint">Ничего не найдено для выбранных параметров.</div>';return}
  hits.forEach(hit=>{
   const row=document.createElement('div');row.className='catalog-item';
   if(hit.icon){const img=document.createElement('img');img.src=hit.icon;img.alt='';row.appendChild(img)}
   const meta=document.createElement('div');meta.className='meta';
   const title=document.createElement('b');title.textContent=hit.title;
   const desc=document.createElement('small');desc.textContent=`${hit.description} · ${hit.downloads.toLocaleString()} загрузок`;
   meta.append(title,desc);row.appendChild(meta);
   const button=document.createElement('button');button.textContent='УСТАНОВИТЬ';
   button.onclick=async()=>{
    button.disabled=true;button.textContent='…';
    try{const result=await window.nova.installCatalog({projectId:hit.id,kind,gameVersion,loader});button.textContent='ГОТОВО';button.title=result.filename;loadFiles(isMod?'mods':'resourcepacks')}
    catch(e){button.disabled=false;button.textContent='ПОВТОРИТЬ';button.title=e.message;alert(e.message)}
   };
   row.appendChild(button);target.appendChild(row);
  });
 }catch(e){target.innerHTML=`<div class="hint">Ошибка каталога: ${e.message}</div>`}
}
$('searchMods').onclick=()=>searchCatalog('mod');
$('searchPacks').onclick=()=>searchCatalog('resourcepack');

async function checkJava(){
 const r=await window.nova.checkJava();$('javaTitle').textContent=r.installed?`Java ${r.version} обнаружена`:'Java не найдена';$('javaDetail').textContent=r.installed?'Среда выполнения доступна.':'Установи Java для запуска Minecraft и сервера.';
 $('statJava').textContent=r.installed?'Найдена':'Не найдена';$('statJavaDetail').textContent=r.version||'Нужна установка';
}
$('checkJava').onclick=checkJava;
$('downloadJava').onclick=async()=>{
 const button=$('downloadJava');button.disabled=true;button.textContent='УСТАНОВКА…';
 $('javaDetail').textContent='Загружаем Java в папку NovaLauncher…';
 try{
  const result=await window.nova.installJava(Number($('javaVersion').value));
  $('javaTitle').textContent='Java '+result.major+' установлена';
  $('javaDetail').textContent='Готова к использованию: '+result.executable;
  $('statJava').textContent='Установлена';$('statJavaDetail').textContent='Java '+result.major+' · NovaLauncher';
 }catch(e){$('javaDetail').textContent='Ошибка установки: '+e.message}
 finally{button.disabled=false;button.textContent='УСТАНОВИТЬ JAVA В ЛАУНЧЕРЕ'}
};
window.nova.onJavaProgress(data=>{$('javaDetail').textContent='Загрузка Java: '+JSON.stringify(data).slice(0,180)});
checkJava();
$('createServer').onclick=async()=>{
 const button=$('createServer');button.disabled=true;msg('serverMessage','Проверяем параметры и загружаем серверный файл…');
 try{
  const result=await window.nova.createServer({name:$('serverName').value,type:$('serverType').value,version:$('serverVersion').value,port:25565});
  createdServer=result;$('serverFolder').textContent=result.folder;$('eula').checked=!result.needsEula;
  $('startServer').disabled=result.needsEula;
  msg('serverMessage',result.label+' подготовлен. '+(result.needsEula?'Прими EULA, чтобы запустить сервер.':'EULA уже принята — сервер готов к запуску.'));
  $('serverLog').textContent='Сервер подготовлен. Ожидает запуска…\n';
 }catch(error){msg('serverMessage','Ошибка: '+error.message);}
 finally{button.disabled=false;}
};
$('eula').onchange=()=>{$('startServer').disabled=!createdServer||!$('eula').checked;};
$('startServer').onclick=async()=>{
 if(!createdServer){msg('serverMessage','Сначала создай сервер.');return;}
 if(!$('eula').checked){msg('serverMessage','Сначала подтверди принятие Minecraft EULA.');return;}
 const button=$('startServer');button.disabled=true;msg('serverMessage','Подготавливаем Java и запускаем сервер…');
 try{
  await window.nova.acceptEula(createdServer.folder);
  const result=await window.nova.startServer({folder:createdServer.folder,ram:Number($('serverRam').value)});
  msg('serverMessage','Сервер запускается. Порт '+result.port+'. Первый запуск может занять немного времени.');
 }catch(error){msg('serverMessage','Ошибка запуска: '+error.message);button.disabled=false;}
};
$('stopServer').onclick=async()=>{
 $('stopServer').disabled=true;
 try{await window.nova.stopServer();msg('serverMessage','Отправлена команда корректной остановки…');}
 catch(error){msg('serverMessage','Ошибка остановки: '+error.message);$('stopServer').disabled=false;}
};
$('serverCommandSend').onclick=async()=>{
 const input=$('serverCommand'),value=input.value.trim();if(!value)return;
 try{await window.nova.serverCommand(value);input.value='';}
 catch(error){msg('serverMessage','Команда не отправлена: '+error.message);}
};
$('serverCommand').addEventListener('keydown',event=>{if(event.key==='Enter')$('serverCommandSend').click();});
window.nova.onServerLog(chunk=>{
 const consoleEl=$('serverLog');
 if(consoleEl.textContent==='Сервер подготовлен. Ожидает запуска…\n')consoleEl.textContent='';
 consoleEl.textContent=(consoleEl.textContent+chunk).slice(-30000);consoleEl.scrollTop=consoleEl.scrollHeight;
});
window.nova.onServerState(async state=>{
 $('serverState').textContent=state.starting?'● ЗАПУСКАЕТСЯ':state.running?'● РАБОТАЕТ':'● ОСТАНОВЛЕН';
 $('stopServer').disabled=!state.running&&!state.starting;
 $('startServer').disabled=!createdServer||!$('eula').checked||state.running||state.starting;
 if(state.error)msg('serverMessage','Ошибка: '+state.error);
 if(!state.running){$('serverAddresses').textContent='';if(state.code!==undefined)msg('serverMessage',state.code===0?'Сервер корректно остановлен.':'Сервер завершился (код '+(state.code??'неизвестен')+'). Проверь консоль.');return;}
 try{const info=await window.nova.getServerConnectionInfo();$('serverAddresses').textContent='На этом ПК: '+info.local+(info.lan.length?'\nВ локальной сети: '+info.lan.join('  ·  '):'\nLAN-адрес не найден. Проверь подключение к сети.');}
 catch(error){$('serverAddresses').textContent='Не удалось определить адреса: '+error.message;}
});




// Hova Visuals settings and one-click installation
const VISUAL_GROUPS=[
 ['Производительность',[['fpsBoost','FPS Boost — экономный режим HUD (меньше сканирования мира)']]],
 ['Анимации интерфейса',[['animateInventory','Плавное открытие инвентаря'],['animateContainers','Плавное открытие сундуков и контейнеров'],['animateClickGui','Анимация меню Hova по F6']]],
 ['Основной HUD',[['showFps','FPS'],['showPing','Пинг'],['showCoordinates','Координаты'],['showArmorHud','Броня HUD'],['showTargetHud','Цель HUD'],['showPotionHud','Эффекты HUD'],['showTotemCounter','Счётчик тотемов'],['showWorldClock','Часы мира'],['showHealth','Здоровье'],['showHunger','Голод'],['showSpeed','Скорость'],['showDirection','Направление'],['showNear','Игроки рядом'],['showBiome','Биом'],['showDimension','Измерение'],['showExperience','Опыт и уровень'],['showHeldItem','Предмет в руке'],['showKeystrokes','Клавиши'],['showCompass','Компас'],['showCps','CPS']]],
 ['Информация о мире',[['showYawPitch','Yaw / Pitch'],['showChunkCoords','Координаты чанка'],['showDayCount','День мира'],['showMoonPhase','Фаза луны'],['showWeather','Погода'],['showLightLevel','Уровень освещения'],['showSkyLight','Небесный свет'],['showBlockLight','Свет блока'],['showTargetBlock','Блок под прицелом'],['showTargetDistance','Дистанция до цели'],['showBlockBelow','Блок под ногами'],['showBiomeTemp','Температура биома']]],
 ['Инвентарь и окружение',[['showOffhand','Вторая рука'],['showHotbarSlot','Слот хотбара'],['showEmptySlots','Пустые слоты'],['showArmorAverage','Средняя прочность брони'],['showEffectCount','Количество эффектов'],['showNearbyEntities','Сущности рядом'],['showNearbyMobs','Мобы рядом'],['showDroppedItems','Выпавшие предметы']]],
 ['Мини-индикаторы предметов',[['showMiniSword','Меч'],['showMiniShield','Щит'],['showMiniBow','Лук'],['showMiniCrossbow','Арбалет'],['showMiniTrident','Трезубец'],['showMiniTotem','Тотем'],['showMiniPotion','Зелье'],['showMiniGoldenApple','Золотое яблоко'],['showMiniPearl','Эндер-жемчуг'],['showMiniClock','Часы'],['showMiniCompass','Компас'],['showMiniElytra','Элитры'],['showFlightStatus','Статус полёта'],['showHeldDurabilityBar','Прочность предмета'],['showArmorDurabilityBars','Прочность брони'],['showEnchantMarker','Метка зачарования'],['showHotbarItemName','Название предмета'],['showEffectIcons','Метки эффектов'],['showUseProgress','Прогресс использования'],['showOffhandIcon','Иконка второй руки']]]
];
const VISUAL_MODES=[
 {name:'Ranked PvP',category:'PvP',icon:'⚔',desc:'Чистый соревновательный HUD',on:['showFps','showPing','showArmorHud','showTargetHud','showPotionHud','showTotemCounter','showHealth','showHunger','showKeystrokes','showCps','showDirection','showHeldDurabilityBar','showArmorDurabilityBars','showUseProgress']},
 {name:'Crystal PvP',category:'PvP',icon:'◇',desc:'Всё важное для быстрых файтов',on:['showFps','showPing','showArmorHud','showTargetHud','showTotemCounter','showHealth','showHunger','showCps','showKeystrokes','showHeldItem','showOffhand','showMiniTotem','showMiniGoldenApple','showMiniPearl','showArmorDurabilityBars']},
 {name:'Sword PvP',category:'PvP',icon:'⚔',desc:'Минимум отвлечений в дуэли',on:['showFps','showPing','showHealth','showHunger','showArmorHud','showTargetHud','showKeystrokes','showCps','showHeldDurabilityBar','showHotbarItemName']},
 {name:'UHC',category:'PvP',icon:'♥',desc:'Здоровье, броня и ресурсы',on:['showFps','showPing','showHealth','showHunger','showArmorHud','showCoordinates','showDirection','showTargetHud','showPotionHud','showTotemCounter','showKeystrokes']},
 {name:'Practice',category:'PvP',icon:'◎',desc:'Тренировка механик и кликов',on:['showFps','showPing','showCps','showKeystrokes','showYawPitch','showDirection','showTargetHud','showHealth']},
 {name:'Survival+',category:'Выживание',icon:'♧',desc:'Сбалансированный интерфейс на каждый день',on:['showFps','showPing','showCoordinates','showArmorHud','showPotionHud','showHealth','showHunger','showExperience','showCompass','showWorldClock','showBiome','showDimension']},
 {name:'Hardcore',category:'Выживание',icon:'♥',desc:'Выживание с контролем каждого ресурса',on:['showHealth','showHunger','showArmorHud','showPotionHud','showCoordinates','showLightLevel','showBlockBelow','showBiome','showWeather','showDayCount','showTotemCounter']},
 {name:'Builder',category:'Строительство',icon:'▦',desc:'Координаты, чанки и освещение',on:['showCoordinates','showChunkCoords','showDirection','showBiome','showDimension','showLightLevel','showSkyLight','showBlockLight','showBlockBelow','showCompass']},
 {name:'Redstone Lab',category:'Строительство',icon:'⌁',desc:'Техническая информация и точность',on:['showCoordinates','showChunkCoords','showYawPitch','showLightLevel','showSkyLight','showBlockLight','showTargetBlock','showTargetDistance','showBlockBelow','showFps']},
 {name:'Explorer',category:'Исследование',icon:'⌖',desc:'Навигация по новым территориям',on:['showCoordinates','showDirection','showCompass','showBiome','showBiomeTemp','showDimension','showWeather','showWorldClock','showDayCount','showMoonPhase','showTargetDistance']},
 {name:'Cave Finder',category:'Исследование',icon:'◈',desc:'Свет, глубина и блок под прицелом',on:['showCoordinates','showChunkCoords','showLightLevel','showSkyLight','showBlockLight','showTargetBlock','showTargetDistance','showBlockBelow','showFps']},
 {name:'Nether Run',category:'Исследование',icon:'♨',desc:'Ориентиры и контроль маршрута',on:['showCoordinates','showDirection','showCompass','showBiome','showDimension','showHealth','showArmorHud','showWorldClock','showTargetDistance']},
 {name:'End Explorer',category:'Исследование',icon:'✧',desc:'Полет, элитры и ориентирование',on:['showCoordinates','showDirection','showCompass','showDimension','showHealth','showArmorHud','showFlightStatus','showMiniElytra','showTargetDistance']},
 {name:'Farmer',category:'Выживание',icon:'♣',desc:'Удобный спокойный HUD для фермы',on:['showHealth','showHunger','showExperience','showWorldClock','showDayCount','showWeather','showBiome','showNearbyMobs','showDroppedItems']},
 {name:'Mob Hunter',category:'Выживание',icon:'☠',desc:'Мобы, эффекты и боевой статус',on:['showHealth','showHunger','showArmorHud','showPotionHud','showEffectCount','showEffectIcons','showNearbyMobs','showNearbyEntities','showTargetHud','showTotemCounter']},
 {name:'Minimal',category:'Производительность',icon:'—',desc:'Только самое необходимое на экране',on:['showFps','showPing','showCoordinates','animateInventory','animateContainers']},
 {name:'FPS Boost',category:'Производительность',icon:'↗',desc:'Лёгкий интерфейс и меньше лишнего HUD',on:['fpsBoost','showFps','showPing']},
 {name:'Cinematic',category:'Производительность',icon:'▣',desc:'Чистый экран для скриншотов и видео',on:['animateInventory','animateContainers','animateClickGui']},
 {name:'Streamer',category:'Строительство',icon:'◉',desc:'Информативный, но аккуратный HUD',on:['showFps','showPing','showCoordinates','showKeystrokes','showCps','showHealth','showArmorHud','showPotionHud','showBiome','showDirection','showWorldClock']},
 {name:'Full Info',category:'Исследование',icon:'✦',desc:'Максимум доступной информации',on:VISUAL_GROUPS.flatMap(g=>g[1].map(x=>x[0]))}
];
let visualsLoaded=false,activeModeFilter='Все';
function setVisualsTab(tab){
 document.querySelectorAll('[data-visual-tab]').forEach(b=>b.classList.toggle('active',b.dataset.visualTab===tab));
 $('visualModeFilters').hidden=tab!=='modes';$('visualModesGrid').hidden=tab!=='modes';$('visualSettingsPanel').hidden=tab!=='settings';if(tab==='settings')syncHudStageScale();
}
document.querySelectorAll('[data-visual-tab]').forEach(b=>b.onclick=()=>setVisualsTab(b.dataset.visualTab));
document.querySelectorAll('[data-mode-filter]').forEach(b=>b.onclick=()=>{
 activeModeFilter=b.dataset.modeFilter;
 document.querySelectorAll('[data-mode-filter]').forEach(x=>x.classList.toggle('active',x===b));
 renderVisualModes();
});
function renderVisualModes(){
 const grid=$('visualModesGrid');grid.innerHTML='';
 VISUAL_MODES.filter(m=>activeModeFilter==='Все'||m.category===activeModeFilter).forEach((mode,index)=>{
  const card=document.createElement('article');card.className='visual-mode-card';
  const top=document.createElement('div');top.className='visual-mode-top';
  const icon=document.createElement('div');icon.className='visual-mode-icon';icon.textContent=mode.icon;
  const tag=document.createElement('span');tag.className='visual-mode-tag';tag.textContent=mode.category;
  top.append(icon,tag);
  const title=document.createElement('h4');title.textContent=mode.name;
  const desc=document.createElement('p');desc.textContent=mode.desc;
  const meta=document.createElement('small');meta.textContent=mode.on.length+' параметров включено';
  const apply=document.createElement('button');apply.className='mode-apply';apply.textContent='ПРИМЕНИТЬ РЕЖИМ →';
  apply.onclick=()=>applyVisualMode(mode);
  card.append(top,title,desc,meta,apply);grid.appendChild(card);
 });
}
async function applyVisualMode(mode){
 try{
  const current=await window.nova.getVisualsConfig(),cfg={...current};
  VISUAL_GROUPS.forEach(group=>group[1].forEach(([key])=>cfg[key]=false));
  mode.on.forEach(key=>cfg[key]=true);
  const result=await window.nova.saveVisualsConfig(cfg);
  document.querySelectorAll('[data-visual-key]').forEach(input=>input.checked=!!cfg[input.dataset.visualKey]);
  msg('visualsProfileMessage','Режим «'+mode.name+'» применён. Перезапусти Minecraft, чтобы увидеть изменения.');
  msg('visualsMessage','Профиль «'+mode.name+'» сохранён: '+result.file);
 }catch(e){msg('visualsProfileMessage','Не удалось применить режим: '+e.message)}
}
async function loadVisuals(){
 const target=$('visualsOptions');if(!target)return;
 try{
  const cfg=await window.nova.getVisualsConfig();target.innerHTML='';updateVisualsMasterControl(cfg.visualsEnabled!==false);$('visualMenuKey').value=String(Number.isInteger(cfg.openMenuKey)?cfg.openMenuKey:295);$('fpsStyle').value=String(Number.isInteger(cfg.fpsStyle)?cfg.fpsStyle:1);$('fpsShowLabel').checked=cfg.fpsShowLabel!==false;$('fpsShowIcon').checked=cfg.fpsShowIcon!==false;$('visualLocalTime').value=String(!!cfg.localNight);$('visualTimeKey').value=String(Number.isInteger(cfg.timeToggleKey)?cfg.timeToggleKey:298);$('visualTimeEnabled').checked=!!cfg.timeOverrideEnabled;$('visualTimeWidget').checked=cfg.showTimeWidget!==false;
  VISUAL_GROUPS.forEach(([group,items])=>{
   const heading=document.createElement('div');heading.className='visual-group';heading.textContent=group;target.appendChild(heading);
   items.forEach(([key,label])=>{
    const row=document.createElement('label');row.className='visual-toggle';
    const input=document.createElement('input');input.type='checkbox';input.dataset.visualKey=key;input.checked=!!cfg[key];
    const text=document.createElement('span');text.textContent=label;row.append(input,text);target.appendChild(row);
   });
  });
  loadHudEditorConfig(cfg);renderVisualModes();visualsLoaded=true;
  const names=await window.nova.listFiles('mods');const installed=names.some(n=>n.toLowerCase().includes('hova-visuals'));
  $('visualsInstallState').textContent=installed?'Hova Visuals найден в mods':'Мод ещё не установлен';
 }catch(e){$('visualsInstallState').textContent='Не удалось проверить';msg('visualsMessage',e.message)}
}
$('saveVisuals').onclick=async()=>{
 try{
  const cfg=await window.nova.getVisualsConfig();cfg.visualsEnabled=$('toggleVisuals').dataset.enabled!=='false';document.querySelectorAll('[data-visual-key]').forEach(input=>cfg[input.dataset.visualKey]=input.checked);cfg.openMenuKey=Number($('visualMenuKey').value);cfg.fpsStyle=Number($('fpsStyle').value);cfg.fpsShowLabel=$('fpsShowLabel').checked;cfg.fpsShowIcon=$('fpsShowIcon').checked;cfg.localNight=$('visualLocalTime').value==='true';cfg.timeToggleKey=Number($('visualTimeKey').value);cfg.timeOverrideEnabled=$('visualTimeEnabled').checked;cfg.showTimeWidget=$('visualTimeWidget').checked;
  readHudEditorConfig(cfg);const result=await window.nova.saveVisualsConfig(cfg);msg('visualsMessage','Настройки сохранены: '+result.file);msg('visualsProfileMessage','Твои настройки HUD сохранены.');
 }catch(e){msg('visualsMessage','Ошибка сохранения: '+e.message)}
};
const HUD_CARD_META={
 status:{x:'statusCardX',y:'statusCardY',w:286,h:34,defaultX:8,defaultY:8},
 nearby:{x:'nearbyCardX',y:'nearbyCardY',w:286,h:184,defaultX:8,defaultY:348},
 target:{x:'targetCardX',y:'targetCardY',w:196,h:44,defaultX:382,defaultY:448},
 armor:{x:'armorCardX',y:'armorCardY',w:220,h:42,defaultX:732,defaultY:490}
};
const HUD_PRESETS=[
 ['#050907','#20f05a','#eaf5ec','#65f58a'],['#07101a','#55b7ff','#e8f4ff','#83ceff'],
 ['#160809','#ff4d5e','#fff0f0','#ff8791'],['#10091b','#a879ff','#f4edff','#c49bff'],
 ['#171105','#e6ad35','#fff7e4','#ffd36b'],['#061719','#27d7d0','#e7ffff','#72f4ed']
];
function syncHudStageScale(){const wrap=$('hudEditorStage').parentElement;const scale=Math.min(1,wrap.clientWidth/960);$('hudEditorStage').style.setProperty('--hud-stage-scale',String(scale));}
function hudStageScale(){syncHudStageScale();const r=$('hudEditorStage').getBoundingClientRect();return {x:960/r.width,y:540/r.height};}
function loadHudEditorConfig(cfg){
 const stage=$('hudEditorStage');if(!stage)return;syncHudStageScale();
 for(const [id,meta] of Object.entries(HUD_CARD_META)){const el=stage.querySelector('[data-card="'+id+'"]');const x=Number.isInteger(cfg[meta.x])&&cfg[meta.x]>=0?cfg[meta.x]:meta.defaultX;const y=Number.isInteger(cfg[meta.y])&&cfg[meta.y]>=0?cfg[meta.y]:meta.defaultY;el.style.left=x+'px';el.style.top=y+'px';}
 $('hudPreset').value=String(cfg.cardPreset??0);
 $('hudBgColor').value='#'+(Number(cfg.cardBackgroundColor??-16447481)>>>0).toString(16).padStart(8,'0').slice(-6);
 $('hudBorderColor').value='#'+(Number(cfg.cardBorderColor??-14524582)>>>0).toString(16).padStart(8,'0').slice(-6);
 $('hudTextColor').value='#'+(Number(cfg.cardTextColor??-1370156)>>>0).toString(16).padStart(8,'0').slice(-6);
 $('hudAccentColor').value='#'+(Number(cfg.cardAccentColor??-10103302)>>>0).toString(16).padStart(8,'0').slice(-6);
 $('hudAlpha').value=cfg.cardBackgroundAlpha??240;$('hudBorderWidth').value=cfg.cardBorderWidth??2;$('hudRadius').value=cfg.cardCornerRadius??7;$('hudGlow').checked=cfg.cardGlow!==false;
 ['hudAlpha','hudBorderWidth','hudRadius'].forEach(id=>$(id+'Value').textContent=$(id).value);
 updateHudStageStyle();
}
function updateHudStageStyle(){
 const stage=$('hudEditorStage');if(!stage)return;
 stage.style.setProperty('--hud-bg',$('hudBgColor').value);stage.style.setProperty('--hud-border',$('hudBorderColor').value);
 stage.style.setProperty('--hud-text',$('hudTextColor').value);stage.style.setProperty('--hud-accent',$('hudAccentColor').value);
 stage.style.setProperty('--hud-alpha',(Number($('hudAlpha').value)/255*100)+'%');stage.style.setProperty('--hud-border-width',$('hudBorderWidth').value+'px');
 stage.style.setProperty('--hud-radius',$('hudRadius').value+'px');stage.classList.toggle('no-glow',!$('hudGlow').checked);
}
function readHudEditorConfig(cfg){
 cfg.cardPreset=Number($('hudPreset').value);cfg.cardBackgroundColor=(parseInt($('hudBgColor').value.slice(1),16)|0);cfg.cardBorderColor=(parseInt($('hudBorderColor').value.slice(1),16)|0);
 cfg.cardTextColor=(parseInt($('hudTextColor').value.slice(1),16)|0);cfg.cardAccentColor=(parseInt($('hudAccentColor').value.slice(1),16)|0);
 cfg.cardBackgroundAlpha=Number($('hudAlpha').value);cfg.cardBorderWidth=Number($('hudBorderWidth').value);cfg.cardCornerRadius=Number($('hudRadius').value);cfg.cardGlow=$('hudGlow').checked;
 for(const [id,meta] of Object.entries(HUD_CARD_META)){const el=$('hudEditorStage').querySelector('[data-card="'+id+'"]');cfg[meta.x]=Math.round(parseFloat(el.style.left)||0);cfg[meta.y]=Math.round(parseFloat(el.style.top)||0);}
}
$('hudPreset').addEventListener('change',()=>{const p=HUD_PRESETS[Number($('hudPreset').value)]||HUD_PRESETS[0];[$('hudBgColor').value,$('hudBorderColor').value,$('hudTextColor').value,$('hudAccentColor').value]=p;updateHudStageStyle();});
['hudBgColor','hudBorderColor','hudTextColor','hudAccentColor','hudAlpha','hudBorderWidth','hudRadius','hudGlow'].forEach(id=>$(id).addEventListener('input',()=>{if(id==='hudAlpha'||id==='hudBorderWidth'||id==='hudRadius')$(id+'Value').textContent=$(id).value;updateHudStageStyle();}));
let hudDrag=null;
const HUD_LABELS={status:'Статистика',nearby:'Игроки рядом',target:'Цель',armor:'Прочность брони'};
let selectedHudCard='status';
function selectHudCard(id){
 const el=$('hudEditorStage').querySelector('[data-card="'+id+'"]');if(!el)return;
 selectedHudCard=id;
 $('hudEditorStage').querySelectorAll('.hud-editor-card').forEach(card=>card.classList.toggle('selected',card===el));
 document.querySelectorAll('[data-select-hud]').forEach(button=>button.classList.toggle('active',button.dataset.selectHud===id));
 $('hudSelectedName').textContent=HUD_LABELS[id]||id;
 updateHudSelectionPosition();
}
function updateHudSelectionPosition(){
 const el=$('hudEditorStage').querySelector('[data-card="'+selectedHudCard+'"]');if(!el)return;
 $('hudSelectedX').textContent=Math.round(parseFloat(el.style.left)||0);
 $('hudSelectedY').textContent=Math.round(parseFloat(el.style.top)||0);
}
document.querySelectorAll('[data-select-hud]').forEach(button=>button.addEventListener('click',()=>selectHudCard(button.dataset.selectHud)));

$('hudEditorStage').querySelectorAll('.hud-editor-card').forEach(el=>{
 el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();selectHudCard(el.dataset.card);const scale=hudStageScale();const r=$('hudEditorStage').getBoundingClientRect();hudDrag={el,startX:e.clientX,startY:e.clientY,left:parseFloat(el.style.left)||0,top:parseFloat(el.style.top)||0,scale};el.classList.add('dragging');el.setPointerCapture(e.pointerId);});
 el.addEventListener('pointermove',e=>{if(!hudDrag||hudDrag.el!==el)return;const m=HUD_CARD_META[el.dataset.card];const x=Math.max(0,Math.min(960-m.w,hudDrag.left+(e.clientX-hudDrag.startX)*hudDrag.scale.x));const y=Math.max(0,Math.min(540-m.h,hudDrag.top+(e.clientY-hudDrag.startY)*hudDrag.scale.y));el.style.left=x+'px';el.style.top=y+'px';if(selectedHudCard===el.dataset.card)updateHudSelectionPosition();});
 el.addEventListener('pointerup',()=>{if(hudDrag?.el===el){el.classList.remove('dragging');hudDrag=null;}});
 el.addEventListener('pointercancel',()=>{el.classList.remove('dragging');hudDrag=null;});
});
$('saveHudEditor').onclick=async()=>{try{const cfg=await window.nova.getVisualsConfig();readHudEditorConfig(cfg);const result=await window.nova.saveVisualsConfig(cfg);msg('hudEditorMessage','Редактор HUD сохранён: '+result.file);}catch(e){msg('hudEditorMessage','Ошибка сохранения: '+e.message)}};
function updateVisualsLoaderInfo(){
 const optifine=$('visualsLoader').value==='optifine';
 $('visualsLoaderInfo').textContent=optifine
  ?'OptiFine HD U J9 для Minecraft 1.21.11. Откроется официальный сайт OptiFine: скачай Mirror-файл и запусти .jar. Hova Visuals — Fabric-мод и с OptiFine несовместим.'
  :'Fabric установит Hova Visuals и Fabric API в папку mods. После установки запускай профиль Fabric 1.21.11.';
 $('installVisuals').textContent=optifine?'ОТКРЫТЬ ЗАГРУЗКУ OPTIFINE':'УСТАНОВИТЬ FABRIC ВИЗУАЛЫ';
}
$('visualsLoader').addEventListener('change',updateVisualsLoaderInfo);
updateVisualsLoaderInfo();
$('installVisuals').onclick=async()=>{
 const button=$('installVisuals'),loader=$('visualsLoader').value,gameVersion=$('visualsGameVersion').value;
 button.disabled=true;button.textContent='ПОДГОТОВКА…';
 msg('visualsMessage',loader==='optifine'?'Открываем официальный сайт OptiFine…':'Загружаем Hova Visuals и Fabric API…');
 try{
  const r=await window.nova.installVisuals({loader,gameVersion});
  if(r.external){msg('visualsMessage','Официальная страница открыта. Для 1.21.11 выбери OptiFine HD U J9 → Mirror, скачай .jar и запусти его. Hova Visuals работает только с Fabric.');}
  else{$('visualsGameVersion').value='1.21.11';$('homeVersion').value='1.21.11';$('versionSelect').value='1.21.11';$('loaderSelect').value='fabric';rememberGameChoice();msg('visualsMessage','Hova Visuals и Fabric API установлены. Я выбрал Fabric 1.21.11 на главной вкладке — запускай игру именно через этот профиль.');$('visualsInstallState').textContent='Hova Visuals установлен · Fabric 1.21.11 выбран';}
 }catch(e){msg('visualsMessage','Не удалось установить: '+e.message)}
 finally{button.disabled=false;updateVisualsLoaderInfo()}
};
function updateVisualsMasterControl(enabled){
 const button=$('toggleVisuals');if(!button)return;
 button.dataset.enabled=String(!!enabled);
 button.textContent=enabled?'ВЫКЛЮЧИТЬ ВИЗУАЛЫ':'ВКЛЮЧИТЬ ВИЗУАЛЫ';
 button.classList.toggle('visuals-disabled',!enabled);
 $('visualsMasterState').textContent=enabled?'Визуалы включены в игре':'Визуалы отключены в игре';
}
$('toggleVisuals').onclick=async()=>{
 const button=$('toggleVisuals');button.disabled=true;
 try{
  const cfg=await window.nova.getVisualsConfig();cfg.visualsEnabled=button.dataset.enabled!=='true';
  await window.nova.saveVisualsConfig(cfg);updateVisualsMasterControl(cfg.visualsEnabled);
  msg('visualsMessage',cfg.visualsEnabled?'Визуалы включены. Изменение действует в игре.':'Визуалы выключены. Изменение действует в игре.');
 }catch(e){msg('visualsMessage','Не удалось изменить состояние визуалов: '+e.message)}
 finally{button.disabled=false}
};
$('refreshVisuals').onclick=loadVisuals;


// Nova HUD editor: live preview for every enabled HUD option.
(function initLiveHudFeatureEditor(){
 const stage=document.getElementById('hudEditorStage');
 if(!stage)return;
 const featureLabels={
  showFps:'FPS · 144',showPing:'PING · 32 ms',showCoordinates:'XYZ · 120 / 64 / -45',
  showArmorHud:'ARMOR · 85%',showTargetHud:'TARGET · 20/20 HP',showPotionHud:'POTIONS · Speed 1:24',
  showTotemCounter:'TOTEMS · 3',showWorldClock:'WORLD TIME · 12:30',showHealth:'HEALTH · 20 HP',
  showHunger:'HUNGER · 20',showSpeed:'SPEED · 5.2 m/s',showDirection:'FACING · NORTH',
  showNear:'PLAYERS NEARBY · 2',showBiome:'BIOME · Plains',showDimension:'DIMENSION · Overworld',
  showExperience:'LEVEL · 24',showHeldItem:'HELD ITEM · Diamond Sword',showKeystrokes:'W A S D · SPACE',
  showCompass:'COMPASS · N 0°',showCps:'CPS · 8 | 6',showYawPitch:'YAW/PITCH · 90 / 0',
  showChunkCoords:'CHUNK · 7 / -3',showDayCount:'DAY · 12',showMoonPhase:'MOON · 3',
  showWeather:'WEATHER · CLEAR',showLightLevel:'LIGHT · 15',showSkyLight:'SKY LIGHT · 15',
  showBlockLight:'BLOCK LIGHT · 0',showTargetBlock:'BLOCK · Stone',showTargetDistance:'TARGET DIST · 4.2m',
  showBlockBelow:'UNDERFOOT · Grass Block',showBiomeTemp:'BIOME TEMP · 0.80',
  showOffhand:'OFFHAND · Shield',showHotbarSlot:'HOTBAR SLOT · 1',showEmptySlots:'EMPTY SLOTS · 12',
  showArmorAverage:'ARMOR AVG · 85%',showEffectCount:'ACTIVE EFFECTS · 2',showNearbyEntities:'ENTITIES · 6',
  showNearbyMobs:'MOBS · 3',showDroppedItems:'DROPPED ITEMS · 2',showMiniSword:'MINI · SWORD',
  showMiniShield:'MINI · SHIELD',showMiniBow:'MINI · BOW',showMiniCrossbow:'MINI · CROSSBOW',
  showMiniTrident:'MINI · TRIDENT',showMiniTotem:'MINI · TOTEM',showMiniPotion:'MINI · POTION',
  showMiniGoldenApple:'MINI · GOLDEN APPLE',showMiniPearl:'MINI · ENDER PEARL',showMiniClock:'MINI · CLOCK',
  showMiniCompass:'MINI · COMPASS',showMiniElytra:'MINI · ELYTRA',showFlightStatus:'✦ ELYTRA FLIGHT',
  showHeldDurabilityBar:'ITEM DURABILITY · 76%',showArmorDurabilityBars:'ARMOR DURABILITY',
  showEnchantMarker:'✦ ENCHANTED',showHotbarItemName:'DIAMOND SWORD',showEffectIcons:'EFFECT ICONS',
  showUseProgress:'ITEM USE · 65%',showOffhandIcon:'OFFHAND ICON'
 };
 const oldCards=[...stage.querySelectorAll('.hud-editor-card')];
 oldCards.forEach(el=>el.hidden=true);
 let featureLayer=stage.querySelector('.hud-feature-preview-layer');
 if(!featureLayer){featureLayer=document.createElement('div');featureLayer.className='hud-feature-preview-layer';stage.appendChild(featureLayer);}
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function refresh(){
  const enabled=[...document.querySelectorAll('[data-visual-key]:checked')].map(el=>el.dataset.visualKey).filter(k=>featureLabels[k]);
  featureLayer.innerHTML='';
  if(!enabled.length){const empty=document.createElement('div');empty.className='hud-editor-empty';empty.textContent='Включи функцию в списке выше — она появится здесь';featureLayer.appendChild(empty);return;}
  enabled.forEach((key,i)=>{
   const card=document.createElement('div');card.className='hud-editor-card hud-feature-card';card.dataset.feature=key;
   card.innerHTML='<b>'+esc(featureLabels[key])+'</b>';
   const col=i%4,row=Math.floor(i/4);
   card.style.left=(12+col*235)+'px';card.style.top=(12+row*72)+'px';
   featureLayer.appendChild(card);makeDraggable(card);
  });
 }
 function makeDraggable(el){
  el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();const rect=stage.getBoundingClientRect();const scaleX=960/rect.width,scaleY=540/rect.height;const left=parseFloat(el.style.left)||0,top=parseFloat(el.style.top)||0;el.setPointerCapture(e.pointerId);
   const move=ev=>{el.style.left=Math.max(0,Math.min(960-el.offsetWidth,left+(ev.clientX-e.clientX)*scaleX))+'px';el.style.top=Math.max(0,Math.min(540-el.offsetHeight,top+(ev.clientY-e.clientY)*scaleY))+'px';};
   const end=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);};
   el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  });
 }
 const settings=document.getElementById('visualSettingsPanel');
 settings?.addEventListener('change',e=>{if(e.target.matches('[data-visual-key]'))refresh();});
 const observer=new MutationObserver(refresh);observer.observe(settings||stage,{childList:true,subtree:true});
 const stageTab=document.querySelector('[data-visual-tab="settings"]');
 stageTab?.addEventListener('click',()=>setTimeout(refresh,0));
 window.addEventListener('resize',()=>{if(typeof syncHudStageScale==='function')syncHudStageScale();});
 const originalApply=window.applyVisualMode;
 document.addEventListener('click',e=>{if(e.target.closest('.mode-apply'))setTimeout(refresh,150);});
 setTimeout(refresh,250);
})();



function getSavedServers(){try{const data=JSON.parse(localStorage.getItem('nova-saved-servers')||'[]');return Array.isArray(data)?data:[]}catch{return []}}
function renderSavedServers(){
 const target=$('savedServerList');if(!target)return;target.innerHTML='';
 const entries=getSavedServers();
 if(!entries.length){target.innerHTML='<div class="hint">Пока нет сохранённых серверов.</div>';return;}
 entries.forEach((entry,index)=>{
  const row=document.createElement('div');row.className='saved-server-row';
  const info=document.createElement('div');info.className='saved-server-info';
  const name=document.createElement('b');name.textContent=entry.name;
  const address=document.createElement('span');address.textContent=entry.address;
  info.append(name,address);
  const connect=document.createElement('button');connect.className='primary';connect.textContent='ПОДКЛЮЧИТЬ';
  connect.onclick=()=>connectSavedServer(entry,connect);
  const remove=document.createElement('button');remove.className='outline';remove.textContent='УДАЛИТЬ';
  remove.onclick=()=>{const next=getSavedServers();next.splice(index,1);localStorage.setItem('nova-saved-servers',JSON.stringify(next));renderSavedServers();};
  row.append(info,connect,remove);target.appendChild(row);
 });
}
$('addSavedServer').onclick=()=>{
 const name=$('savedServerName').value.trim(),address=$('savedServerAddress').value.trim();
 if(!name||!address){msg('savedServerMessage','Укажи название и IP/домен сервера.');return;}
 const entries=getSavedServers();
 if(entries.some(x=>x.address.toLowerCase()===address.toLowerCase())){msg('savedServerMessage','Этот адрес уже добавлен.');return;}
 entries.push({name,address});localStorage.setItem('nova-saved-servers',JSON.stringify(entries));
 $('savedServerName').value='';$('savedServerAddress').value='';msg('savedServerMessage','Сервер «'+name+'» сохранён.');renderSavedServers();
};
async function connectSavedServer(entry,button){
 if(!saveNick())return;
 const version=$('homeVersion').value;
 if(!version){msg('savedServerMessage','Сначала выбери версию Minecraft на главной вкладке.');return;}
 button.disabled=true;button.textContent='ЗАПУСК…';msg('savedServerMessage','Запускаем Minecraft и подключаемся к '+entry.address+'…');
 try{
  await window.nova.launchGame({version,loader:$('loaderSelect').value,nickname:$('nickname').value.trim(),serverAddress:entry.address});
  msg('savedServerMessage','Minecraft запускается с подключением к '+entry.name+'.');
 }catch(error){msg('savedServerMessage','Не удалось подключиться: '+error.message);button.disabled=false;button.textContent='ПОДКЛЮЧИТЬ';}
}
renderSavedServers();
