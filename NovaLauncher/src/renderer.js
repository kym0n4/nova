const $=id=>document.getElementById(id);
const pages=['home','versions','mods','packs','servers','folder','java','settings'];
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
 if(page==='mods')loadFiles('mods');if(page==='packs')loadFiles('resourcepacks');if(page==='folder')loadMinecraftFolder();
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
   const versions=data.versions.slice(0,70);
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
 if(!state.running){$('playBtn').disabled=false;msg('homeMessage',state.code===0?'Minecraft закрыт.':'Minecraft завершился. Проверь сообщения, если игра закрылась с ошибкой.')}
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
$('checkJava').onclick=checkJava;$('downloadJava').onclick=()=>window.nova.openJavaDownload();checkJava();
$('createServer').onclick=async()=>{
 try{msg('serverMessage','Загружаем серверный файл…');const r=await window.nova.createServer({name:$('serverName').value,type:$('serverType').value,version:$('serverVersion').value});createdServer=r;msg('serverMessage',`${r.label} создан. Прими EULA, чтобы запустить.`);$('serverFolder').textContent=r.folder;$('startServer').disabled=false;}
 catch(e){msg('serverMessage',`Ошибка: ${e.message}`)}
};
$('startServer').onclick=async()=>{
 if(!createdServer)return;
 if(!$('eula').checked){msg('serverMessage','Сначала подтверди принятие EULA.');return}
 try{await window.nova.acceptEula(createdServer.folder);await window.nova.startServer({folder:createdServer.folder,ram:$('serverRam').value});msg('serverMessage','Сервер запускается…');}
 catch(e){msg('serverMessage',`Ошибка: ${e.message}`)}
};
$('stopServer').onclick=()=>window.nova.stopServer();
$('eula').onchange=()=>{$('startServer').disabled=!createdServer||!$('eula').checked};
window.nova.onServerLog(line=>{const c=$('serverLog');c.textContent+=line;c.scrollTop=c.scrollHeight});
window.nova.onServerState(s=>{$('serverState').textContent=s.running?'● ЗАПУЩЕН':'● ОСТАНОВЛЕН';$('stopServer').disabled=!s.running});
