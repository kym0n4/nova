const $=id=>document.getElementById(id);
/* Reliable navigation: capture clicks before page-level handlers. */
document.addEventListener('click',event=>{
 const button=event.target.closest('.nav[data-page]');
 if(!button)return;
 event.preventDefault();
 navigate(button.dataset.page);
},true);

let createdServer=null;

/* NovaLauncher interface is Russian-only. */
document.documentElement.lang='ru';

function msg(id,text){$(id).textContent=text}
function setNick(name){$('nickname').value=name;$('settingsNick').value=name;$('sideNick').textContent=name||'Игрок';$('statNick').textContent=name||'Игрок'}
function saveNick(){
 const n=$('nickname').value.trim();
 if(!/^[A-Za-z0-9_]{3,16}$/.test(n)){msg('homeMessage','Ник: 3–16 символов, только латиница, цифры и _.');return false}
 localStorage.setItem('nova-nick',n);setNick(n);msg('homeMessage',`Ник ${n} сохранён.`);return true
}
function navigate(page){
 const requestedPage=page;
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===`page-${page}`));
 document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.page===requestedPage));
 if(page==='addons')loadFiles(document.querySelector('[data-addon-tab].active')?.dataset.addonTab||'mods');if(page==='visuals')loadVisuals();if(page==='folder')loadMinecraftFolder();if(page==='servers')loadPaperServers();if(page==='friends')loadFriendsPage();
}
async function loadFriendsPage(){
 const status=$('friendsServerStatus'),mods=$('friendsModsStatus');
 if(status)status.textContent='Подключение к общему серверу Nova Friends…';
 if(mods)mods.textContent='Проверяем установку модов…';
 const checks=await Promise.allSettled([window.nova.friendsModsStatus()]);
 if(status)status.textContent='Общий сервер Nova Friends настроен автоматически.';
 if(checks[0].status==='fulfilled'){
  const result=checks[0].value;
  const fabric=document.querySelector('[data-download-url*="nova-friends-fabric"]');
  if(fabric){fabric.disabled=!!result.fabric;fabric.textContent=result.fabric?'✓ УСТАНОВЛЕНО ДЛЯ FABRIC':'⬇ СКАЧАТЬ ДЛЯ FABRIC';}
 }else if(mods){mods.textContent='Не удалось проверить моды: '+checks[0].reason.message;}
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
  for(const id of ['versionSelect','serverVersion','homeVersion','modsGameVersion','packsGameVersion','shadersGameVersion']){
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
 try{await window.nova.launchGame({version,loader:$('loaderSelect').value,nickname:$('nickname').value.trim(),maxMemory:Number(localStorage.getItem('nova-memory-gb')||4)*1024,fpsBoost:localStorage.getItem('nova-fps-boost')==='true'});msg('homeMessage','Minecraft запускается. Приятной игры!')}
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

document.querySelectorAll('[data-url]').forEach(b=>b.onclick=()=>{window.nova.openLink(b.dataset.url);if(b.dataset.downloadUrl)setTimeout(()=>window.nova.openLink(b.dataset.downloadUrl),700);});
const addonUi={
 mods:{list:'modsList',path:'modsPath',query:'modsQuery',version:'modsGameVersion',catalog:'modsCatalog',button:'addMods',folder:'mods',kind:'mod'},
 resourcepacks:{list:'packsList',path:'packsPath',query:'packsQuery',version:'packsGameVersion',catalog:'packsCatalog',button:'addPacks',folder:'resourcepacks',kind:'resourcepack'},
 shaderpacks:{list:'shadersList',path:'shadersPath',query:'shadersQuery',version:'shadersGameVersion',catalog:'shadersCatalog',button:'addShaders',folder:'shaderpacks',kind:'shader'}
};
async function loadFiles(kind){
 const ui=addonUi[kind];if(!ui)return;
 const names=await window.nova.listFiles(kind),list=$(ui.list);list.innerHTML='';
 if(!names.length)list.innerHTML='<div class="hint">Пока ничего не установлено.</div>';
 names.forEach(n=>{const d=document.createElement('div');d.className='file-item';d.textContent=n;list.appendChild(d)});
 const paths=await window.nova.paths();$(ui.path).textContent=paths.minecraft+'\\'+kind;
 const [mods,packs,shaders]=await Promise.all([window.nova.listFiles('mods'),window.nova.listFiles('resourcepacks'),window.nova.listFiles('shaderpacks')]);
 $('statFiles').textContent=mods.length+' / '+packs.length+' / '+shaders.length;
}
async function addLocalFiles(kind){
 const ui=addonUi[kind];const r=await window.nova.pickInstall(kind);
 if(!r.cancelled){msg(ui.path,'Добавлено: '+r.copied.join(', '));loadFiles(kind);}
}
$('addMods').onclick=()=>addLocalFiles('mods');
$('addPacks').onclick=()=>addLocalFiles('resourcepacks');
$('addShaders').onclick=()=>addLocalFiles('shaderpacks');
document.querySelectorAll('[data-addon-tab]').forEach(tab=>tab.addEventListener('click',()=>{
 document.querySelectorAll('[data-addon-tab]').forEach(x=>x.classList.toggle('active',x===tab));
 document.querySelectorAll('[data-addon-panel]').forEach(panel=>{
  const active=panel.dataset.addonPanel===tab.dataset.addonTab;panel.hidden=!active;panel.classList.toggle('active',active);
 });
 const kind=tab.dataset.addonTab;loadFiles(kind);
}));
async function searchCatalog(kind){
 const ui=addonUi[kind];if(!ui)return;
 const query=$(ui.query).value.trim(),gameVersion=$(ui.version).value;
 const loader=kind==='mod'?$('modsLoader').value:'any',target=$(ui.catalog);
 target.innerHTML='<div class="hint">Ищем на Modrinth…</div>';
 try{
  const hits=await window.nova.searchCatalog({kind:ui.kind,query,gameVersion,loader});
  target.innerHTML='';
  if(!hits.length){target.innerHTML='<div class="hint">Ничего не найдено для выбранных параметров.</div>';return}
  hits.forEach(hit=>{
   const row=document.createElement('div');row.className='catalog-item';
   if(hit.icon){const img=document.createElement('img');img.src=hit.icon;img.alt='';row.appendChild(img)}
   const meta=document.createElement('div');meta.className='meta';
   const title=document.createElement('b');title.textContent=hit.title;
   const desc=document.createElement('small');desc.textContent=hit.description+' · '+hit.downloads.toLocaleString()+' загрузок';
   meta.append(title,desc);row.appendChild(meta);
   const button=document.createElement('button');button.textContent='УСТАНОВИТЬ';
   button.onclick=async()=>{
    button.disabled=true;button.textContent='…';
    try{const result=await window.nova.installCatalog({projectId:hit.id,kind:ui.kind,gameVersion,loader});button.textContent='ГОТОВО';button.title=result.filename;loadFiles(kind)}
    catch(e){button.disabled=false;button.textContent='ПОВТОРИТЬ';button.title=e.message;alert(e.message)}
   };
   row.appendChild(button);target.appendChild(row);
  });
 }catch(e){target.innerHTML='<div class="hint">Ошибка каталога: '+e.message+'</div>'}
}
$('searchMods').onclick=()=>searchCatalog('mods');
$('searchPacks').onclick=()=>searchCatalog('resourcepacks');
$('searchShaders').onclick=()=>searchCatalog('shaderpacks');

async function checkJava(){
 const title=$('javaTitle'),detail=$('javaDetail');
 title.textContent='Проверяем Java…';detail.textContent='Проверка системной установки Java.';
 try{
  const r=await window.nova.checkJava();
  title.textContent=r.installed?`Java ${r.version} обнаружена`:'Java не найдена';
  detail.textContent=r.installed?'Среда выполнения доступна.':'Установи Java для запуска Minecraft и сервера.';
  $('statJava').textContent=r.installed?'Найдена':'Не найдена';
  $('statJavaDetail').textContent=r.version||'Нужна установка';
 }catch(error){
  title.textContent='Не удалось проверить Java';
  detail.textContent='Проверка завершилась ошибкой: '+(error?.message||String(error));
  $('statJava').textContent='Ошибка';
  $('statJavaDetail').textContent='Нажми «Проверить», чтобы повторить.';
 }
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
$('serverAvatar').addEventListener('change',()=>{
 const file=$('serverAvatar').files?.[0],preview=$('serverAvatarPreview'),placeholder=$('serverAvatarPlaceholder'),name=$('serverAvatarFileName');
 if(!file){preview.removeAttribute('src');preview.hidden=true;placeholder.hidden=false;name.textContent='Выбрать фотографию';return;}
 if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||file.size>512*1024){$('serverAvatar').value='';preview.removeAttribute('src');preview.hidden=true;placeholder.hidden=false;name.textContent='Выбрать фотографию';msg('serverMessage','Аватар должен быть PNG/JPG/WEBP/GIF до 512 КБ.');return;}
 const reader=new FileReader();
 reader.onload=()=>{preview.src=String(reader.result||'');preview.hidden=false;placeholder.hidden=true;name.textContent=file.name;};
 reader.onerror=()=>msg('serverMessage','Не удалось прочитать фотографию.');
 reader.readAsDataURL(file);
});
$('createServer').onclick=async()=>{
 const button=$('createServer');button.disabled=true;msg('serverMessage','Проверяем параметры и загружаем серверный файл…');
 try{
  const avatarFile=$('serverAvatar').files?.[0];let avatar='';
  if(avatarFile){if(!/^image\/(png|jpeg|webp|gif)$/.test(avatarFile.type)||avatarFile.size>512*1024)throw new Error('Аватар должен быть PNG/JPG/WEBP/GIF до 512 КБ.');avatar=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=()=>reject(new Error('Не удалось прочитать аватар.'));reader.readAsDataURL(avatarFile);});}
  const result=await window.nova.createServer({name:$('serverName').value,type:$('serverType').value,version:$('serverVersion').value,port:25565,maxPlayers:Number($('serverMaxPlayers').value),description:$('serverDescription').value,avatar});
  createdServer=result;setServerWorkspace(true,false);$('serverFolder').textContent=result.folder;$('serverAvatar').value='';$('serverAvatarPreview').removeAttribute('src');$('serverAvatarPreview').hidden=true;$('serverAvatarPlaceholder').hidden=false;$('serverAvatarFileName').textContent='Выбрать фотографию';renderCreatedServer(result);await loadManagedServers(result.folder);if(result.type==='paper')loadPaperServers(result.folder);$('eula').checked=!result.needsEula;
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
document.querySelectorAll('[data-server-tool-tab]').forEach(tab=>tab.addEventListener('click',()=>{
 document.querySelectorAll('[data-server-tool-tab]').forEach(item=>item.classList.toggle('active',item===tab));
 document.querySelectorAll('[data-server-tool-panel]').forEach(panel=>{
  const active=panel.dataset.serverToolPanel===tab.dataset.serverToolTab;
  panel.hidden=!active;panel.classList.toggle('active',active);
 });
}));
$('serverTitleSend').onclick=async()=>{
 const button=$('serverTitleSend'),title=$('serverTitleText').value.trim();
 if(!createdServer?.folder){msg('serverTitleMessage','Сначала выбери или создай сервер.');return;}
 if(!title){msg('serverTitleMessage','Введи главный текст объявления.');return;}
 button.disabled=true;msg('serverTitleMessage','Отправляем объявление игрокам…');
 try{
  await window.nova.broadcastServerTitle({folder:createdServer.folder,title,subtitle:$('serverSubtitleText').value,color:$('serverTitleColor').value,seconds:Number($('serverTitleTime').value)});
  msg('serverTitleMessage','Объявление отправлено всем игрокам на сервере.');
 }catch(error){msg('serverTitleMessage','Не удалось отправить: '+error.message);}
 finally{button.disabled=false;}
};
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
 if(!state.running){$('serverAddresses').textContent='';if(createdServer){renderServerPlayers();refreshServerStats();}if(state.code!==undefined)msg('serverMessage',state.code===0?'Сервер корректно остановлен.':'Сервер завершился (код '+(state.code??'неизвестен')+'). Проверь консоль.');return;}
 try{const info=await window.nova.getServerConnectionInfo();$('serverAddresses').textContent='Адрес сервера: '+(createdServer?.address||info.local)+'\nНа этом ПК: '+info.local+(info.lan.length?'\nВ локальной сети: '+info.lan.join('  ·  '):'\nLAN-адрес не найден. Проверь подключение к сети.');}
 catch(error){$('serverAddresses').textContent='Не удалось определить адреса: '+error.message;}
 if(createdServer)renderServerPlayers();
});





let playerTab='online',selectedServerPlayer='';
function setPlayerTab(tab){playerTab=tab;document.querySelectorAll('[data-player-tab]').forEach(b=>b.classList.toggle('active',b.dataset.playerTab===tab));renderServerPlayers();}
document.querySelectorAll('[data-player-tab]').forEach(b=>b.addEventListener('click',()=>setPlayerTab(b.dataset.playerTab)));
function renderCreatedServer(server){const target=$('serverFolder');if(server&&server.avatar){const img=document.createElement('img');img.src=server.avatar;img.alt='Аватар сервера';img.className='created-server-avatar';target.prepend(img);}if(server&&server.description){const desc=document.createElement('div');desc.className='created-server-description';desc.textContent=server.description;target.appendChild(desc);}}
async function renderServerPlayers(){
 const list=$('serverPlayersList');if(!list)return;if(!createdServer){list.textContent='Сначала создай сервер.';return;}list.textContent='Загружаем игроков…';
 try{const data=await window.nova.getServerPlayers(createdServer.folder);$('serverPlayersSummary').textContent=data.online.length+' онлайн · '+data.history.length+' в истории';const entries=playerTab==='online'?data.online:data.history;list.innerHTML='';
  if(!entries.length){list.textContent=playerTab==='online'?'Сейчас никто не играет.':'История игроков пока пуста.';return;}
  entries.forEach(p=>{const btn=document.createElement('button');btn.type='button';btn.className='server-player-item'+(selectedServerPlayer===p.name?' active':'');const dot=document.createElement('i');dot.className=p.online?'online':'offline';const name=document.createElement('b');name.textContent=p.name;const state=document.createElement('small');state.textContent=p.online?'В игре':'Был на сервере';btn.append(dot,name,state);btn.onclick=()=>{selectedServerPlayer=p.name;loadServerPlayerDetails(p.name,p.online);list.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===btn));};list.appendChild(btn);});
 }catch(e){list.textContent='Ошибка: '+e.message;$('serverPlayersMessage').textContent=e.message;}
}
async function loadServerPlayerDetails(name,online){
 const target=$('serverPlayerDetails');target.textContent='Загружаем '+name+'…';
 try{const data=await window.nova.getServerPlayerDetails({folder:createdServer.folder,name,online});target.innerHTML='';
  const head=document.createElement('div');head.className='server-player-heading';const title=document.createElement('b');title.textContent=name;const state=document.createElement('span');state.textContent=online?'● В СЕТИ':'○ НЕ В СЕТИ';state.className=online?'online-text':'offline-text';head.append(title,state);target.appendChild(head);
  const stats=document.createElement('div');stats.className='server-player-stats';[['Здоровье',data.health??'—'],['Еда',data.food??'—'],['Администратор',data.operator?'Да':'Нет'],['Бан',data.banned?'Заблокирован':'Нет']].forEach(([l,v])=>{const cell=document.createElement('div');const small=document.createElement('small');small.textContent=l;const strong=document.createElement('b');strong.textContent=String(v);cell.append(small,strong);stats.appendChild(cell);});target.appendChild(stats);
  const h=document.createElement('h4');h.textContent='Инвентарь';target.appendChild(h);const inv=document.createElement('pre');inv.className='server-player-inventory';inv.textContent=online?(data.inventory||'Инвентарь не получен.'):'Инвентарь доступен, когда игрок онлайн.';target.appendChild(inv);
  const actions=document.createElement('div');actions.className='server-player-actions';const add=(label,action,disabled)=>{const b=document.createElement('button');b.type='button';b.className='outline';b.textContent=label;b.disabled=disabled;b.onclick=async()=>{b.disabled=true;try{await window.nova.serverPlayerAction({folder:createdServer.folder,name,action});$('serverPlayersMessage').textContent=action==='ban'?'Игрок '+name+' заблокирован.':action==='unban'?'Игрок '+name+' разблокирован.':'Команда отправлена игроку '+name+'.';await renderServerPlayers();await loadServerPlayerDetails(name,online);}catch(e){$('serverPlayersMessage').textContent=e.message;b.disabled=false;}};actions.appendChild(b);};
  add('− HP','damage',!online);add('+ HP','heal',!online);add('− ЕДА','hunger',!online);add('+ ЕДА','feed',!online);add(data.operator?'СНЯТЬ АДМИНА':'СДЕЛАТЬ АДМИНОМ',data.operator?'deop':'op',false);add(data.banned?'РАЗБАНИТЬ':'ЗАБАНИТЬ',data.banned?'unban':'ban',false);target.appendChild(actions);
 }catch(e){target.textContent='Не удалось загрузить данные: '+e.message;}
}
$('refreshServerPlayers')?.addEventListener('click',renderServerPlayers);
$('showConnectHelp')?.addEventListener('click',()=> $('playersConnectHelp')?.click());
$('closeConnectHelp')?.addEventListener('click',()=> $('serverConnectDialog')?.close());
document.querySelectorAll('[data-copy-connect]').forEach(button=>button.addEventListener('click',async()=>{
 const value=button.dataset.copyConnect==='local'?$('connectLocalAddress').textContent:$('connectLanAddresses').textContent.split(' · ')[0];
 try{await navigator.clipboard.writeText(value);button.textContent='СКОПИРОВАНО';setTimeout(()=>button.textContent='КОПИРОВАТЬ',1500);}catch{$('serverPlayersMessage').textContent='Не удалось скопировать адрес. Выдели его и скопируй вручную.';}
}));
$('playersConnectHelp')?.addEventListener('click',async()=>{
 const dialog=$('serverConnectDialog');if(!dialog)return;
 try{
  const info=await window.nova.getServerConnectionInfo();
  const port=createdServer?.port||info.port||25565;
  $('connectLocalAddress').textContent='127.0.0.1:'+port;
  $('connectPort').textContent=String(port);
  $('connectLanAddresses').textContent=info.lan?.length?info.lan.map(x=>x.replace(/:\\d+$/,'')+':'+port).join(' · '):'LAN-адрес не найден. Проверь подключение к Wi-Fi.';
 }catch(error){$('connectLanAddresses').textContent='Не удалось определить адрес: '+error.message;}
 dialog.showModal();
});

function setServerWorkspace(hasServers,showCreate=false){
 const bar=$('serverManageBar'),form=$('serverCreatePanel');
 if(bar)bar.hidden=!hasServers;
 if(form)form.hidden=hasServers&&!showCreate;
}
async function loadManagedServers(preferredFolder){
 const select=$('serverManageSelect');if(!select)return;
 try{
  const items=await window.nova.listLocalServers();select.innerHTML='';
  if(!items.length){
   if($('playerServerSelect')){$('playerServerSelect').innerHTML='<option value="">Нет серверов</option>';}
   const empty=document.createElement('option');empty.value='';empty.textContent='Серверов пока нет';select.appendChild(empty);
   createdServer=null;setServerWorkspace(false,true);$('serverPlayersList').textContent='Сначала создай сервер.';
   return;
  }
  items.forEach(item=>{const option=document.createElement('option');option.value=item.folder;option.textContent=item.name+' · '+item.version+' · '+item.type.toUpperCase();select.appendChild(option);});
  const playerSelect=$('playerServerSelect');if(playerSelect){playerSelect.innerHTML='';items.forEach(item=>{const option=document.createElement('option');option.value=item.folder;option.textContent=item.name+' · '+item.version;playerSelect.appendChild(option);});}
  const chosen=items.find(x=>x.folder===(preferredFolder||createdServer?.folder))||items[0];
  setServerWorkspace(true,false);
  if(chosen){
   select.value=chosen.folder;if($('playerServerSelect'))$('playerServerSelect').value=chosen.folder;createdServer={...chosen};
   $('serverFolder').textContent=chosen.folder+' · '+(chosen.address||'');if($('playerServerSelect'))$('playerServerSelect').value=chosen.folder;
   $('eula').checked=!chosen.needsEula;$('startServer').disabled=chosen.needsEula;
   $('serverLog').textContent='Выбран сервер '+chosen.name+'.\nЗапусти его, чтобы увидеть вывод консоли.';
   renderCreatedServer(chosen);selectedServerPlayer='';renderServerPlayers();refreshServerBackups();refreshServerStats();refreshServerSchedule();
  }
 }catch(error){$('serverPlayersMessage').textContent='Не удалось загрузить список серверов: '+error.message;}
}
$('serverManageSelect')?.addEventListener('change',async()=>{
 const folder=$('serverManageSelect').value;if(!folder)return;
  if($('playerServerSelect'))$('playerServerSelect').value=folder;
 try{
  const items=await window.nova.listLocalServers(),chosen=items.find(x=>x.folder===folder);if(!chosen)return;
  createdServer={...chosen};setServerWorkspace(true,false);
  $('serverFolder').textContent=chosen.folder+' · '+(chosen.address||'');
  $('eula').checked=!chosen.needsEula;$('startServer').disabled=chosen.needsEula;
  $('serverLog').textContent='Выбран сервер '+chosen.name+'.\nЗапусти его, чтобы увидеть вывод консоли.';
  renderCreatedServer(chosen);selectedServerPlayer='';renderServerPlayers();refreshServerBackups();refreshServerStats();refreshServerSchedule();
  if(chosen.type==='paper')loadPaperServers(chosen.folder);
 }catch(error){$('serverPlayersMessage').textContent=error.message;}
});
$('playerServerSelect')?.addEventListener('change',()=>{
 const folder=$('playerServerSelect').value;if(!folder)return;
 $('serverManageSelect').value=folder;
 $('serverManageSelect').dispatchEvent(new Event('change'));
});
$('deleteServerButton')?.addEventListener('click',async()=>{
 if(!createdServer){msg('serverMessage','Сначала выбери сервер.');return;}
 const name=createdServer.name||'этот сервер';
 if(!confirm('Удалить сервер «'+name+'» вместе со всеми мирами, плагинами и файлами? Это действие нельзя отменить.'))return;
 const button=$('deleteServerButton');button.disabled=true;
 try{
  await window.nova.deleteLocalServer(createdServer.folder);
  createdServer=null;selectedServerPlayer='';
  $('serverPlayerDetails').textContent='Выбери игрока, чтобы посмотреть его данные и управление.';
  $('serverPlayersList').textContent='Сначала выбери сервер.';
  $('serverFolder').textContent='';$('serverLog').textContent='Сервер удалён.';
  await loadManagedServers();
  msg('serverMessage','Сервер «'+name+'» удалён вместе со всеми файлами.');
 }catch(error){msg('serverMessage','Не удалось удалить сервер: '+error.message);}
 finally{button.disabled=false;}
});
$('newServerButton')?.addEventListener('click',()=>{
 createdServer=null;$('serverManageSelect').value='';if($('playerServerSelect'))$('playerServerSelect').value='';
 const existingNames=[...$('serverManageSelect').options].map(option=>option.textContent.split(' · ')[0]);
 let suffix=2,uniqueName='NovaWorld'+suffix;while(existingNames.includes(uniqueName))uniqueName='NovaWorld'+(++suffix);
 $('serverName').value=uniqueName;$('serverName').placeholder='Например, NovaWorld3';
 $('serverFolder').textContent='';$('serverLog').textContent='Настрой новый сервер и нажми «Создать и скачать».\n';
 $('serverPlayersList').textContent='Сначала создай и запусти сервер.';
 $('serverPlayerDetails').textContent='Выбери игрока, чтобы посмотреть его данные и управление.';
 $('eula').checked=false;$('startServer').disabled=true;
 setServerWorkspace(true,true);$('serverName').focus();
});
$('joinServerButton')?.addEventListener('click',async()=>{
 if(!createdServer){msg('serverMessage','Сначала выбери сервер в списке.');return;}
 if(!saveNick())return;
 const address='127.0.0.1:'+(createdServer.port||25565);
 const button=$('joinServerButton');button.disabled=true;msg('serverMessage','Запускаем Minecraft и подключаемся к '+address+'…');
 try{
  await window.nova.launchGame({version:createdServer.version,loader:'vanilla',nickname:$('nickname').value.trim(),serverAddress:address});
  msg('serverMessage','Minecraft запускается и подключается к '+address+'.');
 }catch(error){msg('serverMessage','Не удалось подключиться: '+error.message);}
 finally{button.disabled=false;}
});
loadManagedServers();


// Hova Visuals settings and one-click installation
const VISUAL_GROUPS=[
 ['Производительность',[['fpsBoost','FPS Boost — экономный режим HUD (меньше сканирования мира)']]],
 ['Анимации интерфейса',[['animateInventory','Плавное открытие инвентаря'],['animateContainers','Плавное открытие сундуков и контейнеров'],['animateClickGui','Анимация меню Hova по F6']]],
 ['Основной HUD',[['showFps','FPS'],['showPing','Пинг'],['showCoordinates','Координаты'],['showArmorHud','Броня HUD'],['showTargetHud','Цель HUD'],['showPotionHud','Эффекты HUD'],['showTotemCounter','Счётчик тотемов'],['showWorldClock','Часы мира'],['showHealth','Здоровье'],['showHunger','Голод'],['showSpeed','Скорость'],['showNear','Игроки рядом'],['showBiome','Биом'],['showDimension','Измерение'],['showExperience','Опыт и уровень'],['showHeldItem','Предмет в руке'],['showKeystrokes','Клавиши'],['showCompass','Компас'],['showCps','CPS']]],
 ['Информация о мире',[['showYawPitch','Yaw / Pitch'],['showChunkCoords','Координаты чанка'],['showDayCount','День мира'],['showMoonPhase','Фаза луны'],['showWeather','Погода'],['showLightLevel','Уровень освещения'],['showSkyLight','Небесный свет'],['showBlockLight','Свет блока'],['showTargetBlock','Блок под прицелом'],['showTargetDistance','Дистанция до цели'],['showBlockBelow','Блок под ногами'],['showBiomeTemp','Температура биома']]],
 ['Инвентарь и окружение',[['showOffhand','Вторая рука'],['showHotbarSlot','Слот хотбара'],['showEmptySlots','Пустые слоты'],['showArmorAverage','Средняя прочность брони'],['showEffectCount','Количество эффектов'],['showNearbyEntities','Сущности рядом'],['showNearbyMobs','Мобы рядом'],['showDroppedItems','Выпавшие предметы']]],
 ['Мини-индикаторы предметов',[['showMiniSword','Меч'],['showMiniShield','Щит'],['showMiniBow','Лук'],['showMiniCrossbow','Арбалет'],['showMiniTrident','Трезубец'],['showMiniTotem','Тотем'],['showMiniPotion','Зелье'],['showMiniGoldenApple','Золотое яблоко'],['showMiniPearl','Эндер-жемчуг'],['showMiniClock','Часы'],['showMiniCompass','Компас'],['showMiniElytra','Элитры'],['showFlightStatus','Статус полёта'],['showHeldDurabilityBar','Прочность предмета'],['showArmorDurabilityBars','Прочность брони'],['showEnchantMarker','Метка зачарования'],['showHotbarItemName','Название предмета'],['showEffectIcons','Метки эффектов'],['showUseProgress','Прогресс использования'],['showOffhandIcon','Иконка второй руки']]],
 ['PvP — боевые функции',[['showCps','CPS кликов'],['showTargetHud','Здоровье цели'],['showTargetDistance','Дистанция до цели'],['showArmorHud','Четыре слота брони'],['showArmorDurabilityBars','Полоски прочности брони'],['showHeldDurabilityBar','Прочность оружия'],['showEffectIcons','Иконки эффектов'],['showPotionHud','Активные эффекты и таймеры'],['showTotemCounter','Счётчик тотемов'],['showMiniTotem','Иконка тотема'],['showMiniGoldenApple','Иконка золотого яблока'],['showMiniPearl','Иконка эндер-жемчуга'],['showMiniSword','Иконка меча'],['showMiniShield','Иконка щита'],['showMiniBow','Иконка лука'],['showMiniCrossbow','Иконка арбалета'],['showMiniTrident','Иконка трезубца'],['showUseProgress','Прогресс использования предмета'],['showEnchantMarker','Индикатор зачарования'],['showOffhand','Содержимое второй руки']]]
];
const VISUAL_MODES=[
 {name:'Ranked PvP',category:'PvP',icon:'⚔',desc:'Чистый соревновательный HUD',on:['showFps','showPing','showArmorHud','showTargetHud','showPotionHud','showTotemCounter','showHealth','showHunger','showKeystrokes','showCps','showHeldDurabilityBar','showArmorDurabilityBars','showUseProgress']},
 {name:'Crystal PvP',category:'PvP',icon:'◇',desc:'Всё важное для быстрых файтов',on:['showFps','showPing','showArmorHud','showTargetHud','showTotemCounter','showHealth','showHunger','showCps','showKeystrokes','showHeldItem','showOffhand','showMiniTotem','showMiniGoldenApple','showMiniPearl','showArmorDurabilityBars']},
 {name:'Sword PvP',category:'PvP',icon:'⚔',desc:'Минимум отвлечений в дуэли',on:['showFps','showPing','showHealth','showHunger','showArmorHud','showTargetHud','showKeystrokes','showCps','showHeldDurabilityBar','showHotbarItemName']},
 {name:'UHC',category:'PvP',icon:'♥',desc:'Здоровье, броня и ресурсы',on:['showFps','showPing','showHealth','showHunger','showArmorHud','showCoordinates','showTargetHud','showPotionHud','showTotemCounter','showKeystrokes']},
 {name:'Practice',category:'PvP',icon:'◎',desc:'Тренировка механик и кликов',on:['showFps','showPing','showCps','showKeystrokes','showYawPitch','showTargetHud','showHealth']},
 {name:'Survival+',category:'Выживание',icon:'♧',desc:'Сбалансированный интерфейс на каждый день',on:['showFps','showPing','showCoordinates','showArmorHud','showPotionHud','showHealth','showHunger','showExperience','showCompass','showWorldClock','showBiome','showDimension']},
 {name:'Hardcore',category:'Выживание',icon:'♥',desc:'Выживание с контролем каждого ресурса',on:['showHealth','showHunger','showArmorHud','showPotionHud','showCoordinates','showLightLevel','showBlockBelow','showBiome','showWeather','showDayCount','showTotemCounter']},
 {name:'Builder',category:'Строительство',icon:'▦',desc:'Координаты, чанки и освещение',on:['showCoordinates','showChunkCoords','showBiome','showDimension','showLightLevel','showSkyLight','showBlockLight','showBlockBelow','showCompass']},
 {name:'Redstone Lab',category:'Строительство',icon:'⌁',desc:'Техническая информация и точность',on:['showCoordinates','showChunkCoords','showYawPitch','showLightLevel','showSkyLight','showBlockLight','showTargetBlock','showTargetDistance','showBlockBelow','showFps']},
 {name:'Explorer',category:'Исследование',icon:'⌖',desc:'Навигация по новым территориям',on:['showCoordinates','showCompass','showBiome','showBiomeTemp','showDimension','showWeather','showWorldClock','showDayCount','showMoonPhase','showTargetDistance']},
 {name:'Cave Finder',category:'Исследование',icon:'◈',desc:'Свет, глубина и блок под прицелом',on:['showCoordinates','showChunkCoords','showLightLevel','showSkyLight','showBlockLight','showTargetBlock','showTargetDistance','showBlockBelow','showFps']},
 {name:'Nether Run',category:'Исследование',icon:'♨',desc:'Ориентиры и контроль маршрута',on:['showCoordinates','showCompass','showBiome','showDimension','showHealth','showArmorHud','showWorldClock','showTargetDistance']},
 {name:'End Explorer',category:'Исследование',icon:'✧',desc:'Полет, элитры и ориентирование',on:['showCoordinates','showCompass','showDimension','showHealth','showArmorHud','showFlightStatus','showMiniElytra','showTargetDistance']},
 {name:'Farmer',category:'Выживание',icon:'♣',desc:'Удобный спокойный HUD для фермы',on:['showHealth','showHunger','showExperience','showWorldClock','showDayCount','showWeather','showBiome','showNearbyMobs','showDroppedItems']},
 {name:'Mob Hunter',category:'Выживание',icon:'☠',desc:'Мобы, эффекты и боевой статус',on:['showHealth','showHunger','showArmorHud','showPotionHud','showEffectCount','showEffectIcons','showNearbyMobs','showNearbyEntities','showTargetHud','showTotemCounter']},
 {name:'Minimal',category:'Производительность',icon:'—',desc:'Только самое необходимое на экране',on:['showFps','showPing','showCoordinates','animateInventory','animateContainers']},
 {name:'FPS Boost',category:'Производительность',icon:'↗',desc:'Лёгкий интерфейс и меньше лишнего HUD',on:['fpsBoost','showFps','showPing']},
 {name:'Cinematic',category:'Производительность',icon:'▣',desc:'Чистый экран для скриншотов и видео',on:['animateInventory','animateContainers','animateClickGui']},
 {name:'Streamer',category:'Строительство',icon:'◉',desc:'Информативный, но аккуратный HUD',on:['showFps','showPing','showCoordinates','showKeystrokes','showCps','showHealth','showArmorHud','showPotionHud','showBiome','showWorldClock']},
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
const HUD_LAYOUT_META={
 status:{x:'statusCardX',y:'statusCardY',scale:'statusCardScale',defaultX:16,defaultY:16,w:572,h:68},
 nearby:{x:'nearbyCardX',y:'nearbyCardY',scale:'nearbyCardScale',defaultX:16,defaultY:640,w:572,h:408},
 target:{x:'targetCardX',y:'targetCardY',scale:'targetCardScale',defaultX:764,defaultY:896,w:392,h:88},
 armor:{x:'armorCardX',y:'armorCardY',scale:'armorCardScale',defaultX:1464,defaultY:980,w:584,h:116},
 cps:{x:'cpsCardX',y:'cpsCardY',scale:'cpsCardScale',defaultX:1520,defaultY:820,w:236,h:48},
 keys:{x:'keysCardX',y:'keysCardY',scale:'keysCardScale',defaultX:1700,defaultY:56,w:184,h:176}
};
let hudLayoutPositions={};
let hudLayoutSelected='status';
function clampHudLayout(v,max){return Math.max(0,Math.min(max,Number.isFinite(Number(v))?Math.round(Number(v)):0));}
function applyHudAppearancePreview(){
 const stage=$('hudLayoutStage');if(!stage)return;
 const hex=id=>$(id)?.value||'#050907';
 const transparency=Math.max(0,Math.min(100,Number($('cardBackgroundAlpha')?.value??6)) * 2.55);
 const alpha=(255-transparency)/255;
 const bg=hex('cardBackgroundColor'),border=hex('cardBorderColor'),text=hex('cardTextColor'),accent=hex('cardAccentColor');
 const borderWidth=Math.max(1,Math.min(5,Number($('cardBorderWidth')?.value??2)));
 const radius=Math.max(0,Math.min(14,Number($('cardCornerRadius')?.value??7)));
 const glow=!!$('cardGlow')?.checked;
 const rgb=bg.slice(1);
 const bgRgba='rgba('+parseInt(rgb.slice(0,2),16)+','+parseInt(rgb.slice(2,4),16)+','+parseInt(rgb.slice(4,6),16)+','+alpha+')';
 const apply=el=>{
  el.style.setProperty('--preview-bg',bg);
  el.style.setProperty('--preview-bg-rgba',bgRgba);
  el.style.setProperty('--preview-alpha',String(alpha));
  el.style.setProperty('--preview-border',border);
  el.style.setProperty('--preview-text',text);
  el.style.setProperty('--preview-accent',accent);
  el.style.setProperty('--preview-border-width',borderWidth+'px');
  el.style.setProperty('--preview-radius',radius+'px');
  el.style.setProperty('--preview-glow',glow?'0 0 16px '+border+'55':'none');
 };
 apply(stage);
 const preview=document.querySelector('.hud-theme-preview');if(preview)apply(preview);
}
function renderFeaturePreviews(stage){
 stage.querySelectorAll('.hud-feature-preview').forEach(el=>el.remove());
 const special=new Set(['showFps','showPing','showCoordinates','showNear','showTargetHud','showArmorHud','showCps','showKeystrokes','showCompass']);
 let row=0;
 VISUAL_GROUPS.forEach(([group,items])=>items.forEach(([key,label])=>{
  if(special.has(key)||!key.startsWith('show'))return;
  const input=document.querySelector('[data-visual-key="'+key+'"]');if(!input?.checked)return;
  const el=document.createElement('div');el.className='hud-feature-preview';el.textContent=label.toUpperCase();
  const col=row%4,line=Math.floor(row/4);
  el.style.left=((20+col*460)/1920*100)+'%';
  el.style.top=((150+line*62)/1080*100)+'%';
  el.style.width=(420/1920*100)+'%';
  el.style.height=(48/1080*100)+'%';
  const sw=stage.getBoundingClientRect().width;el.style.fontSize=(22*sw/1920)+'px';
  stage.appendChild(el);row++;
 }));
}
function paintHudLayout(){
 const stage=$('hudLayoutStage');if(!stage)return;
 applyHudAppearancePreview();
 renderFeaturePreviews(stage);
 for(const [key,pos] of Object.entries(hudLayoutPositions)){
  const el=stage.querySelector('[data-layout-card="'+key+'"]');if(!el)continue;
  el.style.left=(pos.x/1920*100)+'%';el.style.top=(pos.y/1080*100)+'%';el.style.width=(HUD_LAYOUT_META[key].w/1920*100)+'%';el.style.minHeight=(HUD_LAYOUT_META[key].h/1080*100)+'%';el.style.transform='scale('+(pos.scale||1)+')';el.style.transformOrigin='top left';
  el.classList.toggle('selected',key===hudLayoutSelected);
 }
 const pos=hudLayoutPositions[hudLayoutSelected]||{x:0,y:0};
 $('hudLayoutSelect').value=hudLayoutSelected;$('hudLayoutX').value=pos.x;$('hudLayoutY').value=pos.y;
 const meta=HUD_LAYOUT_META[hudLayoutSelected],scale=meta&&hudLayoutPositions[hudLayoutSelected].scale||1;$('hudLayoutScale').value=Math.round(scale*100);$('hudLayoutScaleValue').textContent=Math.round(scale*100)+'%';
}
function updateLayoutCardVisibility(){
 const on=id=>!!document.querySelector('[data-visual-key="'+id+'"]')?.checked;
 const flags={status:on('showFps')||on('showPing')||on('showCoordinates'),nearby:on('showNear'),target:on('showTargetHud'),armor:on('showArmorHud'),cps:on('showCps'),keys:on('showKeystrokes')||on('showCompass')};
 for(const [key,visible] of Object.entries(flags)){const el=$('hudLayoutStage')?.querySelector('[data-layout-card="'+key+'"]');if(el)el.hidden=!visible;}
 const stage=$('hudLayoutStage');if(stage)renderFeaturePreviews(stage);
}
function chooseHudLayout(key){if(!HUD_LAYOUT_META[key])return;hudLayoutSelected=key;paintHudLayout();}
function loadHudLayout(cfg){
 hudLayoutPositions={};
 for(const [key,meta] of Object.entries(HUD_LAYOUT_META)){
  const oldResolution=Number(cfg.hudEditorResolution)!==1920;
  const hasSavedX=Number.isInteger(cfg[meta.x])&&cfg[meta.x]>=0;
  const hasSavedY=Number.isInteger(cfg[meta.y])&&cfg[meta.y]>=0;
  const rawX=hasSavedX?cfg[meta.x]:meta.defaultX;
  const rawY=hasSavedY?cfg[meta.y]:meta.defaultY;
  hudLayoutPositions[key]={x:clampHudLayout(oldResolution&&hasSavedX?rawX*2:rawX,1920),y:clampHudLayout(oldResolution&&hasSavedY?rawY*2:rawY,1080),scale:Math.max(.2,Math.min(2,Number.isFinite(Number(cfg[meta.scale]))?Number(cfg[meta.scale]):1))};
 }
 hudLayoutSelected='status';paintHudLayout();updateLayoutCardVisibility();
}
function updateHudLayoutAxis(axis,value){
 const pos=hudLayoutPositions[hudLayoutSelected];if(!pos)return;
 pos[axis]=clampHudLayout(value,axis==='x'?1920:1080);paintHudLayout();
}
function updateHudLayoutScale(value){const pos=hudLayoutPositions[hudLayoutSelected];if(!pos)return;pos.scale=Math.max(.2,Math.min(2,Number(value)/100));paintHudLayout();}
function saveHudLayout(cfg){
 cfg.hudEditorResolution=1920;
 for(const [key,meta] of Object.entries(HUD_LAYOUT_META)){
  const pos=hudLayoutPositions[key]||{x:meta.defaultX,y:meta.defaultY};
  cfg[meta.x]=pos.x;cfg[meta.y]=pos.y;cfg[meta.scale]=pos.scale||1;
 }
}
$('hudLayoutSelect').addEventListener('change',e=>chooseHudLayout(e.target.value));
$('hudLayoutX').addEventListener('change',e=>updateHudLayoutAxis('x',e.target.value));
$('hudLayoutY').addEventListener('change',e=>updateHudLayoutAxis('y',e.target.value));
$('hudLayoutScale').addEventListener('input',e=>updateHudLayoutScale(e.target.value));
$('hudLayoutReset').addEventListener('click',()=>{
 for(const [key,meta] of Object.entries(HUD_LAYOUT_META))hudLayoutPositions[key]={x:meta.defaultX,y:meta.defaultY,scale:1};
 chooseHudLayout('status');msg('hudLayoutMessage','Позиции сброшены. Нажми «Сохранить», чтобы применить.');
});
document.querySelectorAll('[data-layout-card]').forEach(card=>{
 card.addEventListener('pointerdown',e=>{
  e.preventDefault();const key=card.dataset.layoutCard;chooseHudLayout(key);
  const stage=$('hudLayoutStage'),rect=stage.getBoundingClientRect(),start=hudLayoutPositions[key];
  const offsetX=e.clientX-(rect.left+start.x/1920*rect.width),offsetY=e.clientY-(rect.top+start.y/1080*rect.height);
  card.setPointerCapture(e.pointerId);
  const move=ev=>{
   const pos=hudLayoutPositions[key];
   pos.x=clampHudLayout((ev.clientX-rect.left-offsetX)/rect.width*1920,1920);
   pos.y=clampHudLayout((ev.clientY-rect.top-offsetY)/rect.height*1080,1080);
   paintHudLayout();
  };
  const end=()=>{card.removeEventListener('pointermove',move);card.removeEventListener('pointerup',end);card.removeEventListener('pointercancel',end);};
  card.addEventListener('pointermove',move);card.addEventListener('pointerup',end);card.addEventListener('pointercancel',end);
 });
});
async function loadVisuals(){
 const target=$('visualsOptions');if(!target)return;
 try{
  const cfg=await window.nova.getVisualsConfig();
  const toHex=value=>'#'+(Number(value)>>>0).toString(16).slice(-6).padStart(6,'0');
  $('cardBackgroundColor').value=toHex(cfg.cardBackgroundColor??0xFF050907);
  $('cardBorderColor').value=toHex(cfg.cardBorderColor??0xFF20F05A);
  $('cardTextColor').value=toHex(cfg.cardTextColor??0xFFEAF5EC);
  $('cardAccentColor').value=toHex(cfg.cardAccentColor??0xFF65F58A);
  $('cardBackgroundAlpha').value=Math.round((255-(Number.isInteger(cfg.cardBackgroundAlpha)?cfg.cardBackgroundAlpha:240))*100/255);
  $('cardAlphaValue').textContent=Math.round(Number($('cardBackgroundAlpha').value))+'%';target.innerHTML='';updateVisualsMasterControl(cfg.visualsEnabled!==false);$('visualMenuKey').value=String(Number.isInteger(cfg.openMenuKey)?cfg.openMenuKey:295);$('fpsStyle').value=String(Number.isInteger(cfg.fpsStyle)?cfg.fpsStyle:1);$('fpsShowLabel').checked=cfg.fpsShowLabel!==false;$('fpsShowIcon').checked=cfg.fpsShowIcon!==false;$('visualLocalTime').value=String(!!cfg.localNight);$('visualTimeKey').value=String(Number.isInteger(cfg.timeToggleKey)?cfg.timeToggleKey:298);$('visualTimeEnabled').checked=!!cfg.timeOverrideEnabled;$('visualTimeWidget').checked=cfg.showTimeWidget!==false;
  VISUAL_GROUPS.forEach(([group,items])=>{
   const heading=document.createElement('div');heading.className='visual-group';heading.textContent=group;target.appendChild(heading);
   items.forEach(([key,label])=>{
    const row=document.createElement('article');row.className='visual-toggle nv-module-card';
    const info=document.createElement('div');info.className='nv-module-card-info';
    const icon=document.createElement('span');icon.className='nv-module-icon';icon.textContent=({showFps:'◷',showPing:'⌁',showCoordinates:'⌖',showArmorHud:'⬡',showTargetHud:'◎',showPotionHud:'⚗',showKeystrokes:'⌨',showCompass:'✥',showCps:'⚡',showHealth:'♥',showHunger:'◇',showWorldClock:'☼',showSpeed:'➤',showBiome:'♧',showDimension:'▦'})[key]||'✧';
    const copy=document.createElement('div');copy.className='nv-module-copy';
    const title=document.createElement('b');title.textContent=label;
    const descriptions={showFps:'Отображает текущую частоту кадров.',showPing:'Показывает задержку соединения с сервером.',showCoordinates:'Координаты игрока в реальном времени.',showArmorHud:'Показывает надетую броню и её состояние.',showTargetHud:'Информация о существе или игроке под прицелом.',showPotionHud:'Активные эффекты и оставшееся время.',showKeystrokes:'Показывает нажатия клавиш движения.',showCompass:'Направление взгляда и стороны света.',showCps:'Счётчик кликов мышью.',showHealth:'Текущее здоровье игрока.',showHunger:'Уровень сытости.',showWorldClock:'Время в игровом мире.',showSpeed:'Скорость передвижения.',showBiome:'Название текущего биома.',showDimension:'Текущее измерение.'};
    const desc=document.createElement('small');desc.textContent=descriptions[key]||'Игровой HUD-модуль Nova Visuals.';
    copy.append(title,desc);info.append(icon,copy);
    const controls=document.createElement('div');controls.className='nv-module-card-controls';
    const activation=document.createElement('label');activation.className='visual-activation nv-module-switch';
    const input=document.createElement('input');input.type='checkbox';input.dataset.visualKey=key;input.checked=!!cfg[key];
    const switchUi=document.createElement('span');switchUi.className='nv-switch-ui';activation.append(input,switchUi);
    const configure=document.createElement('button');configure.type='button';configure.className='visual-config-trigger';configure.textContent='⚙';
    controls.append(configure,activation);
    const details=document.createElement('div');details.className='visual-inline-settings';
    const note=document.createElement('p');note.textContent='Элемент появляется в игровом HUD после активации. Для позиционирования выбери соответствующую карточку в редакторе ниже; цвета, прозрачность и шрифт задаются в общем дизайне HUD.';
    const position=document.createElement('select');position.className='visual-widget-layout-select';
    [['status','Статистика'],['nearby','Игроки рядом'],['target','Цель'],['armor','Броня'],['cps','CPS'],['keys','Клавиши']].forEach(([value,title])=>{const option=document.createElement('option');option.value=value;option.textContent=title;position.appendChild(option);});
    const mapped=key==='showNear'?'nearby':key==='showTargetHud'?'target':key==='showArmorHud'?'armor':key==='showCps'?'cps':key==='showKeystrokes'?'keys':'status';
    position.value=mapped;
    configure.addEventListener('click',()=>{details.classList.toggle('open');if(details.classList.contains('open')){chooseHudLayout(position.value);$('hudLayoutSettingAnchor')?.scrollIntoView({behavior:'smooth',block:'center'});}});
    position.addEventListener('change',()=>{chooseHudLayout(position.value);});
    details.append(note,position);row.append(info,controls);target.append(row,details);
    input.addEventListener('change',updateLayoutCardVisibility);

   });
  });
  $('hudFont').value=String(Number.isInteger(cfg.hudFont)?cfg.hudFont:0);
  $('cardBorderWidth').value=Number.isInteger(cfg.cardBorderWidth)?cfg.cardBorderWidth:2;$('cardBorderWidthValue').textContent=$('cardBorderWidth').value+' px';
  $('cardCornerRadius').value=Number.isInteger(cfg.cardCornerRadius)?cfg.cardCornerRadius:7;$('cardCornerRadiusValue').textContent=$('cardCornerRadius').value+' px';$('cardGlow').checked=cfg.cardGlow!==false;
  loadHudLayout(cfg);applyHudAppearancePreview();renderVisualModes();visualsLoaded=true;
  target.querySelectorAll('[data-visual-key]').forEach(input=>input.addEventListener('change',updateLayoutCardVisibility));
  const names=await window.nova.listFiles('mods');const installed=names.some(n=>n.toLowerCase().includes('hova-visuals'));
  $('visualsInstallState').textContent=installed?'Hova Visuals найден в mods':'Мод ещё не установлен';
 }catch(e){$('visualsInstallState').textContent='Не удалось проверить';msg('visualsMessage',e.message)}
}
$('saveVisuals').onclick=async()=>{
 try{
  const cfg=await window.nova.getVisualsConfig();cfg.visualsEnabled=$('toggleVisuals').dataset.enabled!=='false';document.querySelectorAll('[data-visual-key]').forEach(input=>cfg[input.dataset.visualKey]=input.checked);cfg.openMenuKey=Number($('visualMenuKey').value);cfg.fpsStyle=Number($('fpsStyle').value);cfg.fpsShowLabel=$('fpsShowLabel').checked;cfg.fpsShowIcon=$('fpsShowIcon').checked;cfg.localNight=$('visualLocalTime').value==='true';cfg.timeToggleKey=Number($('visualTimeKey').value);cfg.timeOverrideEnabled=$('visualTimeEnabled').checked;cfg.showTimeWidget=$('visualTimeWidget').checked;
  const parseColor=id=>parseInt($ (id).value.slice(1),16) | 0xFF000000;
  cfg.cardBackgroundColor=parseColor('cardBackgroundColor');cfg.cardBorderColor=parseColor('cardBorderColor');cfg.cardTextColor=parseColor('cardTextColor');cfg.cardAccentColor=parseColor('cardAccentColor');cfg.cardBackgroundAlpha=255-Math.round(Number($('cardBackgroundAlpha').value)*255/100);cfg.hudFont=Number($('hudFont').value);cfg.cardBorderWidth=Number($('cardBorderWidth').value);cfg.cardCornerRadius=Number($('cardCornerRadius').value);cfg.cardGlow=$('cardGlow').checked;
  saveHudLayout(cfg);
  const result=await window.nova.saveVisualsConfig(cfg);msg('visualsMessage','Настройки сохранены: '+result.file);msg('visualsProfileMessage','Твои настройки HUD сохранены.');
 }catch(e){msg('visualsMessage','Ошибка сохранения: '+e.message)}
};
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
 msg('visualsMessage',loader==='optifine'?'Открываем официальный сайт OptiFine…':'Загружаем сборку Nova Visuals и Fabric API…');
 try{
  const r=await window.nova.installVisuals({loader,gameVersion});
  if(r.external){msg('visualsMessage','Официальная страница открыта. Для 1.21.11 выбери OptiFine HD U J9 → Mirror, скачай .jar и запусти его. Hova Visuals работает только с Fabric.');}
  else{$('visualsGameVersion').value='1.21.11';$('homeVersion').value='1.21.11';$('versionSelect').value='1.21.11';$('loaderSelect').value='fabric';rememberGameChoice();msg('visualsMessage','Сборка визуального мода и Fabric API установлены. Я выбрал Fabric 1.21.11 на главной вкладке — запускай игру именно через этот профиль.');$('visualsInstallState').textContent='Nova Visuals · Fabric 1.21.11 выбран';}
 }catch(e){msg('visualsMessage','Не удалось установить: '+e.message)}
 finally{button.disabled=false;updateVisualsLoaderInfo()}
};
['cardBackgroundColor','cardBorderColor','cardTextColor','cardAccentColor'].forEach(id=>$(id).addEventListener('input',applyHudAppearancePreview));
$('cardBackgroundAlpha').addEventListener('input',e=>{$('cardAlphaValue').textContent=Math.round(Number(e.target.value))+'%';applyHudAppearancePreview();});
$('cardBackgroundAlpha').addEventListener('change',()=>{if(visualsLoaded)$('saveVisuals').click();});
$('cardBorderWidth').addEventListener('input',e=>{$('cardBorderWidthValue').textContent=e.target.value+' px';applyHudAppearancePreview();});
$('cardCornerRadius').addEventListener('input',e=>{$('cardCornerRadiusValue').textContent=e.target.value+' px';applyHudAppearancePreview();});
$('cardGlow').addEventListener('change',applyHudAppearancePreview);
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
  showHunger:'HUNGER · 20',showSpeed:'SPEED · 5.2 m/s',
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




/* Nova server suite */
function activeManagedFolder(){return createdServer?.folder||$('serverManageSelect')?.value||'';}
const fmtSuiteBytes=n=>{if(!Number.isFinite(n))return'—';const u=['Б','КБ','МБ','ГБ','ТБ'];let i=0;while(n>=1024&&i<u.length-1){n/=1024;i++;}return n.toFixed(i?1:0)+' '+u[i];};
async function refreshServerBackups(){const folder=activeManagedFolder(),list=$('serverBackupList');if(!folder||!list)return;list.textContent='Загрузка…';try{const items=await window.nova.listServerBackups(folder);list.innerHTML='';if(!items.length){list.textContent='Копий пока нет.';return;}items.forEach(item=>{const row=document.createElement('div');row.className='file-item';const label=document.createElement('span');label.textContent=item.name+' · '+new Date(item.created).toLocaleString();const btn=document.createElement('button');btn.className='outline';btn.textContent='ВОССТАНОВИТЬ';btn.onclick=async()=>{if(!confirm('Заменить текущие миры копией '+item.name+'? Сервер должен быть остановлен.'))return;btn.disabled=true;try{const x=await window.nova.restoreServerBackup({folder,backup:item.path});msg('serverBackupMessage','Восстановлено. Предыдущие миры: '+x.safety);}catch(e){msg('serverBackupMessage',e.message);btn.disabled=false;}};row.append(label,btn);list.appendChild(row);});}catch(e){list.textContent=e.message;}}
async function refreshServerStats(){const folder=activeManagedFolder();if(!folder)return;try{const s=await window.nova.getServerStats(folder);$('serverMetricStatus').textContent=s.running?'РАБОТАЕТ':'ОСТАНОВЛЕН';$('serverMetricOnline').textContent=String(s.online);$('serverMetricTps').textContent=s.tps==null?'—':s.tps.toFixed(2);$('serverMetricRam').textContent=fmtSuiteBytes(s.ramBytes);$('serverMetricWorld').textContent=fmtSuiteBytes(s.worldBytes);$('serverMetricUptime').textContent=Math.floor(s.uptimeSeconds/3600)+' ч '+Math.floor((s.uptimeSeconds%3600)/60)+' мин';msg('serverStatsMessage',s.tpsText||'');}catch(e){msg('serverStatsMessage',e.message);}}
async function refreshServerSchedule(){const folder=activeManagedFolder(),list=$('serverScheduleList');if(!folder||!list)return;try{const items=await window.nova.listServerSchedule(folder);list.innerHTML='';if(!items.length){list.textContent='Задач пока нет.';return;}items.forEach(t=>{const row=document.createElement('div');row.className='file-item';const label=document.createElement('span');label.textContent=t.label+' · '+t.command+' · '+t.intervalMinutes+' мин';const del=document.createElement('button');del.className='outline';del.textContent='УДАЛИТЬ';del.onclick=async()=>{try{await window.nova.deleteServerSchedule({folder,id:t.id});refreshServerSchedule();}catch(e){msg('serverScheduleMessage',e.message);}};row.append(label,del);list.appendChild(row);});}catch(e){msg('serverScheduleMessage',e.message);}}
$('serverBackupCreate')?.addEventListener('click',async()=>{const b=$('serverBackupCreate');b.disabled=true;try{const x=await window.nova.createServerBackup(activeManagedFolder());msg('serverBackupMessage','Создана копия '+x.name+'.');await refreshServerBackups();}catch(e){msg('serverBackupMessage',e.message);}finally{b.disabled=false;}});
$('serverBackupRefresh')?.addEventListener('click',refreshServerBackups);$('serverStatsRefresh')?.addEventListener('click',refreshServerStats);$('serverScheduleRefresh')?.addEventListener('click',refreshServerSchedule);
$('serverScheduleAdd')?.addEventListener('click',async()=>{const b=$('serverScheduleAdd');b.disabled=true;try{await window.nova.addServerSchedule({folder:activeManagedFolder(),label:$('serverScheduleLabel').value,command:$('serverScheduleCommand').value,intervalMinutes:Number($('serverScheduleInterval').value)});msg('serverScheduleMessage','Задача добавлена. Работает пока Nova открыт и сервер запущен.');$('serverScheduleLabel').value='';$('serverScheduleCommand').value='';refreshServerSchedule();}catch(e){msg('serverScheduleMessage',e.message);}finally{b.disabled=false;}});
async function suiteModeration(action){try{const x=await window.nova.moderateServerPlayer({folder:activeManagedFolder(),name:$('serverModerationName').value,action,reason:$('serverMuteReason').value,duration:'10m'});msg('serverModerationMessage',x.result||'Готово.');}catch(e){msg('serverModerationMessage',e.message);}}
$('serverWhitelistAdd')?.addEventListener('click',()=>suiteModeration('whitelist-add'));$('serverWhitelistRemove')?.addEventListener('click',()=>suiteModeration('whitelist-remove'));$('serverMute')?.addEventListener('click',()=>suiteModeration('mute'));$('serverUnmute')?.addEventListener('click',()=>suiteModeration('unmute'));
$('serverMapBlueMap')?.addEventListener('click',()=>window.nova.openLink('https://modrinth.com/plugin/bluemap'));$('serverMapDynmap')?.addEventListener('click',()=>window.nova.openLink('https://modrinth.com/plugin/dynmap'));

setInterval(()=>{if(document.getElementById('page-server')?.classList.contains('active'))refreshServerStats();},10000);
function getSavedServers(){try{const data=JSON.parse(localStorage.getItem('nova-saved-servers')||'[]');return Array.isArray(data)?data:[]}catch{return []}}
function persistSavedServers(entries){localStorage.setItem('nova-saved-servers',JSON.stringify(entries));}
// Paper plugin manager: catalog, installed JARs, and editable text configs.
let selectedPaperFolder='';
let selectedPaperFile='';
function paperMessage(text){const el=$('paperPluginMessage');if(el)el.textContent=text;}
function selectedPaperVersion(){return $('paperPluginVersion')?.value||$('serverVersion')?.value||'';}
function selectedPaperServer(){return selectedPaperFolder||$('paperServerSelect')?.value||'';}
async function loadPaperServers(preferredFolder=''){
 const select=$('paperServerSelect');if(!select)return;
 try{
  const servers=await window.nova.listLocalServers(),papers=servers.filter(x=>x.type==='paper');
  select.innerHTML='';
  if(!papers.length){const option=document.createElement('option');option.value='';option.textContent='Нет созданных Paper-серверов';select.appendChild(option);selectedPaperFolder='';$('paperPluginVersion').value='';paperMessage('Сначала создай сервер с движком Paper — тогда здесь появится каталог плагинов.');renderPaperPluginState(false);return;}
  const wanted=preferredFolder||selectedPaperFolder||localStorage.getItem('nova-paper-server')||createdServer?.folder||'';
  papers.forEach(server=>{const option=document.createElement('option');option.value=server.folder;option.textContent=server.name+' · '+server.version;select.appendChild(option);});
  selectedPaperFolder=papers.some(x=>x.folder===wanted)?wanted:papers[0].folder;select.value=selectedPaperFolder;
  const active=papers.find(x=>x.folder===selectedPaperFolder);$('paperPluginVersion').value=active?.version||'';
  localStorage.setItem('nova-paper-server',selectedPaperFolder);renderPaperPluginState(true);await refreshPaperPlugins();
 }catch(error){paperMessage('Не удалось загрузить Paper-серверы: '+error.message);renderPaperPluginState(false);}
}
function renderPaperPluginState(enabled){
 for(const id of ['searchPaperPlugins','refreshPaperPlugins','addPaperPluginJar','refreshPaperPluginFiles']){const el=$(id);if(el)el.disabled=!enabled;}
}
$('paperServerSelect').addEventListener('change',async()=>{
 selectedPaperFolder=$('paperServerSelect').value;localStorage.setItem('nova-paper-server',selectedPaperFolder);
 const server=(await window.nova.listLocalServers()).find(x=>x.folder===selectedPaperFolder);
 $('paperPluginVersion').value=server?.version||'';selectedPaperFile='';
 await refreshPaperPlugins();await refreshPaperPluginFiles();
});
function setPaperPluginTab(tab){
 document.querySelectorAll('[data-plugin-tab]').forEach(button=>button.classList.toggle('active',button.dataset.pluginTab===tab));
 $('paperPluginCatalogPanel').hidden=tab!=='catalog';$('paperPluginInstalledPanel').hidden=tab!=='installed';$('paperPluginFilesPanel').hidden=tab!=='files';
 if(tab==='installed')refreshPaperPlugins();if(tab==='files')refreshPaperPluginFiles();
}
document.querySelectorAll('[data-plugin-tab]').forEach(button=>button.addEventListener('click',()=>setPaperPluginTab(button.dataset.pluginTab)));
async function searchPaperPlugins(){
 const target=$('paperPluginCatalog');target.innerHTML='<div class="hint">Ищем Paper-плагины на Modrinth…</div>';
 const folder=selectedPaperServer();if(!folder){target.innerHTML='<div class="hint">Сначала выбери Paper-сервер.</div>';return;}
 try{
  const hits=await window.nova.searchServerPlugins({version:selectedPaperVersion(),query:$('paperPluginQuery').value.trim()});target.innerHTML='';
  if(!hits.length){target.innerHTML='<div class="hint">Подходящих Paper-плагинов не найдено.</div>';return;}
  hits.forEach(hit=>{
   const row=document.createElement('div');row.className='catalog-item';
   if(hit.icon){const img=document.createElement('img');img.src=hit.icon;img.alt='';row.appendChild(img);}
   const meta=document.createElement('div');meta.className='meta';const title=document.createElement('b');title.textContent=hit.title;const desc=document.createElement('small');desc.textContent=hit.description+' · '+Number(hit.downloads||0).toLocaleString()+' загрузок';meta.append(title,desc);row.appendChild(meta);
   const button=document.createElement('button');button.textContent='УСТАНОВИТЬ';button.onclick=async()=>{button.disabled=true;button.textContent='…';try{const result=await window.nova.installServerPlugin({folder,projectId:hit.id,version:selectedPaperVersion()});button.textContent='УСТАНОВЛЕНО';button.title=result.filename;paperMessage('Плагин '+hit.title+' установлен. Перезапусти Paper-сервер для загрузки.');}catch(error){button.disabled=false;button.textContent='ПОВТОРИТЬ';button.title=error.message;paperMessage('Ошибка установки: '+error.message);}};
   row.appendChild(button);target.appendChild(row);
  });
 }catch(error){target.innerHTML='<div class="hint">Ошибка каталога: '+error.message+'</div>';}
}
$('searchPaperPlugins').onclick=searchPaperPlugins;
$('paperPluginQuery').addEventListener('keydown',event=>{if(event.key==='Enter')searchPaperPlugins();});
async function refreshPaperPlugins(){
 const target=$('paperPluginInstalledList');if(!target)return;target.innerHTML='<div class="hint">Загружаем JAR-файлы…</div>';
 const folder=selectedPaperServer();if(!folder){target.innerHTML='<div class="hint">Выбери Paper-сервер.</div>';return;}
 try{
  const files=await window.nova.listServerPlugins(folder);target.innerHTML='';
  if(!files.length){target.innerHTML='<div class="hint">Папка plugins пока пуста. Установи плагин из каталога или добавь свой JAR.</div>';return;}
  files.forEach(file=>{const row=document.createElement('div');row.className='file-item plugin-jar-row';const info=document.createElement('span');info.textContent='🧩 '+file.name;const size=document.createElement('small');size.textContent=(file.size/1024/1024).toFixed(2)+' МБ';const remove=document.createElement('button');remove.className='outline';remove.textContent='УДАЛИТЬ';remove.onclick=async()=>{if(!confirm('Удалить '+file.name+'?'))return;try{await window.nova.deleteServerPlugin({folder,filename:file.name});await refreshPaperPlugins();paperMessage('Удалён '+file.name+'.');}catch(error){paperMessage('Не удалось удалить: '+error.message);}};row.append(info,size,remove);target.appendChild(row);});
 }catch(error){target.innerHTML='<div class="hint">Не удалось прочитать плагины: '+error.message+'</div>';}
}
$('refreshPaperPlugins').onclick=refreshPaperPlugins;
$('addPaperPluginJar').onclick=async()=>{const folder=selectedPaperServer();if(!folder)return;try{const result=await window.nova.addLocalServerPlugins(folder);if(!result.cancelled){await refreshPaperPlugins();paperMessage('Добавлены файлы: '+result.files.join(', '));}}catch(error){paperMessage('Ошибка добавления JAR: '+error.message);}};
async function refreshPaperPluginFiles(){
 const target=$('paperPluginFilesList');if(!target)return;target.innerHTML='<div class="hint">Ищем конфиги…</div>';
 const folder=selectedPaperServer();if(!folder){target.innerHTML='<div class="hint">Выбери Paper-сервер.</div>';return;}
 try{
  const files=await window.nova.listServerPluginFiles(folder);target.innerHTML='';
  if(!files.length){target.innerHTML='<div class="hint">Конфиги появятся после первого запуска сервера с установленными плагинами.</div>';return;}
  files.forEach(file=>{const button=document.createElement('button');button.className='plugin-config-file';button.textContent=file.path;button.title=(file.size/1024)+' КБ';button.onclick=()=>openPaperPluginFile(file.path);target.appendChild(button);});
 }catch(error){target.innerHTML='<div class="hint">Не удалось прочитать конфиги: '+error.message+'</div>';}
}
$('refreshPaperPluginFiles').onclick=refreshPaperPluginFiles;
async function openPaperPluginFile(relative){
 try{
  const result=await window.nova.readServerPluginFile({folder:selectedPaperServer(),relative});selectedPaperFile=result.path;
  $('paperPluginFileName').textContent=result.path;$('paperPluginFileEditor').value=result.content;$('paperPluginFileEditor').disabled=false;$('savePaperPluginFile').disabled=false;$('paperPluginFileMessage').textContent='Файл открыт. После сохранения перезапусти сервер, если плагин не перечитывает конфиг автоматически.';
  document.querySelectorAll('.plugin-config-file').forEach(button=>button.classList.toggle('active',button.textContent===relative));
 }catch(error){$('paperPluginFileMessage').textContent='Не удалось открыть файл: '+error.message;}
}
$('savePaperPluginFile').onclick=async()=>{
 if(!selectedPaperFile)return;const button=$('savePaperPluginFile');button.disabled=true;
 try{await window.nova.writeServerPluginFile({folder:selectedPaperServer(),relative:selectedPaperFile,content:$('paperPluginFileEditor').value});$('paperPluginFileMessage').textContent='Сохранено: '+selectedPaperFile; }
 catch(error){$('paperPluginFileMessage').textContent='Ошибка сохранения: '+error.message;}
 finally{button.disabled=false;}
};


/* Nova Visuals theme studio: user-customizable launcher skin. */
(()=>{
 const ids=['nvAccent','nvBackground','nvPanel','nvText','nvRadius','nvDensity','nvScale','nvGlow','nvMotion'];
 const defaults={nvAccent:'#8b5cf6',nvBackground:'#090a12',nvPanel:'#111321',nvText:'#f2f1fa',nvRadius:12,nvDensity:'comfortable',nvScale:100,nvGlow:true,nvMotion:true};
 const read=()=>{try{return JSON.parse(localStorage.getItem('nova-visual-theme')||'{}')}catch{return {}}};
 const apply=state=>{
  const s={...defaults,...state};
  const root=document.documentElement;
  root.style.setProperty('--nv-accent',s.nvAccent);
  root.style.setProperty('--nv-background',s.nvBackground);
  root.style.setProperty('--nv-panel',s.nvPanel);
  root.style.setProperty('--nv-text',s.nvText);
  root.style.setProperty('--nv-radius',s.nvRadius+'px');
  root.style.setProperty('--nv-scale',String(Number(s.nvScale)/100));
  root.dataset.nvDensity=s.nvDensity;
  root.dataset.nvGlow=s.nvGlow?'on':'off';
  root.dataset.nvMotion=s.nvMotion?'on':'off';
  ids.forEach(id=>{const el=$(id);if(el)el.type==='checkbox'?el.checked=!!s[id]:el.value=s[id]});
  if($('nvRadiusValue'))$('nvRadiusValue').textContent=s.nvRadius+' px';
  if($('nvScaleValue'))$('nvScaleValue').textContent=s.nvScale+'%';
 };
 const save=()=>{
  const state={};
  ids.forEach(id=>{const el=$(id);if(el)state[id]=el.type==='checkbox'?el.checked:el.value});
  localStorage.setItem('nova-visual-theme',JSON.stringify(state));
  apply(state);
  if($('nvThemeMessage'))$('nvThemeMessage').textContent='Тема сохранена.';
 };
 ids.forEach(id=>{const el=$(id);if(el)el.addEventListener('input',save)});
 if($('nvDensity'))$('nvDensity').addEventListener('change',save);
 if($('nvThemeReset'))$('nvThemeReset').addEventListener('click',()=>{localStorage.removeItem('nova-visual-theme');apply(defaults);if($('nvThemeMessage'))$('nvThemeMessage').textContent='Стандартная тема восстановлена.'});
 apply({...defaults,...read()});
})();

/* Nova Visuals client navigation and local profile manager. */
(()=>{
 const panels=[...document.querySelectorAll('[data-nv-panel]')];
 const tabs=[...document.querySelectorAll('[data-nv-tab]')];
 const names={overview:'Обзор',modules:'Модули',hud:'HUD Studio',markers:'Метки',party:'PARTY',cosmetics:'Косметика',schematics:'Схематики',configs:'Конфигурации',studio:'Visual Studio'};
 function showTab(key){
  panels.forEach(p=>{const active=p.dataset.nvPanel===key;p.hidden=!active;p.classList.toggle('active',active)});
  tabs.forEach(t=>t.classList.toggle('active',t.dataset.nvTab===key));
  if($('nvCurrentSection'))$('nvCurrentSection').textContent=names[key]||'Nova Visuals';
  if(key==='modules')updateModuleStats();
  if(key==='configs')renderNvConfigs();
 }
 tabs.forEach(t=>t.addEventListener('click',()=>showTab(t.dataset.nvTab)));
 document.querySelectorAll('[data-nv-go]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.nvGo)));
 // Reuse the existing real HUD and module controls; no duplicate or fake toggles.
 const oldSettings=$('visualSettingsPanel'),oldOptions=$('visualsOptions'),oldTheme=$('novaVisualTheme');
 if(oldOptions)$('nvModuleList').appendChild(oldOptions);
 if(oldSettings){oldSettings.hidden=false;$('nvHudMount').appendChild(oldSettings);}
 if(oldTheme)$('nvThemeMount').appendChild(oldTheme);
 const legacy=$('nvLegacyWorkspace');if(legacy)legacy.hidden=true;
 const oldInstall=document.querySelector('#page-visuals > .panel:not(.visuals-workspace)');
 if(oldInstall){oldInstall.classList.add('nv-install-panel');}
 // The old mode cards are actual launcher presets, shown as quick shortcuts.
 const quick=$('nvQuickModes');
 if(quick && $('visualModesGrid')){
  const observer=new MutationObserver(()=>{quick.innerHTML='';[...$('visualModesGrid').children].slice(0,4).forEach(card=>{const clone=card.cloneNode(true);clone.classList.add('nv-quick-mode');quick.appendChild(clone)})});
  observer.observe($('visualModesGrid'),{childList:true});
 }
 let moduleFilter='all';
 function updateModuleStats(){
  const inputs=[...document.querySelectorAll('#nvModuleList input[data-visual-key]')];
  const active=inputs.filter(x=>x.checked).length;
  if($('nvEnabledCount'))$('nvEnabledCount').textContent=active;
  if($('nvOverviewEnabled'))$('nvOverviewEnabled').textContent=active;
  if($('nvModuleCounter'))$('nvModuleCounter').textContent=active+' ACTIVE';
 }
 document.addEventListener('change',e=>{if(e.target.matches('#nvModuleList input[data-visual-key]'))updateModuleStats()});
 function filterModules(){
  const q=($('nvModuleSearch')?.value||'').toLowerCase();
  document.querySelectorAll('#nvModuleList .visual-toggle').forEach(row=>{
   const text=row.textContent.toLowerCase();
   let heading=row.previousElementSibling;while(heading&&!heading.classList.contains('visual-group'))heading=heading.previousElementSibling;
   const group=heading?.textContent.toLowerCase()||'';
   const matchQ=!q||text.includes(q)||group.includes(q);
   const matchF=moduleFilter==='all'||(moduleFilter==='visual'&&/визуал|esp|glow|fullbright|свет|эффект/i.test(group+' '+text))||(moduleFilter==='hud'&&/hud|интерфейс|fps|ping|координат|клавиш/i.test(group+' '+text))||(moduleFilter==='utility'&&/утилит|мир|время|инвентарь/i.test(group+' '+text))||(moduleFilter==='pvp'&&/pvp|бой|цель|броня|cps/i.test(group+' '+text));
   row.hidden=!(matchQ&&matchF);
  });
  document.querySelectorAll('#nvModuleList .visual-group').forEach(g=>{let next=g.nextElementSibling,visible=false;while(next&&!next.classList.contains('visual-group')){if(!next.hidden)visible=true;next=next.nextElementSibling}g.hidden=!visible});
 }
 $('nvModuleSearch')?.addEventListener('input',filterModules);
 document.querySelectorAll('[data-nv-filter]').forEach(b=>b.addEventListener('click',()=>{moduleFilter=b.dataset.nvFilter;document.querySelectorAll('[data-nv-filter]').forEach(x=>x.classList.toggle('active',x===b));filterModules()}));
 // Config snapshots call the existing Fabric config bridge when saved or restored.
 const configKey='nova-visual-config-profiles';
 const getProfiles=()=>{try{return JSON.parse(localStorage.getItem(configKey)||'[]')}catch{return []}};
 const setProfiles=v=>localStorage.setItem(configKey,JSON.stringify(v));
 async function captureConfig(){return await window.nova.getVisualsConfig()}
 async function applyConfig(cfg){const result=await window.nova.saveVisualsConfig(cfg);await loadVisuals();updateModuleStats();return result}
 function renderNvConfigs(){
  const list=$('nvConfigList');if(!list)return;list.innerHTML='';
  const profiles=getProfiles();
  if(!profiles.length){list.innerHTML='<div class="nv-empty-config">Пока нет сохранённых профилей.</div>';return}
  profiles.forEach((profile,index)=>{
   const row=document.createElement('div');row.className='nv-config-row';
   const meta=document.createElement('div');const title=document.createElement('b');title.textContent=profile.name;const date=document.createElement('small');date.textContent=new Date(profile.createdAt).toLocaleString();meta.append(title,date);
   const actions=document.createElement('div');actions.className='nv-config-row-actions';
   const load=document.createElement('button');load.className='nv-secondary-button';load.textContent='ЗАГРУЗИТЬ';load.onclick=async()=>{try{await applyConfig(profile.config);$('nvConfigMessage').textContent='Профиль «'+profile.name+'» применён.'}catch(e){$('nvConfigMessage').textContent='Ошибка: '+e.message}};
   const del=document.createElement('button');del.className='nv-secondary-button';del.textContent='УДАЛИТЬ';del.onclick=()=>{const next=getProfiles();next.splice(index,1);setProfiles(next);renderNvConfigs()};
   actions.append(load,del);row.append(meta,actions);list.append(row);
  });
 }
 $('nvSaveConfig')?.addEventListener('click',async()=>{
  const name=$('nvConfigName').value.trim()||'Мой профиль';
  try{const config=await captureConfig(),profiles=getProfiles();profiles.unshift({name,createdAt:Date.now(),config});setProfiles(profiles.slice(0,30));$('nvConfigName').value='';$('nvConfigMessage').textContent='Профиль сохранён.';renderNvConfigs()}
  catch(e){$('nvConfigMessage').textContent='Не удалось сохранить: '+e.message}
 });
 $('nvExportConfig')?.addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(getProfiles(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='nova-visuals-profiles.json';a.click();URL.revokeObjectURL(url);
 });
 $('nvImportConfig')?.addEventListener('click',()=>$('nvImportConfigFile').click());
 $('nvImportConfigFile')?.addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{const parsed=JSON.parse(await file.text());if(!Array.isArray(parsed))throw new Error('Ожидается массив профилей');const valid=parsed.filter(x=>x&&typeof x.name==='string'&&x.config&&typeof x.config==='object');setProfiles([...valid,...getProfiles()].slice(0,30));renderNvConfigs();$('nvConfigMessage').textContent='Импортировано профилей: '+valid.length}
  catch(err){$('nvConfigMessage').textContent='Ошибка импорта: '+err.message}
  e.target.value='';
 });
 $('nvQuickConfig')?.addEventListener('click',()=>showTab('configs'));
 $('nvOpenHudSettings')?.addEventListener('click',()=>{const panel=$('visualSettingsPanel');if(panel){panel.hidden=false;panel.scrollIntoView({behavior:'smooth',block:'start'})}});
 // A mode quick card uses the same apply action as the full mode grid.
 if(quick)quick.addEventListener('click',e=>{const button=e.target.closest('.mode-apply');if(!button)return;const cards=[...quick.children],index=cards.indexOf(button.closest('.visual-mode-card'));const source=$('visualModesGrid')?.children[index];source?.querySelector('.mode-apply')?.click()});
 const moduleObserver=new MutationObserver(()=>{updateModuleStats();filterModules()});
 if($('nvModuleList'))moduleObserver.observe($('nvModuleList'),{childList:true,subtree:true,attributes:true,attributeFilter:['checked']});
 updateModuleStats();showTab('overview');
})();

/* Nova Friends desktop messenger */
(function initNovaFriends(){
 const el=id=>document.getElementById(id);
 if(!el('friendsAuthPanel')||!window.nova?.friendsAuth)return;
 let selectedFriend=null, pollHandle=null, lastInbox=0, cachedFriends=[], cachedGroups=[];
 const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const note=(text,bad=false)=>{el('friendsAuthMessage').textContent=text;el('friendsAuthMessage').style.color=bad?'#ff9b86':''};
 const api=(path,method='GET',body)=>window.nova.friendsApi({path,method,body});
 async function refreshFriends(){
  const data=await api('/v1/friends');
  cachedFriends=data.friends; el('friendsCount').textContent=data.friends.length;
  el('novaFriendsList').innerHTML=data.friends.length?data.friends.map(f=>'<button class="friends-person" data-friend-id="'+esc(f.id)+'" data-friend-nick="'+esc(f.nick)+'"><span class="friends-person-dot"></span><b>'+esc(f.nick)+'</b><small>Nova</small></button>').join(''):'<div class="friends-empty"><span>♧</span><b>Пока нет друзей</b><p>Добавь друга по его нику Nova.</p></div>';
  el('novaFriendsList').querySelectorAll('[data-friend-id]').forEach(b=>b.onclick=()=>openChat(b.dataset.friendId,b.dataset.friendNick));
  const req=await api('/v1/friends/requests');
  el('friendsRequests').innerHTML=req.incoming.length?'<b class="friends-request-heading">Входящие заявки</b>'+req.incoming.map(x=>'<div class="friends-request"><span>'+esc(x.user.nick)+'</span><button data-accept="'+esc(x.id)+'">✓</button><button data-decline="'+esc(x.id)+'">×</button></div>').join(''):'';
  el('friendsRequests').querySelectorAll('[data-accept],[data-decline]').forEach(b=>b.onclick=async()=>{await api('/v1/friends/requests/'+(b.dataset.accept||b.dataset.decline),'POST',{accept:!!b.dataset.accept});await refreshFriends();});
  await refreshGroups();
 }
 async function openChat(id,nick){
  selectedFriend={id,nick,type:'friend'};el('friendsChatEmpty').hidden=true;el('friendsChatView').hidden=false;el('friendsChatTitle').textContent=nick;el('friendsChatSubtitle').textContent='Личные сообщения';
  await refreshMessages();
 }
 async function refreshMessages(){
  if(!selectedFriend)return;
  const data=selectedFriend.type==='group'?await api('/v1/groups/'+selectedFriend.id+'/messages'):await api('/v1/messages/'+selectedFriend.id);
  el('friendsMessages').innerHTML=data.messages.map(m=>'<div class="friends-message '+(selectedFriend.type==='group'?(m.isMine?'outgoing':'incoming'):(m.from===selectedFriend.id?'incoming':'outgoing'))+'"><p>'+esc(m.text)+'</p><small>'+esc(m.fromNick||'')+' · '+new Date(m.createdAt).toLocaleString()+'</small></div>').join('');
  el('friendsMessages').scrollTop=el('friendsMessages').scrollHeight;
 }
 async function refreshInbox(){
  const data=await api('/v1/inbox?since='+lastInbox);
  for(const m of data.messages){lastInbox=Math.max(lastInbox,Date.parse(m.createdAt)||0);if(selectedFriend&&(m.from===selectedFriend.id||m.to===selectedFriend.id))await refreshMessages();}
  // Refresh friend and group membership for both sides, including the sender after acceptance.
  await refreshFriends();
 }
 async function refreshGroups(){
  const data=await api('/v1/groups'),list=el('novaGroupsList');if(!list)return;cachedGroups=data.groups;
  list.innerHTML=data.groups.length?data.groups.map(g=>'<button class="friends-person" data-group-id="'+esc(g.id)+'" data-group-name="'+esc(g.name)+'"><span class="friends-person-dot"></span><b>'+esc(g.name)+'</b><small>'+g.members.length+' участников</small></button>').join(''):'<div class="friends-empty">Групп пока нет.</div>';
  list.querySelectorAll('[data-group-id]').forEach(b=>b.onclick=()=>openGroup(b.dataset.groupId,b.dataset.groupName));
 }
 async function openGroup(id,name){selectedFriend={id,nick:name,type:'group'};el('friendsChatEmpty').hidden=true;el('friendsChatView').hidden=false;el('friendsChatTitle').textContent=name;el('friendsChatSubtitle').textContent='Групповой чат';el('friendsGroupEdit').hidden=!cachedGroups.some(g=>g.id===id&&g.owner===window.__novaFriendsUserId);await refreshMessages();}
 el('friendsGroupEdit')?.addEventListener('click',()=>{if(!selectedFriend||selectedFriend.type!=='group')return;const g=cachedGroups.find(x=>x.id===selectedFriend.id);if(!g||g.owner!==window.__novaFriendsUserId)return;el('friendsGroupEditForm').hidden=false;el('friendsGroupEditName').value=g.name;const members=new Set(g.members.map(m=>m.id));el('friendsGroupEditMembers').innerHTML=cachedFriends.map(f=>'<label class="friends-group-member"><input type="checkbox" value="'+esc(f.id)+'" '+(members.has(f.id)?'checked':'')+'> '+esc(f.nick)+'</label>').join('');});
 el('friendsGroupEditCancel')?.addEventListener('click',()=>{el('friendsGroupEditForm').hidden=true;});
 el('friendsGroupEditSave')?.addEventListener('click',async()=>{try{if(!selectedFriend||selectedFriend.type!=='group')return;const name=el('friendsGroupEditName').value.trim(),memberIds=[...el('friendsGroupEditMembers').querySelectorAll('input:checked')].map(x=>x.value);await api('/v1/groups/'+selectedFriend.id+'/settings','POST',{name,memberIds});el('friendsGroupEditForm').hidden=true;await refreshGroups();await openGroup(selectedFriend.id,name);note('Настройки группы сохранены.');}catch(e){note(e.message,true);}});
 el('friendsCreateGroup')?.addEventListener('click',()=>{el('friendsGroupForm').hidden=false;el('friendsGroupName').value='';el('friendsGroupMembers').innerHTML=cachedFriends.map(f=>'<label class="friends-group-member"><input type="checkbox" value="'+esc(f.id)+'"> '+esc(f.nick)+'</label>').join('')||'<p class="hint">Сначала добавь друзей.</p>';});
 el('friendsGroupCancel')?.addEventListener('click',()=>{el('friendsGroupForm').hidden=true;});
 el('friendsGroupSave')?.addEventListener('click',async()=>{try{const name=el('friendsGroupName').value.trim(),memberIds=[...el('friendsGroupMembers').querySelectorAll('input:checked')].map(x=>x.value);const result=await api('/v1/groups','POST',{name,memberIds});el('friendsGroupForm').hidden=true;await refreshGroups();await openGroup(result.group.id,result.group.name);note('Группа создана.');}catch(e){note(e.message,true);}});
 async function renderAccountChooser(){
  const chooser=el('friendsAccountChooser'),select=el('friendsAccountSelect');
  if(!chooser||!select||!window.nova.friendsAccounts)return;
  const data=await window.nova.friendsAccounts();
  select.innerHTML='';
  (data.accounts||[]).forEach(account=>{const option=document.createElement('option');option.value=account.nick;option.textContent=account.nick;select.appendChild(option);});
  if(data.activeNick)select.value=data.activeNick;
  chooser.hidden=!(data.accounts||[]).length;
 }
 async function showFriendsSignedIn(user){
  window.__novaFriendsUserId=user.id;
  el('friendsAuthStatus').textContent='Вошёл как '+user.nick;
  el('friendsAuthNick').value=user.nick;
  el('friendsAuthFields').hidden=true;
  el('friendsRegister').hidden=true;el('friendsLogin').hidden=true;el('friendsLogout').hidden=false;
  await renderAccountChooser();
  await refreshFriends();startPolling();
 }
 async function auth(register){
  const nick=el('friendsAuthNick').value.trim(),password=el('friendsAuthPassword').value,baseUrl='https://nova-production-cff19682.up.railway.app';
  if(password.length<6||password.length>128){note('Пароль должен содержать от 6 до 128 символов.',true);return;}
  try{
   note(register?'Создаём аккаунт…':'Выполняем вход…');
   await window.nova.friendsSetServer(baseUrl);
   const data=await window.nova.friendsAuth({register,nick,password,baseUrl});
   el('friendsAuthPassword').value='';
   await showFriendsSignedIn(data.user);
   note('Аккаунт подключён и сохранён. Его можно выбрать в списке аккаунтов.');
  }catch(e){note(e.message,true);}
 }
 function startPolling(){if(pollHandle)clearInterval(pollHandle);pollHandle=setInterval(()=>refreshInbox().catch(()=>{}),5000);}
 el('friendsRegister').onclick=()=>auth(true);el('friendsLogin').onclick=()=>auth(false);
 el('friendsSwitchAccount').onclick=async()=>{try{const nick=el('friendsAccountSelect').value;if(!nick)return;await window.nova.friendsSelectAccount(nick);const data=await api('/v1/me');await showFriendsSignedIn(data.user);note('Переключились на аккаунт '+data.user.nick+'.');}catch(e){note('Не удалось переключить аккаунт: '+e.message,true);}};

 el('novaFriendAdd').onclick=async()=>{try{const nick=el('novaFriendNick').value.trim();await api('/v1/friends/request','POST',{nick});el('novaFriendNick').value='';note('Заявка отправлена.');await refreshFriends();}catch(e){note(e.message,true);}};
 el('friendsSend').onclick=async()=>{try{if(!selectedFriend)return;const input=el('friendsMessageInput'),text=input.value.trim();if(!text)return;await api(selectedFriend.type==='group'?'/v1/groups/'+selectedFriend.id+'/messages':'/v1/messages/'+selectedFriend.id,'POST',{text});input.value='';await refreshMessages();}catch(e){note(e.message,true);}};
 el('friendsMessageInput').addEventListener('keydown',e=>{if(e.key==='Enter')el('friendsSend').click();});
 el('friendsLogout').onclick=async()=>{if(pollHandle)clearInterval(pollHandle);await window.nova.friendsLogout();selectedFriend=null;window.__novaFriendsUserId=null;el('friendsGroupEdit').hidden=true;el('friendsGroupEditForm').hidden=true;el('friendsAuthStatus').textContent='Не выполнен вход';el('friendsAuthNick').disabled=false;el('friendsAuthPassword').disabled=false;el('friendsAuthFields').hidden=false;el('friendsRegister').hidden=false;el('friendsLogin').hidden=false;el('friendsLogout').hidden=true;await renderAccountChooser();el('friendsChatView').hidden=true;el('friendsChatEmpty').hidden=false;note('Вы вышли из Nova Friends.');el('novaFriendsList').innerHTML='<div class="friends-empty">Войди в аккаунт, чтобы увидеть друзей.</div>';};
 window.nova.friendsSetServer('https://nova-production-cff19682.up.railway.app').catch(()=>{});
 renderAccountChooser().catch(()=>{});
 window.nova.friendsSession().then(async s=>{
  if(!s.connected)return;
  try{
   note('Восстанавливаем сохранённый аккаунт…');
   await window.nova.friendsSetServer(s.baseUrl);
   const data=await api('/v1/me');
   el('friendsAuthPassword').value='';
   await showFriendsSignedIn(data.user);
   note('Аккаунт восстановлен автоматически.');
  }catch(e){
   note('Не удалось восстановить сессию: '+e.message,true);
  }
 }).catch(e=>note('Не удалось проверить сохранённый аккаунт: '+e.message,true));
})();

(function initLauncherUpdates(){
 const version=document.getElementById('launcherCurrentVersion');
 const sidebar=document.getElementById('launcherSidebarVersion');
 const status=document.getElementById('launcherUpdateStatus');
 const button=document.getElementById('checkLauncherUpdates');
 if(!window.nova?.getVersion)return;
 let releaseUrl=null;
 const showInstalledVersion=async()=>{
  const installed=await window.nova.getVersion();
  if(version)version.textContent='v'+installed;
  if(sidebar)sidebar.textContent='NovaLauncher '+installed+' BETA';
 };
 const check=async()=>{
  if(!window.nova?.checkUpdates||!status)return;
  if(button)button.disabled=true;
  status.textContent='Проверяем GitHub Releases…';
  try{
   const result=await window.nova.checkUpdates();
   if(version)version.textContent='v'+result.currentVersion;
   if(result.updateAvailable){
    releaseUrl=result.releaseUrl;
    status.textContent='Доступна версия v'+result.latestVersion+'. Открой страницу релиза и скачай установщик.';
    if(button)button.textContent='СКАЧАТЬ ОБНОВЛЕНИЕ';
   }else{
    status.textContent=result.message;
    if(button)button.textContent='ПРОВЕРИТЬ ОБНОВЛЕНИЯ';
   }
  }catch(error){status.textContent='Не удалось проверить обновления: '+error.message;}
  finally{if(button)button.disabled=false;}
 };
 showInstalledVersion().catch(()=>{});
 if(button)button.addEventListener('click',()=>{
  if(releaseUrl){window.nova.openLink(releaseUrl);return;}
  check();
 });
 check();
})();


(function initPerformanceSettings(){
 const fps=document.getElementById('fpsBoostToggle');
 const slider=document.getElementById('memorySlider');
 const value=document.getElementById('memoryValue');
 const maxLabel=document.getElementById('memoryMaxLabel');
 const hint=document.getElementById('memoryHint');
 if(!fps||!slider||!value)return;
 const savedMemory=Number(localStorage.getItem('nova-memory-gb')||4);
 const renderMemory=()=>{value.textContent=slider.value+' ГБ';localStorage.setItem('nova-memory-gb',slider.value);};
 fps.checked=localStorage.getItem('nova-fps-boost')==='true';
 fps.addEventListener('change',async()=>{
  localStorage.setItem('nova-fps-boost',String(fps.checked));
  if(!fps.checked){hint.textContent='FPS Boost выключен. OptiFine останется установленным, но оптимизация не будет применяться лаунчером.';return;}
  hint.textContent='Скачиваем OptiFine с официального сайта…';
  try{
   const result=await window.nova.installOptifine({version:document.getElementById('homeVersion')?.value||document.getElementById('versionSelect')?.value,loader:document.getElementById('loaderSelect')?.value||'vanilla'});
   hint.textContent='OptiFine установлен ('+result.file+'). Перезапусти Minecraft, чтобы применить.';
  }catch(error){
   fps.checked=false;localStorage.setItem('nova-fps-boost','false');
   hint.textContent='Не удалось установить OptiFine: '+error.message;
  }
 });
 slider.addEventListener('input',renderMemory);
 const fallbackMax=Math.max(2,Math.floor((navigator.deviceMemory||8)-2));
 const applyMemoryLimit=max=>{
  const safeMax=Math.max(2,Math.min(32,Number(max)||fallbackMax));
  slider.max=String(safeMax);
  maxLabel.textContent=safeMax+' ГБ';
  slider.value=String(Math.max(1,Math.min(safeMax,Number.isFinite(savedMemory)?savedMemory:4)));
  renderMemory();
 };
 if(window.nova?.memoryInfo){
  window.nova.memoryInfo().then(info=>applyMemoryLimit(info.maxGb)).catch(()=>applyMemoryLimit(fallbackMax));
 }else applyMemoryLimit(fallbackMax);
 hint.textContent='Оставляй системе не менее 2 ГБ свободной памяти. Изменение вступит в силу при следующем запуске.';
})();
(function initHiddenMode(){
 const toggle=document.getElementById('hiddenModeToggle');
 const status=document.getElementById('hiddenModeStatus');
 if(!toggle||!window.nova?.getHiddenMode||!window.nova?.setHiddenMode)return;
 window.nova.getHiddenMode().then(result=>{toggle.checked=Boolean(result.enabled);status.textContent=result.supported?'Автозагрузка включена. Окно скрыто; правый Shift показывает или снова прячет лаунчер.':'Скрытый режим доступен только в Windows.';toggle.disabled=!result.supported;}).catch(error=>{status.textContent='Не удалось загрузить настройку: '+error.message;});
 toggle.addEventListener('change',async()=>{toggle.disabled=true;try{const result=await window.nova.setHiddenMode(toggle.checked);toggle.checked=result.enabled;status.textContent=result.enabled?'Включено: лаунчер добавлен в автозагрузку и скрыт. Правый Shift показывает или прячет его.':'Выключено: автозагрузка скрытого режима отключена.';}catch(error){toggle.checked=!toggle.checked;status.textContent='Ошибка: '+error.message;}finally{toggle.disabled=false;}});
})();


/* Nova local Minecraft skin editor (64x64 PNG). */
(()=>{
 const canvas=document.getElementById('nvSkinCanvas'),model=document.getElementById('nvSkinModel'),stage=document.getElementById('nvSkinModelStage'),camera=document.getElementById('nvSkinCamera');
 if(!canvas||!model||!stage)return;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const color=document.getElementById('nvSkinColor'),message=document.getElementById('nvSkinMessage');
 const partSelect=document.getElementById('nvSkinPart'),zoomInput=document.getElementById('nvSkinZoom'),zoomValue=document.getElementById('nvSkinZoomValue');
 let tool='pen',drawing=false,layer='base',part='all',yaw=-24,pitch=-8,rotating=false,lastX=0,lastY=0,zoom=1,lastPixel=null;
 const storageKey='nova-local-skin-v1',collectionKey='nova-saved-skins-v1',paletteKey='nova-skin-custom-colors-v1';
 const undoButton=document.getElementById('nvSkinUndo'),redoButton=document.getElementById('nvSkinRedo'),undoStack=[],redoStack=[];
 function updateHistoryButtons(){undoButton.disabled=!undoStack.length;redoButton.disabled=!redoStack.length;}
 function checkpoint(){undoStack.push(ctx.getImageData(0,0,64,64));if(undoStack.length>80)undoStack.shift();redoStack.length=0;updateHistoryButtons();}
 function restoreHistory(from,to){if(!from.length)return;to.push(ctx.getImageData(0,0,64,64));ctx.putImageData(from.pop(),0,0);render();syncModel();updateHistoryButtons();say(from===undoStack?'Изменение отменено.':'Изменение восстановлено.');}
 undoButton.onclick=()=>restoreHistory(undoStack,redoStack);redoButton.onclick=()=>restoreHistory(redoStack,undoStack);
 document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||!['z','y'].includes(e.key.toLowerCase())||['INPUT','TEXTAREA'].includes(document.activeElement?.tagName))return;e.preventDefault();const undo=e.key.toLowerCase()==='z';restoreHistory(undo?undoStack:redoStack,undo?redoStack:undoStack);});
 const presetColors=['#000000','#ffffff','#7f7f7f','#c3c3c3','#880015','#b97a57','#ed1c24','#ff7f27','#ffca18','#fff200','#a8e61d','#22b14c','#00a2e8','#3f48cc','#a349a4','#ffc0cb','#f4a460','#f8d568','#c8e6c9','#87ceeb','#9370db','#663399','#2f4f4f','#708090','#8b4513','#d2691e','#ff69b4','#40e0d0'];
 const presetWrap=document.getElementById('nvSkinPalettePresets'),customWrap=document.getElementById('nvSkinPaletteCustom');
 function customColors(){try{const a=JSON.parse(localStorage.getItem(paletteKey)||'[]');return Array.isArray(a)?a.slice(0,10):[];}catch{return [];}}
 function updatePaletteSelection(){document.querySelectorAll('.nv-skin-color-chip').forEach(b=>b.classList.toggle('selected',b.dataset.color?.toLowerCase()===color.value.toLowerCase()));}
 function saveCustomColor(i){const a=customColors();a[i]=color.value;localStorage.setItem(paletteKey,JSON.stringify(a));renderPalette();say('Цвет '+color.value+' сохранён в палитру.');}
 function renderPalette(){presetWrap.innerHTML='';presetColors.forEach(hex=>{const b=document.createElement('button');b.type='button';b.className='nv-skin-color-chip';b.dataset.color=hex;b.style.backgroundColor=hex;b.title=hex;b.onclick=()=>{color.value=hex;updatePaletteSelection();};presetWrap.appendChild(b);});customWrap.innerHTML='';const a=customColors();for(let i=0;i<10;i++){const hex=a[i],b=document.createElement('button');b.type='button';b.className='nv-skin-color-chip nv-skin-custom-chip'+(hex?'':' empty');if(hex){b.dataset.color=hex;b.style.backgroundColor=hex;b.title=hex;b.onclick=()=>{color.value=hex;updatePaletteSelection();};}else b.onclick=()=>saveCustomColor(i);b.oncontextmenu=e=>{e.preventDefault();saveCustomColor(i);};customWrap.appendChild(b);}updatePaletteSelection();}
 document.getElementById('nvSkinSaveColor').onclick=()=>{const a=customColors(),i=Array.from({length:10},(_,n)=>n).find(n=>!a[n]);saveCustomColor(i===undefined?9:i);};color.addEventListener('input',updatePaletteSelection);renderPalette();
 function say(t){if(message)message.textContent=t}
 function render(){/* The editable 64×64 texture stays transparent; the 3D model is the live preview. */}
 function data(){return canvas.toDataURL('image/png')}
 const regions={head:{base:[[0,0,32,16]],overlay:[[32,0,32,16]]},body:{base:[[16,16,24,16]],overlay:[[16,32,24,16]]},rightArm:{base:[[40,16,16,16]],overlay:[[40,32,16,16]]},leftArm:{base:[[32,48,16,16]],overlay:[[48,48,16,16]]},rightLeg:{base:[[0,16,16,16]],overlay:[[0,32,16,16]]},leftLeg:{base:[[16,48,16,16]],overlay:[[0,48,16,16]]}};
 function allowed(x,y){return part==='all'||(regions[part]?.[layer]||[]).some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)}
 const parts={
  head:{size:[8,8,8],pos:[4,0,0],base:[0,0],overlay:[32,0]},
  body:{size:[8,12,4],pos:[4,8,0],base:[16,16],overlay:[16,32]},
  rightArm:{size:[4,12,4],pos:[0,8,0],base:[40,16],overlay:[40,32]},
  leftArm:{size:[4,12,4],pos:[12,8,0],base:[32,48],overlay:[48,48]},
  rightLeg:{size:[4,12,4],pos:[4,20,0],base:[0,16],overlay:[0,32]},
  leftLeg:{size:[4,12,4],pos:[8,20,0],base:[16,48],overlay:[0,48]}
 };
 const faceDefs=['front','back','right','left','top','bottom'],modelFaces={};
 function buildModel(){
 model.innerHTML='';
  Object.keys(modelFaces).forEach(key=>delete modelFaces[key]);
 Object.entries(parts).forEach(([name,p])=>{
  const group=document.createElement('div');group.className='nv-skin-part';group.dataset.part=name;
  group.style.cssText='position:absolute;left:'+p.pos[0]*8+'px;top:'+p.pos[1]*8+'px;width:'+p.size[0]*8+'px;height:'+p.size[1]*8+'px;transform-style:preserve-3d;backface-visibility:hidden;';
  faceDefs.forEach(faceName=>{
   const el=document.createElement('canvas');el.className='nv-skin-face '+faceName;el.dataset.face=faceName;el.dataset.part=name;
   const fw=(faceName==='front'||faceName==='back')?p.size[0]:p.size[2],fh=(faceName==='top'||faceName==='bottom')?p.size[2]:p.size[1];
   el.width=fw;el.height=fh;
   const depth=p.size[2]*8,width=p.size[0]*8,height=p.size[1]*8;
   const transforms={front:'translateZ('+(depth/2)+'px)',back:'rotateY(180deg) translateZ('+(depth/2)+'px)',right:'rotateY(90deg) translateZ('+(width/2)+'px)',left:'rotateY(-90deg) translateZ('+(width/2)+'px)',top:'rotateX(90deg) translateZ('+(height/2)+'px)',bottom:'rotateX(-90deg) translateZ('+(height/2)+'px)'};
   const faceLeft=(faceName==='right'||faceName==='left')?(p.size[0]-p.size[2])*4:0,faceTop=(faceName==='top'||faceName==='bottom')?(p.size[1]-p.size[2])*4:0;
   el.style.cssText='position:absolute;display:block;box-sizing:border-box;width:'+fw*8+'px;height:'+fh*8+'px;left:'+faceLeft+'px;top:'+faceTop+'px;image-rendering:pixelated;backface-visibility:hidden;transform-origin:center center;transform:'+transforms[faceName]+' translateZ(0.35px);';
   group.appendChild(el);(modelFaces[name]||(modelFaces[name]={}))[faceName]=el;
  });
  model.appendChild(group);
 });
 }
 buildModel();
 function uvFor(p,face,layerName=layer){
  const [u,v]=p[layerName],[w,h,d]=p.size;
  return {right:[u,v+d,d,h],front:[u+d,v+d,w,h],left:[u+d+w,v+d,d,h],back:[u+2*d+w,v+d,w,h],top:[u+d,v,d,d],bottom:[u+d+w,v,d,d]}[face];
 }

 function applyBasePreset(kind){
  ctx.clearRect(0,0,64,64);
  if(kind==='empty'){
   parts.rightArm.size[0]=4;parts.leftArm.size[0]=4;parts.rightArm.pos[0]=0;parts.leftArm.pos[0]=12;buildModel();syncModel();
   say('Пустой скин выбран. Это чистый холст 64×64 — рисуй с нуля.');return;
  }
  const alex=kind==='alex';
  parts.rightArm.size[0]=alex?3:4;parts.leftArm.size[0]=alex?3:4;
  parts.rightArm.pos[0]=alex?1:0;parts.leftArm.pos[0]=12;
  buildModel();
  const url=alex
   ? 'assets/skins/alex.png'
   : 'assets/skins/steve.png';
  const image=new Image();
  image.onload=()=>{
   if(image.naturalWidth!==64||image.naturalHeight!==64){say('Официальный шаблон скина имеет неожиданный размер.');return;}
   ctx.clearRect(0,0,64,64);
   ctx.drawImage(image,0,0,64,64);
   syncModel();
   say(alex?'Оригинальный скин Алекс загружен из шаблонов Mojang (тонкие руки).':'Оригинальный скин Стив загружен из шаблонов Mojang.');
  };
  image.onerror=()=>{
   say('Не удалось загрузить официальный шаблон Mojang. Проверь подключение к интернету и попробуй ещё раз.');
  };
  image.src=url;
 }
 document.getElementById('nvSkinChooseBase').addEventListener('click',()=>{
  const panel=document.getElementById('nvSkinBaseOptions');
  panel.hidden=!panel.hidden;
 });
 document.querySelectorAll('[data-skin-base]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.skinBase;checkpoint();
  layer='base';
  document.querySelectorAll('[data-skin-layer]').forEach(x=>x.classList.toggle('active',x.dataset.skinLayer==='base'));
  document.getElementById('nvSkinBaseOptions').hidden=true;
  applyBasePreset(kind);
 }));
 function syncModel(){
  Object.entries(parts).forEach(([name,p])=>{
   const group=model.querySelector('[data-part="'+name+'"]');
   group.hidden=part!=='all'&&part!==name;
   group.classList.toggle('selected',part===name);
   faceDefs.forEach(face=>{
    const el=modelFaces[name][face],[u,v,w,h]=uvFor(p,face),fctx=el.getContext('2d');
    fctx.clearRect(0,0,el.width,el.height);fctx.imageSmoothingEnabled=false;
    const baseUV=uvFor(p,face,'base'),overlayUV=uvFor(p,face,'overlay');
    fctx.drawImage(canvas,baseUV[0],baseUV[1],baseUV[2],baseUV[3],0,0,el.width,el.height);
    fctx.drawImage(canvas,overlayUV[0],overlayUV[1],overlayUV[2],overlayUV[3],0,0,el.width,el.height);
    fctx.globalCompositeOperation='destination-over';
    const previewColors={head:'#b98b70',body:'#526b5a',rightArm:'#b98b70',leftArm:'#b98b70',rightLeg:'#35465b',leftLeg:'#35465b'};
    fctx.fillStyle=previewColors[name]||'#65736a';fctx.fillRect(0,0,el.width,el.height);
    fctx.globalCompositeOperation='source-over';
   });
  });
  model.style.transform='translateZ(0) rotateX('+pitch+'deg) rotateY('+yaw+'deg)';
 }
 function setZoom(value){
  zoom=Math.max(.5,Math.min(2.5,Number(value)||1));
  if(zoomInput)zoomInput.value=String(Math.round(zoom*100));
  if(zoomValue)zoomValue.textContent=Math.round(zoom*100)+'%';
  camera.style.transform='scale('+zoom+')';
 }
 if(zoomInput)zoomInput.addEventListener('input',e=>setZoom(Number(e.target.value)/100));
 stage.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*(e.deltaY<0?1.12:1/1.12));},{passive:false});
 function paintPixel(x,y){
  if(!allowed(x,y))return;
  if(tool==='eraser')ctx.clearRect(x,y,1,1);
  else {ctx.fillStyle=color.value;ctx.fillRect(x,y,1,1);}
 }
 function fillAt(x,y){
  if(!allowed(x,y))return;
  const image=ctx.getImageData(0,0,64,64),d=image.data,start=(y*64+x)*4,target=[d[start],d[start+1],d[start+2],d[start+3]],hex=color.value.slice(1),replacement=[parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16),255];
  if(target.every((v,i)=>v===replacement[i]))return;
  const stack=[[x,y]],seen=new Uint8Array(4096);
  while(stack.length){const [px,py]=stack.pop(),pi=py*64+px;if(seen[pi]||!allowed(px,py))continue;seen[pi]=1;const k=pi*4;if(d[k]!==target[0]||d[k+1]!==target[1]||d[k+2]!==target[2]||d[k+3]!==target[3])continue;d[k]=replacement[0];d[k+1]=replacement[1];d[k+2]=replacement[2];d[k+3]=255;if(px>0)stack.push([px-1,py]);if(px<63)stack.push([px+1,py]);if(py>0)stack.push([px,py-1]);if(py<63)stack.push([px,py+1]);}
  ctx.putImageData(image,0,0);
 }
 function facePixel(e,face){
  const name=face.dataset.part,p=parts[name],[u,v,w,h]=uvFor(p,face.dataset.face),r=face.getBoundingClientRect();
  const x=u+Math.max(0,Math.min(w-1,Math.floor((e.clientX-r.left)*w/r.width))),y=v+Math.max(0,Math.min(h-1,Math.floor((e.clientY-r.top)*h/r.height)));
  return {x,y};
 }
 function paintFaceEvent(e,face){
  const q=facePixel(e,face);
  if(tool==='fill'){fillAt(q.x,q.y);render();syncModel();return;}
  paintPixel(q.x,q.y);lastPixel=q;render();syncModel();
 }
 let pointerMode=null,activePointer=null,lastPaintKey='';
 stage.addEventListener('contextmenu',e=>e.preventDefault());
 stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||activePointer!==null)return;
  const face=e.target.closest('.nv-skin-face');
  activePointer=e.pointerId;
  pointerMode=face?'paint':'rotate';
  lastX=e.clientX;lastY=e.clientY;lastPaintKey='';
  stage.setPointerCapture(e.pointerId);
  if(pointerMode==='paint'){
   checkpoint();
   if(tool==='fill'){paintFaceEvent(e,face);pointerMode='idle';}
   else {drawing=true;paintFaceEvent(e,face);lastPaintKey=face.dataset.part+':'+face.dataset.face;}
  }
  e.preventDefault();
 });
 stage.addEventListener('pointermove',e=>{
  if(activePointer!==e.pointerId)return;
  if(pointerMode==='rotate'){
   yaw+=(e.clientX-lastX)*.65;
   pitch=Math.max(-85,Math.min(85,pitch+(e.clientY-lastY)*.65));
   syncModel();
  } else if(pointerMode==='paint'&&drawing){
   const face=document.elementFromPoint(e.clientX,e.clientY)?.closest('.nv-skin-face');
   if(face){
    const key=face.dataset.part+':'+face.dataset.face;
    const point=facePixel(e,face),pixelKey=key+':'+point.x+':'+point.y;
    if(pixelKey!==lastPaintKey){paintPixel(point.x,point.y);render();syncModel();lastPaintKey=pixelKey;}
   }
  }
  lastX=e.clientX;lastY=e.clientY;
 });
 const finishPointer=e=>{
  if(activePointer!==e.pointerId)return;
  activePointer=null;pointerMode=null;drawing=false;lastPaintKey='';
 };
 stage.addEventListener('pointerup',finishPointer);
 stage.addEventListener('pointercancel',finishPointer);
 stage.addEventListener('lostpointercapture',finishPointer);
 document.querySelectorAll('[data-skin-tool]').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.skinTool;document.querySelectorAll('[data-skin-tool]').forEach(x=>x.classList.toggle('active',x===b));say(tool==='pen'?'Кисть: зажми и веди по модели.':tool==='eraser'?'Ластик: зажми и веди по модели.':'Заливка: нажми на грань модели.');}));
 partSelect.addEventListener('change',e=>{part=e.target.value;syncModel();say(part==='all'?'Показан весь скин.':'Выбрана часть: '+e.target.options[e.target.selectedIndex].text+'. Остальные части скрыты.');});
 document.querySelectorAll('[data-skin-layer]').forEach(b=>b.addEventListener('click',()=>{layer=b.dataset.skinLayer;document.querySelectorAll('[data-skin-layer]').forEach(x=>x.classList.toggle('active',x===b));syncModel();say(layer==='base'?'Редактируется основной слой.':'Редактируется внешний слой (оверлей).');}));
 document.getElementById('nvSkinClear').addEventListener('click',()=>{checkpoint();ctx.clearRect(0,0,64,64);render();syncModel();say('Холст очищен. Можно сразу рисовать заново.');});
 function loadImage(file){if(!file||file.type!=='image/png'){say('Выбери PNG-файл.');return;}if(file.size>5*1024*1024){say('Файл больше 5 МБ.');return;}const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{if(img.width!==64||img.height!==64){URL.revokeObjectURL(url);say('Нужен PNG размером ровно 64×64 пикселя.');return;}checkpoint();ctx.clearRect(0,0,64,64);ctx.drawImage(img,0,0);render();syncModel();URL.revokeObjectURL(url);say('Скин загружен. Не забудь сохранить его.');};img.onerror=()=>{URL.revokeObjectURL(url);say('Не удалось открыть PNG.');};img.src=url;}
 document.getElementById('nvSkinUpload').addEventListener('change',e=>{loadImage(e.target.files[0]);e.target.value='';});
 const skinThemes=[
 ['Неон-рейсер','#101a36','#23e6ff','#f52b83','#e7b08c','Неон'],['Космонавт','#182b48','#e8f4ff','#48b8ff','#d9a77d','Космос'],['Кибер-ниндзя','#17131f','#8b5cf6','#20e3b2','#c78e70','Киберпанк'],['Лесной рейнджер','#253b2a','#9acb57','#d7b76d','#b98262','Природа'],['Ледяной маг','#172e45','#b9f4ff','#5b9cff','#e8c2ad','Лёд'],['Пустынный странник','#49301f','#e7a84b','#b84e31','#c88f69','Пустыня'],['Рыцарь','#29313b','#b9c5d1','#d5a83f','#d3a27e','Фэнтези'],['Панк-звезда','#29152d','#ff4da6','#f5d547','#e7b08c','Панк'],['Пилот меха','#20252e','#ff784f','#4bd3c8','#d9a17f','Меха'],['Милашка','#49314b','#ffb8d5','#a7e8d1','#f0c3a7','Пастель']
  ];
  const creatorSkins=[
   ['Dream','Dream','🇺🇸'],['Technoblade','Technoblade','🇺🇸'],['TommyInnit','TommyInnit','🇬🇧'],['Grian','Grian','🇬🇧'],['MumboJumbo','Mumbo Jumbo','🇬🇧'],['DanTDM','DanTDM','🇬🇧'],['Stampylonghead','Stampy','🇬🇧'],['LDShadowLady','LDShadowLady','🇬🇧'],['SmallishBeans','SmallishBeans','🇬🇧'],['CaptainSparklez','CaptainSparklez','🇺🇸'],
   ['Aphmau','Aphmau','🇺🇸'],['GeorgeNotFound','GeorgeNotFound','🇬🇧'],['Sapnap','Sapnap','🇺🇸'],['BadBoyHalo','BadBoyHalo','🇺🇸'],['Skeppy','Skeppy','🇺🇸'],['Tubbo','Tubbo','🇬🇧'],['Philza','Philza','🇬🇧'],['Ranboo','Ranboo','🇺🇸'],['WilburSoot','Wilbur Soot','🇬🇧'],['Quackity','Quackity','🇲🇽'],
   ['Fundy','Fundy','🇳🇱'],['Shubble','Shubble','🇺🇸'],['Nihachu','Nihachu','🇩🇪'],['Hannahxxrose','Hannahxxrose','🇺🇸'],['Purpled','Purpled','🇺🇸'],['Fruitberries','Fruitberries','🇨🇦'],['Illumina','Illumina','🇨🇦'],['ClownPierce','ClownPierce','🇳🇱'],['Rekrap2','Rekrap2','🇺🇸'],['camman18','camman18','🇺🇸'],
   ['Unspeakable','Unspeakable','🇺🇸'],['SSundee','SSundee','🇺🇸'],['PrestonPlayz','PrestonPlayz','🇺🇸'],['PopularMMOs','PopularMMOs','🇺🇸'],['JeromeASF','JeromeASF','🇺🇸'],['ItsFunneh','ItsFunneh','🇨🇦'],['LaurenZSide','LaurenZSide','🇺🇸'],['aCookieGod','aCookieGod','🇺🇸'],['Bedless','Bedless','🇺🇸'],['Branzy','Branzy','🇺🇸'],
   ['GoodTimesWithScar','GoodTimesWithScar','🇺🇸'],['EthosLab','EthosLab','🇨🇦'],['Xisumavoid','Xisumavoid','🇬🇧'],['BdoubleO100','BdoubleO100','🇺🇸'],['impulseSV','impulseSV','🇺🇸'],['TangoTek','TangoTek','🇺🇸'],['Docm77','Docm77','🇩🇪'],['Rendog','Rendog','🇿🇦'],['FalseSymmetry','FalseSymmetry','🇬🇧'],['GeminiTay','GeminiTay','🇨🇦'],
   ['Paluten','Paluten','🇩🇪'],['GermanLetsPlay','GermanLetsPlay','🇩🇪'],['Gronkh','Gronkh','🇩🇪'],['Zombey','Zombey','🇩🇪'],['Arazhul','Arazhul','🇩🇪'],['SparkofPhoenix','SparkofPhoenix','🇩🇪'],['BastiGHG','BastiGHG','🇩🇪'],
   ['MrLololoshka','Лололошка','🇷🇺'],['FixEye','Фиксай','🇷🇺'],['Compot','Компот','🇷🇺'],['Pozzi','Поззи','🇷🇺'],['EdisonPts','Эдисон','🇷🇺'],['Frost','Frost','🇷🇺'],['Windy31','Windy31','🇷🇺'],['VitecPlay','VitecPlay','🇷🇺'],['ShadowPriestok','ShadowPriestok','🇷🇺'],
   ['BobicraftMC','Bobicraft','🇲🇽'],['VEGETTA777','Vegetta777','🇪🇸'],['Willyrex','Willyrex','🇪🇸'],['Mikecrack','Mikecrack','🇪🇸'],['ElTrollino','ElTrollino','🇪🇸'],['Invictor','Invictor','🇪🇸'],['RaptorGamer','RaptorGamer','🇪🇨'],['Spreen','Spreen','🇦🇷'],['ElRichMC','ElRichMC','🇪🇸'],['TroleroGames','Trolero','🇪🇸'],
   ['Rezendeevil','Rezendeevil','🇧🇷'],['Jazzghost','Jazzghost','🇧🇷'],['AuthenticGames','AuthenticGames','🇧🇷'],['TazerCraft','TazerCraft','🇧🇷'],['LipaoGamer','Lipão Gamer','🇧🇷'],['JuliaMineGirl','Julia MineGirl','🇧🇷'],['GamesEduUu','GamesEduUu','🇧🇷'],['Geleia0','Geleia','🇧🇷'],['Viniccius13','Viniccius13','🇧🇷'],
   ['TechnoGamerzOfficial','Techno Gamerz','🇮🇳'],['AnshuBisht','Anshu Bisht','🇮🇳'],['Mythpat','Mythpat','🇮🇳'],['YesSmartyPie','YesSmartyPie','🇮🇳'],['GamerFleet','GamerFleet','🇮🇳'],
   ['HikakinGames','HikakinGames','🇯🇵'],['KUN','KUN','🇯🇵'],['SeikinGames','SeikinGames','🇯🇵'],['Lachlan','Lachlan','🇦🇺'],['Eystreem','Eystreem','🇦🇺'],['FrostDiamond','Frost Diamond','🇮🇩'],['AzuyaSurya','Azuya Surya','🇮🇩'],['Parotter','Parotter','🇯🇵'],['Anand','Anand','🇮🇳'],['Cadres','Cadres','🇧🇷']
  ].map((entry,index)=>({id:101+index,name:entry[1],username:entry[0],country:entry[2],creator:true,theme:['#243047','#587da8','#b4cbe5','#e0b18d',entry[1]],variant:index%10}));
  const skinCatalog=[
   ...skinThemes.flatMap((theme,t)=>Array.from({length:10},(_,v)=>({id:t*10+v+1,name:theme[5]+' '+String(v+1).padStart(2,'0'),theme,variant:v}))),
   ...creatorSkins
  ];
  function makeCatalogSkin(item){
   const [dark,main,accent,skin]=item.theme,v=item.variant;
   const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');
   const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
   const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),a=[(n>>16)+k,((n>>8)&255)+k,(n&255)+k].map(x=>Math.max(0,Math.min(255,x)));return '#'+a.map(x=>x.toString(16).padStart(2,'0')).join('')};
   const light=shade(main,18+v*2),deep=shade(dark,-8),hair=[dark,shade(dark,12),accent][v%3];
   px(0,0,32,16,skin);px(0,0,32,7,hair);px(8,7,8,1,hair);px(0,8,8,8,shade(skin,-12));px(16,8,8,8,shade(skin,-18));px(24,8,8,8,shade(skin,-8));
   px(8,10,2,1,'#20202a');px(14,10,2,1,'#20202a');px(10,13,4,1,shade(skin,-35));
   if(v%3===0){px(8,8,8,1,accent);px(8,14,8,1,accent)}else if(v%3===1){px(9,8,6,2,hair);px(11,14,2,1,accent)}else px(8,8,8,1,shade(hair,24));
   px(16,16,24,16,main);px(16,16,24,2,accent);px(16,30,24,2,deep);px(20,18,8,12,light);px(23,18,2,12,accent);
   px(40,16,16,16,main);px(40,16,16,3,accent);px(44,19,4,10,light);px(32,48,16,16,main);px(32,48,16,3,accent);px(36,51,4,10,light);
   px(0,16,16,16,shade(main,-14));px(0,16,16,3,accent);px(4,19,8,10,main);px(16,48,16,16,shade(main,-14));px(16,48,16,3,accent);px(20,51,8,10,main);
   px(0,32,16,16,deep);px(16,32,16,16,deep);px(40,32,16,16,deep);px(48,48,16,16,deep);
   for(let k=0;k<4;k++)px(17+((v*3+k*5)%21),20+(k%3)*3,1,1,k%2?accent:light);
   px(19,27,2,2,accent);px(27,27,2,2,accent);px(4+(v%3),24,2,3,accent);px(22,34,4,2,accent);
   const t=Math.floor((item.id-1)/10);
   if(t===1){for(let k=0;k<5;k++)px(18+k*5,2+(k%2)*3,1,1,'#ffffff')}
   if(t===2){px(21,22,6,6,'#15151b');px(22,23,4,4,accent);px(23,24,2,2,'#ffffff')}
   if(t===6){px(18,18,20,2,'#cbd5e1');px(22,23,4,4,'#cbd5e1');px(17,29,22,1,'#f5d547')}
   if(t===7){px(20,21,2,2,'#ffffff');px(28,24,2,2,'#ffffff');px(17,29,3,1,'#ffffff')}
   if(t===8){px(20,20,4,4,accent);px(28,20,4,4,accent);px(23,27,2,2,'#ffffff')}
   px(32,0,32,4,hair);px(40,4,8,2,accent);px(16,32,24,2,accent);px(40,32,16,2,accent);
   return c;
  }
  const gallery=document.getElementById('nvSkinCatalog'),search=document.getElementById('nvSkinCatalogSearch');
  function renderSkinCatalog(filter=''){
   if(!gallery)return;gallery.innerHTML='';const q=filter.trim().toLowerCase();
   skinCatalog.filter(item=>(item.name+' '+(item.theme?.[5]||'')+' '+(item.username||'')+' '+(item.country||'')).toLowerCase().includes(q)).forEach(item=>{
    const button=document.createElement('button');button.type='button';button.className='nv-skin-catalog-item';button.title='Применить '+item.name;
    const preview=document.createElement('canvas');preview.width=64;preview.height=64;
    if(item.creator){const pg=preview.getContext('2d');pg.fillStyle='#182334';pg.fillRect(0,0,64,64);pg.fillStyle='#e7eef8';pg.font='bold 22px sans-serif';pg.textAlign='center';pg.fillText(item.country,32,39);}
    else preview.getContext('2d').drawImage(makeCatalogSkin(item),0,0);
    const label=document.createElement('span');label.textContent=(item.creator?item.country+' ':'')+item.name;button.append(preview,label);
    button.onclick=async()=>{
     if(item.creator){
      button.disabled=true;say('Загружаю оригинальный скин аккаунта '+item.username+' из Minecraft…');
      try{
       if(!window.nova?.getCreatorSkin)throw new Error('Загрузка оригинальных скинов недоступна в этой версии лаунчера.');
       const result=await window.nova.getCreatorSkin(item.username),img=new Image();
       await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('Не удалось открыть PNG текстуру.'));img.src=result.image;});
       checkpoint();ctx.clearRect(0,0,64,64);ctx.drawImage(img,0,0,64,64);
       const slim=result.model==='slim';parts.rightArm.size[0]=slim?3:4;parts.leftArm.size[0]=slim?3:4;parts.rightArm.pos[0]=slim?1:0;parts.leftArm.pos[0]=slim?13:12;
       buildModel();render();syncModel();localStorage.setItem(storageKey,data());
       say('Оригинальный скин '+result.username+' загружен из профиля Minecraft. Нажми «СОХРАНИТЬ И ПРИМЕНИТЬ В ИГРЕ», чтобы сохранить его под своим названием.');
      }catch(error){say('Не удалось загрузить скин '+item.name+': '+(error.message||error));}
      finally{button.disabled=false;}
      return;
     }
     checkpoint();ctx.clearRect(0,0,64,64);ctx.drawImage(makeCatalogSkin(item),0,0);parts.rightArm.size[0]=4;parts.leftArm.size[0]=4;parts.rightArm.pos[0]=0;parts.leftArm.pos[0]=12;buildModel();render();syncModel();localStorage.setItem(storageKey,data());say('Готовый скин «'+item.name+'» применён. Нажми «СОХРАНИТЬ И ПРИМЕНИТЬ В ИГРЕ».');
    };
    gallery.appendChild(button);
   });
  }
  if(search)search.addEventListener('input',()=>renderSkinCatalog(search.value));renderSkinCatalog();
  const savedSelect=document.getElementById('nvSkinSavedSelect');
 function getCollection(){try{const v=JSON.parse(localStorage.getItem(collectionKey)||'[]');return Array.isArray(v)?v:[];}catch{return [];}}
 const deleteSavedButton=document.getElementById('nvSkinDelete');
 function refreshCollection(selected){
  if(!savedSelect)return;
  const items=getCollection();
  savedSelect.innerHTML='<option value="">Мои скины…</option>';
  items.forEach(item=>{const o=document.createElement('option');o.value=item.id;o.textContent=item.name;savedSelect.appendChild(o);});
  if(selected)savedSelect.value=selected;
  if(deleteSavedButton)deleteSavedButton.disabled=!savedSelect.value;
 }
 function saveNamedSkin(defaultName='Мой скин'){
  const name=prompt('Придумай название для скина:',defaultName);if(!name||!name.trim())return null;
  const cleanName=name.trim().slice(0,40),image=data(),items=getCollection(),id='skin-'+Date.now();
  items.push({id,name:cleanName,image});localStorage.setItem(collectionKey,JSON.stringify(items));localStorage.setItem(storageKey,image);refreshCollection(id);
  return cleanName;
 }
 document.getElementById('nvSkinSaveCopy').addEventListener('click',()=>{
  const name=saveNamedSkin('Мой скин');if(name)say('Скин «'+name+'» сохранён в коллекцию.');
 });
 savedSelect.addEventListener('change',()=>{
  if(deleteSavedButton)deleteSavedButton.disabled=!savedSelect.value;
  const item=getCollection().find(x=>x.id===savedSelect.value);if(!item)return;
  const img=new Image();img.onload=()=>{checkpoint();ctx.clearRect(0,0,64,64);ctx.drawImage(img,0,0,64,64);localStorage.setItem(storageKey,item.image);render();syncModel();say('Загружен скин «'+item.name+'».');};img.src=item.image;
 });
 if(deleteSavedButton)deleteSavedButton.addEventListener('click',()=>{
  const id=savedSelect.value;
  if(!id){say('Сначала выбери сохранённый скин, который нужно удалить.');return;}
  const items=getCollection(),item=items.find(x=>x.id===id);
  if(!item)return;
  if(!confirm('Удалить скин «'+item.name+'» из коллекции?'))return;
  localStorage.setItem(collectionKey,JSON.stringify(items.filter(x=>x.id!==id)));
  refreshCollection();
  say('Скин «'+item.name+'» удалён из коллекции. Текущий рисунок на холсте не изменён.');
 });
 document.getElementById('nvSkinNew').addEventListener('click',()=>{checkpoint();ctx.clearRect(0,0,64,64);savedSelect.value='';part='all';partSelect.value='all';layer='base';document.querySelectorAll('[data-skin-layer]').forEach(x=>x.classList.toggle('active',x.dataset.skinLayer==='base'));render();syncModel();say('Новый пустой скин. Можно рисовать и сохранить его отдельно.');});
 document.getElementById('nvSkinSave').addEventListener('click',async()=>{
  const name=saveNamedSkin('Мой скин');if(!name)return;
  try{
   if(!window.nova?.saveLocalSkin){say('Скин «'+name+'» сохранён в лаунчере. Применение в Minecraft недоступно в этой версии.');return;}
   const result=await window.nova.saveLocalSkin(data());
   say('Скин «'+name+'» сохранён и применён для '+result.files+' профилей Minecraft. Перезапусти игру, чтобы обновить текстуру.');
  }catch(error){say('Скин «'+name+'» сохранён в коллекцию, но не удалось применить в игре: '+(error.message||error));}
 });
 document.getElementById('nvSkinInstallMod').addEventListener('click',async e=>{const button=e.currentTarget;button.disabled=true;say('Устанавливаю Nova Skin Mod в поддерживаемые профили…');try{if(!window.nova?.installLocalSkinMod)throw new Error('Установка мода недоступна в этой версии лаунчера.');const result=await window.nova.installLocalSkinMod();let status='Мод установлен в '+result.installed+' профилях. Перезапусти игру.';if(result.unsupported?.length)status+=' Без поддержки: '+result.unsupported.join(', ')+'.';say(status);}catch(error){say('Не удалось установить мод: '+(error.message||error));}finally{button.disabled=false;}});
 document.getElementById('nvSkinExport').addEventListener('click',()=>{const a=document.createElement('a');a.href=data();a.download='nova-skin.png';a.click();say('PNG подготовлен для экспорта.');});
 try{const saved=localStorage.getItem(storageKey);if(saved){const img=new Image();img.onload=()=>{ctx.drawImage(img,0,0,64,64);syncModel();};img.src=saved;}}catch{}
 refreshCollection();setZoom(1);render();syncModel();
})();