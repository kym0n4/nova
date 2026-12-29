const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const https = require('node:https');
const { spawn, spawnSync } = require('node:child_process');
const { pipeline } = require('node:stream/promises');

let serverProcess = null;
let serverLog = [];
let mainWindow;

function send(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, payload);
}
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280, height: 820, minWidth: 980, minHeight: 680,
    backgroundColor: '#080d0a', title: 'NovaLauncher',
    icon: path.join(__dirname, '..', 'build', 'icon.ico'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}
app.setAppUserModelId('com.novalauncher.desktop');
app.whenReady().then(() => { Menu.setApplicationMenu(null); createWindow(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

function mcDir() {
  if (process.platform === 'win32') return path.join(process.env.APPDATA || app.getPath('appData'), '.minecraft');
  if (process.platform === 'darwin') return path.join(app.getPath('home'), 'Library', 'Application Support', 'minecraft');
  return path.join(app.getPath('home'), '.minecraft');
}
function getJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {headers:{'User-Agent':'NovaLauncher/0.6.0 (https://github.com/kym0n4/nova)'}}, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) return getJson(res.headers.location).then(resolve,reject);
      let data=''; res.setEncoding('utf8'); res.on('data',d=>data+=d); res.on('end',()=> {
        try { resolve(JSON.parse(data)); } catch(e) { reject(e); }
      });
    }).on('error',reject);
  });
}
function download(url, dest) {
  return new Promise((resolve,reject) => {
    const request = https.get(url, {headers:{'User-Agent':'NovaLauncher/0.6.0 (https://github.com/kym0n4/nova)'}}, response => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) return download(response.headers.location,dest).then(resolve,reject);
      if (response.statusCode !== 200) return reject(new Error(`HTTP ${response.statusCode}`));
      const file = fs.createWriteStream(dest);
      pipeline(response,file).then(resolve).catch(reject);
    });
    request.on('error',reject);
  });
}
ipcMain.handle('app:paths', () => ({ minecraft: mcDir(), servers: path.join(app.getPath('userData'),'servers') }));

const VISUAL_DEFAULTS = {
 animateInventory:true,animateContainers:true,animateClickGui:true,fpsBoost:false,
 showFps:true,showPing:true,showCoordinates:false,showArmorHud:true,showTargetHud:true,showPotionHud:true,showTotemCounter:true,showWorldClock:false,showHealth:true,showHunger:true,showSpeed:false,showDirection:false,showNear:true,showBiome:false,showDimension:false,showExperience:true,showHeldItem:false,showKeystrokes:true,showCompass:false,showCps:false,showYawPitch:false,showChunkCoords:false,showDayCount:false,showMoonPhase:false,showWeather:false,showLightLevel:false,showSkyLight:false,showBlockLight:false,showTargetBlock:false,showTargetDistance:false,showOffhand:false,showHotbarSlot:false,showEmptySlots:false,showArmorAverage:false,showEffectCount:false,showNearbyEntities:false,showNearbyMobs:false,showDroppedItems:false,showBiomeTemp:false,showBlockBelow:false,showMiniSword:false,showMiniShield:false,showMiniBow:false,showMiniCrossbow:false,showMiniTrident:false,showMiniTotem:false,showMiniPotion:false,showMiniGoldenApple:false,showMiniPearl:false,showMiniClock:false,showMiniCompass:false,showMiniElytra:false,showFlightStatus:false,showHeldDurabilityBar:false,showArmorDurabilityBars:false,showEnchantMarker:false,showHotbarItemName:false,showEffectIcons:false,showUseProgress:false,showOffhandIcon:false,
 visualsEnabled:true,fpsStyle:1,fpsShowLabel:true,fpsShowIcon:true,timeToggleKey:298,timeOverrideEnabled:false,localNight:false,showTimeWidget:true,
 cardPreset:0,cardBackgroundColor:-16447225,cardBorderColor:-14618534,cardTextColor:-1378836,cardAccentColor:-10095222,cardBackgroundAlpha:240,cardBorderWidth:2,cardCornerRadius:7,cardGlow:true,
 statusCardX:-1,statusCardY:-1,nearbyCardX:-1,nearbyCardY:-1,targetCardX:-1,targetCardY:-1,armorCardX:-1,armorCardY:-1,cpsCardX:-1,cpsCardY:-1,keysCardX:-1,keysCardY:-1,statusCardScale:1,nearbyCardScale:1,targetCardScale:1,armorCardScale:1,cpsCardScale:1,keysCardScale:1,hudFont:0
};
const visualsConfigPaths = async () => {
 const root=mcDir();
 const loader=await resolveModloader('1.21.11','fabric');
 const instance=path.join(root,'instances','NovaLauncher',`1.21.11-fabric-${loader.version}`);
 return [path.join(instance,'config','hova-visuals.json'),path.join(root,'config','hova-visuals.json')];
};
ipcMain.handle('visuals:getConfig', async () => {
 const files=await visualsConfigPaths();let saved={};
 for(const file of files){try{saved=JSON.parse(await fsp.readFile(file,'utf8'));break;}catch{}}
 return {...VISUAL_DEFAULTS,...saved,openMenuKey:Number.isInteger(saved.openMenuKey)&&saved.openMenuKey!==295?saved.openMenuKey:344};
});
ipcMain.handle('visuals:saveConfig', async (_e,cfg) => {
 const files=await visualsConfigPaths();
 let previous={};
 for(const file of files){try{previous=JSON.parse(await fsp.readFile(file,'utf8'));break;}catch{}}
 const requestedKey=Number.isInteger(cfg?.openMenuKey)?cfg.openMenuKey:previous.openMenuKey;
 const keyValue=requestedKey===295?344:requestedKey;
 const safe={...previous,...(cfg&&typeof cfg==='object'?cfg:{}),openMenuKey:Number.isInteger(keyValue)?Math.max(0,Math.min(400,keyValue)):344};
 for(const key of Object.keys(VISUAL_DEFAULTS)){
  if(['fpsStyle','timeToggleKey'].includes(key))safe[key]=Number.isInteger(cfg?.[key])?Math.max(0,Math.min(key==='fpsStyle'?3:400,cfg[key])):VISUAL_DEFAULTS[key];
  else if(['cardBackgroundColor','cardBorderColor','cardTextColor','cardAccentColor'].includes(key))safe[key]=Number.isInteger(cfg?.[key])?cfg[key]|0:VISUAL_DEFAULTS[key];
  else if(['cardPreset','cardBackgroundAlpha','cardBorderWidth','cardCornerRadius'].includes(key)){const limits={cardPreset:[0,5],cardBackgroundAlpha:[0,255],cardBorderWidth:[1,5],cardCornerRadius:[0,14]};const [lo,hi]=limits[key];safe[key]=Number.isInteger(cfg?.[key])?Math.max(lo,Math.min(hi,cfg[key])):VISUAL_DEFAULTS[key];}
  else if(['statusCardX','statusCardY','nearbyCardX','nearbyCardY','targetCardX','targetCardY','armorCardX','armorCardY','cpsCardX','cpsCardY','keysCardX','keysCardY'].includes(key))safe[key]=Number.isInteger(cfg?.[key])?Math.max(-1,Math.min(10000,cfg[key])):VISUAL_DEFAULTS[key];
  else if(key==='hudFont')safe[key]=Number.isInteger(cfg?.[key])?Math.max(0,Math.min(1,cfg[key])):VISUAL_DEFAULTS[key];
  else if(key.endsWith('CardScale'))safe[key]=Number.isFinite(cfg?.[key])?Math.max(.2,Math.min(2,cfg[key])):VISUAL_DEFAULTS[key];
  else safe[key]=typeof cfg?.[key]==='boolean'?cfg[key]:VISUAL_DEFAULTS[key];
 }
 for(const file of files){await fsp.mkdir(path.dirname(file),{recursive:true});const temp=file+'.tmp';await fsp.writeFile(temp,JSON.stringify(safe,null,2));await fsp.rm(file,{force:true});await fsp.rename(temp,file);}
 return {saved:true,file:files[0],config:safe};
});
ipcMain.handle('visuals:install', async (_e, cfg = {}) => {
 const gameVersion=String(cfg.gameVersion||'1.21.11');
 const loader=String(cfg.loader||'fabric');
 if(gameVersion!=='1.21.11') throw new Error('Пока поддерживается только Minecraft 1.21.11.');
 if(loader==='optifine'){
  await shell.openExternal('https://optifine.net/downloads');
  return {external:true,loader,gameVersion,version:'HD U J9',url:'https://optifine.net/downloads'};
 }
 if(loader!=='fabric') throw new Error('Выбери Fabric или OptiFine.');
 const root=mcDir();
 const resolved=await resolveModloader(gameVersion,'fabric');
 const instance=path.join(root,'instances','NovaLauncher',`${gameVersion}-fabric-${resolved.version}`);
 const folders=[path.join(root,'mods'),path.join(instance,'mods')];
 const bundledVisuals=app.isPackaged?path.join(process.resourcesPath,'hova-visuals-1.21.11.jar'):path.join(__dirname,'..','resources','hova-visuals-1.21.11.jar');
 let visualsUrl=null;
 if(!fs.existsSync(bundledVisuals)){
  const release=await getJson('https://api.github.com/repos/kym0n4/nova/releases/tags/hova-visuals-latest');
  const asset=(release.assets||[]).find(item=>item.name==='hova-visuals-1.21.11.jar'&&item.state==='uploaded');
  if(!asset?.browser_download_url)throw new Error('В релизе Hova Visuals пока нет файла hova-visuals-1.21.11.jar. Повтори установку позже.');
  visualsUrl=asset.browser_download_url;
 }
 const assets=[
  {name:'hova-visuals-1.21.11.jar',url:visualsUrl,bundled:bundledVisuals},
  {name:'fabric-api-0.139.5+1.21.11.jar',url:'https://maven.fabricmc.net/net/fabricmc/fabric-api/fabric-api/0.139.5+1.21.11/fabric-api-0.139.5+1.21.11.jar'}
 ];
 for(const folder of folders){await fsp.mkdir(folder,{recursive:true});for(const asset of assets){const dest=path.join(folder,asset.name),temp=dest+'.download';try{if(asset.bundled&&fs.existsSync(asset.bundled))await fsp.copyFile(asset.bundled,temp);else await download(asset.url,temp);const fd=await fsp.open(temp,'r');try{const head=Buffer.alloc(4);await fd.read(head,0,4,0);if(head[0]!==0x50||head[1]!==0x4b)throw new Error('Скачанный файл не похож на JAR: '+asset.name);}finally{await fd.close();}await fsp.rm(dest,{force:true});await fsp.rename(temp,dest);}catch(error){await fsp.rm(temp,{force:true});throw new Error('Не удалось установить '+asset.name+': '+error.message);}}}
 return {installed:true,loader,gameVersion,folder:folders[1],files:assets.map(x=>x.name)};
});
ipcMain.handle('app:openMinecraftFolder', async () => {
  const folder = mcDir();
  await fsp.mkdir(folder, { recursive: true });
  const error = await shell.openPath(folder);
  if (error) throw new Error(error);
  return { opened: true, folder };
});
ipcMain.handle('app:minecraftFolderOverview', async () => {
  const folder = mcDir();
  await fsp.mkdir(folder, { recursive: true });
  const entries = await fsp.readdir(folder, { withFileTypes: true });
  const items = await Promise.all(entries.map(async entry => {
    const full = path.join(folder, entry.name);
    let size = 0;
    if (entry.isFile()) { try { size = (await fsp.stat(full)).size; } catch {} }
    return { name: entry.name, directory: entry.isDirectory(), size };
  }));
  return { folder, items: items.sort((a,b) => Number(b.directory)-Number(a.directory) || a.name.localeCompare(b.name)) };
});
ipcMain.handle('versions:list', async () => {
  const manifest = await getJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json');
  return {latest:manifest.latest, versions:manifest.versions.filter(v=>v.type==='release').slice(0,100).map(v=>({id:v.id,type:v.type}))};
});
ipcMain.handle('files:pickInstall', async (_e, kind) => {
  const filters = kind === 'mods'
    ? [{name:'Minecraft mods',extensions:['jar']}]
    : [{name:'Resource packs',extensions:['zip']}];
  const result = await dialog.showOpenDialog({properties:['openFile','multiSelections'],filters});
  if (result.canceled) return {cancelled:true};
  const folder = path.join(mcDir(), kind);
  await fsp.mkdir(folder,{recursive:true});
  const copied=[];
  for (const source of result.filePaths) {
    const dest=path.join(folder,path.basename(source));
    await fsp.copyFile(source,dest); copied.push(path.basename(dest));
  }
  return {cancelled:false,folder,copied};
});
ipcMain.handle('files:list', async (_e, kind) => {
  const folder=path.join(mcDir(),kind);
  await fsp.mkdir(folder,{recursive:true});
  return (await fsp.readdir(folder)).filter(n=>!n.startsWith('.'));
});

ipcMain.handle('catalog:search', async (_e, cfg) => {
  const facets = [[`project_type:${cfg.kind}`]];
  if (cfg.gameVersion) facets.push([`versions:${cfg.gameVersion}`]);
  if (cfg.kind === 'mod' && cfg.loader && cfg.loader !== 'any') facets.push([`categories:${cfg.loader}`]);
  const params = new URLSearchParams({
    query: String(cfg.query || '').slice(0,80),
    limit: '20',
    index: 'relevance',
    facets: JSON.stringify(facets)
  });
  const data = await getJson(`https://api.modrinth.com/v2/search?${params.toString()}`);
  return (data.hits || []).map(x => ({
    id:x.project_id, slug:x.slug, title:x.title, description:x.description,
    downloads:x.downloads, icon:x.icon_url, projectType:x.project_type
  }));
});
ipcMain.handle('catalog:install', async (_e, cfg) => {
  if (!/^[A-Za-z0-9_-]{3,80}$/.test(cfg.projectId)) throw new Error('Некорректный ID проекта.');
  const versions = await getJson(`https://api.modrinth.com/v2/project/${cfg.projectId}/version`);
  const match = versions.find(v => (!cfg.gameVersion || v.game_versions.includes(cfg.gameVersion)) &&
    (cfg.kind !== 'mod' || !cfg.loader || cfg.loader === 'any' || v.loaders.includes(cfg.loader)));
  if (!match || !match.files?.length) throw new Error('Нет файла для выбранной версии Minecraft и загрузчика.');
  const file = match.files.find(f => f.primary) || match.files[0];
  const folderName = cfg.kind === 'resourcepack' ? 'resourcepacks' : 'mods';
  const folder = path.join(mcDir(),folderName);
  await fsp.mkdir(folder,{recursive:true});
  const filename = path.basename(file.filename).replace(/[^A-Za-z0-9._-]/g,'_');
  await download(file.url,path.join(folder,filename));
  return {filename,folder,version:match.version_number};
});

ipcMain.handle('java:install', async (_e, major) => {
  const versions = { 21: '1.21.11', 17: '1.19.4', 8: '1.16.5' };
  const gameVersion = versions[Number(major)];
  if (!gameVersion) throw new Error('Поддерживаются Java 8, 17 и 21.');
  const { RuntimeManager, getJavaComponent } = require('node-launcher-kit');
  const runtimeManager = new RuntimeManager(path.join(mcDir(), 'java'));
  runtimeManager.on('progress', progress => send('java:progress', progress));
  const executable = await runtimeManager.use(await getJavaComponent(gameVersion));
  return { installed: true, major: Number(major), executable };
});
ipcMain.handle('java:openDownload', async () => {
  await shell.openExternal('https://adoptium.net/temurin/releases/');
  return true;
});
ipcMain.handle('java:check', async () => new Promise(resolve => {
  const p=spawn('java',['-version'],{windowsHide:true});
  let output=''; p.stderr.on('data',d=>output+=d); p.stdout.on('data',d=>output+=d);
  p.on('error',()=>resolve({installed:false,version:null}));
  p.on('close',()=>{const m=output.match(/version "([^"]+)"/); resolve({installed:!!m,version:m?.[1]||null});});
}));
ipcMain.handle('links:open', async (_e,url) => {
  const allowed=['https://files.minecraftforge.net/','https://optifine.net/','https://fabricmc.net/','https://modrinth.com/','https://www.curseforge.com/'];
  if (!allowed.some(x=>url.startsWith(x))) throw new Error('Ссылка не разрешена');
  await shell.openExternal(url); return true;
});

let serverStarting = false;
let serverPort = 25565;
function serverRoot(){return path.resolve(app.getPath('userData'),'servers');}
function isInsideServerRoot(folder){const root=serverRoot();const rel=path.relative(root,path.resolve(folder));return !!rel&&rel!=='..'&&!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel);}
function safeServerName(value){const name=String(value||'NovaWorld').trim().replace(/[^a-zA-Z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,32);if(!name)throw new Error('Название сервера должно содержать латинские буквы или цифры.');return name;}
function validateServerPort(value){const port=Number(value??25565);if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Порт должен быть числом от 1 до 65535.');return port;}
ipcMain.handle('server:create',async(_e,cfg={})=>{
 if(serverProcess||serverStarting)throw new Error('Сначала останови текущий сервер.');
 const version=String(cfg.version||'').trim();if(!/^\d+\.\d+(?:\.\d+)?$/.test(version))throw new Error('Выбери корректную release-версию Minecraft.');
 const type=cfg.type==='paper'?'paper':'vanilla',name=safeServerName(cfg.name),port=validateServerPort(cfg.port),base=serverRoot(),folder=path.join(base,name);
 await fsp.mkdir(base,{recursive:true});await fsp.mkdir(folder,{recursive:true});
 const jar=path.join(folder,'server.jar'),metaFile=path.join(folder,'nova-server.json');let oldMeta=null;
 try{oldMeta=JSON.parse(await fsp.readFile(metaFile,'utf8'));}catch{}
 if(fs.existsSync(jar)&&oldMeta&&(oldMeta.version!==version||oldMeta.type!==type))throw new Error('В этой папке уже создан сервер другой версии или типа. Измени название сервера.');
 let label=type==='paper'?'Paper '+version:'Vanilla '+version;
 if(!fs.existsSync(jar)){
  const temp=jar+'.download';await fsp.rm(temp,{force:true});
  try{
   let url;
   if(type==='paper'){
    const build=await getJson('https://fill.papermc.io/v3/projects/paper/versions/'+encodeURIComponent(version)+'/builds/latest');
    const artifact=build?.downloads?.['server:default'];
    if(!artifact?.url)throw new Error('Для версии '+version+' не найдена сборка Paper. Проверь версию Minecraft и попробуй ещё раз.');
    url=artifact.url;
    label+=' · build '+(build.id??'latest');
   }else{
    const manifest=await getJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json');
    const entry=(manifest.versions||[]).find(x=>x.id===version&&x.type==='release');
    if(!entry)throw new Error('Эта release-версия Minecraft не найдена в официальном манифесте.');
    const meta=await getJson(entry.url);if(!meta.downloads?.server?.url)throw new Error('Для этой версии Mojang не предоставляет серверный файл.');url=meta.downloads.server.url;
   }
   await download(url,temp);const stat=await fsp.stat(temp);if(stat.size<1024)throw new Error('Серверный файл скачался неполностью.');
   const handle=await fsp.open(temp,'r');try{const header=Buffer.alloc(4);await handle.read(header,0,4,0);if(header[0]!==0x50||header[1]!==0x4b)throw new Error('Скачанный файл не является корректным JAR-архивом.');}finally{await handle.close();}
   await fsp.rename(temp,jar);
  }catch(error){await fsp.rm(temp,{force:true});throw new Error('Не удалось подготовить сервер: '+error.message);}
 }
 const eulaFile=path.join(folder,'eula.txt');if(!fs.existsSync(eulaFile))await fsp.writeFile(eulaFile,'eula=false\r\n','utf8');
 const maxPlayers=Number(cfg.maxPlayers??20);
 if(!Number.isInteger(maxPlayers)||maxPlayers<1||maxPlayers>1000)throw new Error('Лимит игроков должен быть от 1 до 1000.');
 const properties=path.join(folder,'server.properties');
 let propertiesText=await fsp.readFile(properties,'utf8').catch(()=> '');
 const setProperty=(source,key,value)=>{
  const line=new RegExp('^'+key+'=.*
 await fsp.writeFile(path.join(folder,'server-version.txt'),version+'\r\n','utf8');
 await fsp.writeFile(metaFile,JSON.stringify({name,type,version,port,createdAt:new Date().toISOString()},null,2),'utf8');
 serverPort=port;return{folder,jar,label,version,type,port,needsEula:!/^\s*eula=true\s*$/mi.test(await fsp.readFile(eulaFile,'utf8'))};
});

function assertPaperServer(folder){
 const resolved=path.resolve(String(folder||''));
 if(!isInsideServerRoot(resolved))throw new Error('Папка сервера находится вне каталога NovaLauncher.');
 const metaPath=path.join(resolved,'nova-server.json');
 let meta;
 try{meta=JSON.parse(fs.readFileSync(metaPath,'utf8'));}catch{throw new Error('Не удалось прочитать данные сервера. Сначала создай сервер в NovaLauncher.');}
 if(meta.type!=='paper')throw new Error('Плагины доступны только для серверов Paper.');
 return {folder:resolved,meta};
}
function safePluginFile(folder,relative){
 const {folder:root}=assertPaperServer(folder);
 const rel=String(relative||'').replace(/\\/g,'/');
 if(!rel||rel.startsWith('/')||rel.split('/').some(part=>!part||part==='.'||part==='..'))throw new Error('Недопустимый путь к файлу плагина.');
 const full=path.resolve(root,'plugins',...rel.split('/'));
 const base=path.resolve(root,'plugins');
 const inside=path.relative(base,full);
 if(!inside||inside==='..'||inside.startsWith('..'+path.sep)||path.isAbsolute(inside))throw new Error('Недопустимый путь к файлу плагина.');
 const ext=path.extname(full).toLowerCase();
 if(!['.yml','.yaml','.json','.toml','.properties','.txt','.conf','.cfg'].includes(ext))throw new Error('Можно редактировать только текстовые конфиги плагинов.');
 return full;
}
ipcMain.handle('server:listLocal',async()=>{
 const root=serverRoot();await fsp.mkdir(root,{recursive:true});
 const entries=await fsp.readdir(root,{withFileTypes:true}),items=[];
 for(const entry of entries){if(!entry.isDirectory())continue;const folder=path.join(root,entry.name);try{const meta=JSON.parse(await fsp.readFile(path.join(folder,'nova-server.json'),'utf8'));items.push({folder,name:meta.name||entry.name,type:meta.type||'vanilla',version:meta.version||'',port:meta.port||25565});}catch{}}
 return items;
});
ipcMain.handle('server:plugins:search',async(_e,cfg={})=>{
 const version=String(cfg.version||'').trim();
 if(!/^\d+\.\d+(?:\.\d+)?$/.test(version))throw new Error('Выбери корректную версию Minecraft.');
 const params=new URLSearchParams({query:String(cfg.query||'').slice(0,80),limit:'20',index:'relevance',facets:JSON.stringify([['project_type:plugin'],['versions:'+version],['categories:paper']])});
 const data=await getJson('https://api.modrinth.com/v2/search?'+params.toString());
 return(data.hits||[]).map(x=>({id:x.project_id,title:x.title,description:x.description,downloads:x.downloads,icon:x.icon_url,slug:x.slug}));
});
ipcMain.handle('server:plugins:install',async(_e,cfg={})=>{
 const {folder}=assertPaperServer(cfg.folder);
 const id=String(cfg.projectId||'');if(!/^[A-Za-z0-9_-]{3,80}$/.test(id))throw new Error('Некорректный ID плагина.');
 const versions=await getJson('https://api.modrinth.com/v2/project/'+id+'/version');
 const match=versions.find(v=>(!cfg.version||v.game_versions.includes(cfg.version))&&Array.isArray(v.loaders)&&v.loaders.some(x=>['paper','bukkit','spigot'].includes(String(x).toLowerCase())));
 if(!match||!match.files?.length)throw new Error('Для этой версии Minecraft нет совместимого Paper-плагина.');
 const file=match.files.find(x=>x.primary)||match.files[0],filename=path.basename(file.filename).replace(/[^A-Za-z0-9._-]/g,'_');
 if(path.extname(filename).toLowerCase()!=='.jar')throw new Error('Modrinth вернул файл, который не является JAR-плагином.');
 const dir=path.join(folder,'plugins');await fsp.mkdir(dir,{recursive:true});
 const dest=path.join(dir,filename),temp=dest+'.download';await fsp.rm(temp,{force:true});
 try{await download(file.url,temp);const stat=await fsp.stat(temp);if(stat.size<1024)throw new Error('Файл плагина скачался неполностью.');const fd=await fsp.open(temp,'r');try{const head=Buffer.alloc(4);await fd.read(head,0,4,0);if(head[0]!==0x50||head[1]!==0x4b)throw new Error('Скачанный файл не является JAR-архивом.');}finally{await fd.close();}await fsp.rm(dest,{force:true});await fsp.rename(temp,dest);}catch(error){await fsp.rm(temp,{force:true});throw error;}
 return{filename,folder:dir,version:match.version_number};
});
ipcMain.handle('server:plugins:addLocal',async(_e,folder)=>{
 const {folder:root}=assertPaperServer(folder);
 const result=await dialog.showOpenDialog({properties:['openFile','multiSelections'],filters:[{name:'Paper plugins',extensions:['jar']}]});
 if(result.canceled)return{cancelled:true,files:[]};
 const dir=path.join(root,'plugins');await fsp.mkdir(dir,{recursive:true});const files=[];
 for(const source of result.filePaths){const filename=path.basename(source);const dest=path.join(dir,filename);await fsp.copyFile(source,dest);files.push(filename);}
 return{cancelled:false,files};
});
ipcMain.handle('server:plugins:list',async(_e,folder)=>{
 const {folder:root}=assertPaperServer(folder),dir=path.join(root,'plugins');await fsp.mkdir(dir,{recursive:true});
 const entries=await fsp.readdir(dir,{withFileTypes:true}),items=[];
 for(const entry of entries){if(!entry.isFile()||path.extname(entry.name).toLowerCase()!=='.jar')continue;const stat=await fsp.stat(path.join(dir,entry.name));items.push({name:entry.name,size:stat.size});}
 return items;
});
ipcMain.handle('server:plugins:delete',async(_e,cfg={})=>{
 const {folder}=assertPaperServer(cfg.folder),name=path.basename(String(cfg.filename||''));
 if(!name||name!==cfg.filename||path.extname(name).toLowerCase()!=='.jar')throw new Error('Недопустимое имя JAR-файла.');
 const target=path.join(folder,'plugins',name);const stat=await fsp.lstat(target);
 if(!stat.isFile()||stat.isSymbolicLink())throw new Error('Файл плагина не найден.');
 await fsp.unlink(target);return{deleted:true};
});
ipcMain.handle('server:plugins:files',async(_e,folder)=>{
 const {folder:root}=assertPaperServer(folder),base=path.join(root,'plugins');await fsp.mkdir(base,{recursive:true});
 const output=[];async function walk(dir,depth){if(depth>4||output.length>=300)return;for(const entry of await fsp.readdir(dir,{withFileTypes:true})){const full=path.join(dir,entry.name),rel=path.relative(base,full).split(path.sep).join('/');if(entry.isSymbolicLink())continue;if(entry.isDirectory())await walk(full,depth+1);else if(entry.isFile()){try{const safe=safePluginFile(root,rel),stat=await fsp.stat(safe);if(stat.size<=1024*1024)output.push({path:rel,size:stat.size});}catch{}}}}
 await walk(base,0);return output.sort((a,b)=>a.path.localeCompare(b.path));
});
ipcMain.handle('server:plugins:readFile',async(_e,cfg={})=>{
 const full=safePluginFile(cfg.folder,cfg.relative),stat=await fsp.lstat(full);
 if(!stat.isFile()||stat.isSymbolicLink()||stat.size>1024*1024)throw new Error('Файл отсутствует, небезопасен или превышает 1 МБ.');
 return{path:String(cfg.relative),content:await fsp.readFile(full,'utf8')};
});
ipcMain.handle('server:plugins:writeFile',async(_e,cfg={})=>{
 const full=safePluginFile(cfg.folder,cfg.relative),content=String(cfg.content??'');
 if(Buffer.byteLength(content,'utf8')>1024*1024)throw new Error('Размер конфига не должен превышать 1 МБ.');
 const stat=await fsp.lstat(full);if(!stat.isFile()||stat.isSymbolicLink())throw new Error('Файл конфигурации не найден.');
 await fsp.writeFile(full,content,'utf8');return{saved:true,path:String(cfg.relative)};
});

ipcMain.handle('server:getConnectionInfo',async()=>{
 const lan=[];for(const entries of Object.values(os.networkInterfaces()))for(const entry of entries||[]){const ipv4=entry.family==='IPv4'||entry.family===4;if(ipv4&&!entry.internal&&!entry.address.startsWith('169.254.'))lan.push(entry.address);}
 return{local:'127.0.0.1:'+serverPort,lan:[...new Set(lan)].map(address=>address+':'+serverPort),port:serverPort};
});
ipcMain.handle('server:acceptEula',async(_e,folder)=>{
 if(!isInsideServerRoot(folder))throw new Error('Недопустимая папка сервера.');
 const root=path.resolve(folder);if(!fs.existsSync(path.join(root,'server.jar')))throw new Error('Сначала создай сервер.');
 await fsp.writeFile(path.join(root,'eula.txt'),'eula=true\r\n','utf8');return true;
});
ipcMain.handle('server:start',async(_e,cfg={})=>{
 if(serverProcess||serverStarting)throw new Error('Сервер уже запущен или запускается.');
 const folder=path.resolve(String(cfg.folder||''));if(!isInsideServerRoot(folder))throw new Error('Папка сервера находится вне каталога NovaLauncher.');
 const jar=path.join(folder,'server.jar'),eulaFile=path.join(folder,'eula.txt');
 if(!fs.existsSync(jar))throw new Error('server.jar не найден. Создай сервер заново.');
 if(!fs.existsSync(eulaFile)||!/^\s*eula=true\s*$/mi.test(await fsp.readFile(eulaFile,'utf8')))throw new Error('Перед запуском необходимо принять Minecraft EULA.');
 const version=(await fsp.readFile(path.join(folder,'server-version.txt'),'utf8').catch(()=> '1.21.11')).trim()||'1.21.11';
 const ram=Number(cfg.ram??4);if(![2,3,4,6,8,10,12,16].includes(ram))throw new Error('Выбери допустимый объём RAM.');
 const properties=await fsp.readFile(path.join(folder,'server.properties'),'utf8').catch(()=> '');
 const portMatch=properties.match(/^server-port=(\d+)$/m);serverPort=validateServerPort(portMatch?portMatch[1]:25565);
 serverStarting=true;send('server:state',{running:false,starting:true});
 try{
  const {RuntimeManager,getJavaComponent}=require('node-launcher-kit'),manager=new RuntimeManager(path.join(mcDir(),'java'));
  manager.on('progress',progress=>send('server:log','Подготовка Java: '+JSON.stringify(progress)+'\n'));
  send('server:log','Подготавливаем Java для Minecraft '+version+'…\n');
  const java=await manager.use(await getJavaComponent(version));if(!java)throw new Error('Не удалось получить путь к Java.');
  const child=spawn(java,['-Xms'+ram+'G','-Xmx'+ram+'G','-jar','server.jar','nogui'],{cwd:folder,windowsHide:true,stdio:['pipe','pipe','pipe']});
  serverProcess=child;serverLog=[];
  const onData=data=>{const chunk=data.toString();serverLog.push(chunk);if(serverLog.length>300)serverLog.splice(0,serverLog.length-300);send('server:log',chunk);};
  child.stdout.on('data',onData);child.stderr.on('data',onData);
  child.on('close',(code,signal)=>{if(serverProcess===child)serverProcess=null;serverStarting=false;send('server:state',{running:false,code,signal});});
  await new Promise((resolve,reject)=>{
   const onSpawn=()=>{child.removeListener('error',onError);serverStarting=false;send('server:state',{running:true,port:serverPort});resolve();};
   const onError=error=>{child.removeListener('spawn',onSpawn);if(serverProcess===child)serverProcess=null;serverStarting=false;send('server:state',{running:false,error:error.message});reject(new Error('Не удалось запустить Java: '+error.message));};
   child.once('spawn',onSpawn);child.once('error',onError);
  });
  return{started:true,port:serverPort,java};
 }catch(error){serverStarting=false;if(serverProcess&&serverProcess.exitCode!==null)serverProcess=null;send('server:state',{running:false,error:error.message});throw error;}
});
ipcMain.handle('server:stop',async()=>{
 const child=serverProcess;if(!child)return{running:false};
 if(child.stdin?.writable){try{child.stdin.write('stop\n');}catch{child.kill();}}else child.kill();
 const timer=setTimeout(()=>{if(serverProcess===child&&child.exitCode===null&&child.signalCode===null)child.kill();},10000);
 child.once('close',()=>clearTimeout(timer));return{stopping:true};
});
ipcMain.handle('server:command',async(_e,command)=>{
 const child=serverProcess;
 if(!child||child.exitCode!==null||!child.stdin?.writable)throw new Error('Сервер ещё не готов принимать команды или уже остановлен.');
 const safe=String(command??'').replace(/[\\r\\n]/g,'').trim().replace(/^\\/+/, '').slice(0,200);
 if(!safe)throw new Error('Введите команду.');
 await new Promise((resolve,reject)=>child.stdin.write(safe+'\\n',error=>error?reject(error):resolve()));
 send('server:log','> '+safe+'\\n');
 return{sent:true,command:safe};
});

// --- NovaLauncher Minecraft Java runtime (offline profile) ---
let gameProcess = null;
function getText(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {headers:{'User-Agent':'NovaLauncher/0.6.0 (https://github.com/kym0n4/nova)'}}, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) return getText(res.headers.location).then(resolve,reject);
      if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} while reading loader metadata`));
      let data=''; res.setEncoding('utf8'); res.on('data', d => data += d); res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}
async function resolveModloader(gameVersion, selected) {
  if (!selected || selected === 'vanilla') return undefined;
  if (selected === 'optifine' || selected === 'forgeoptifine') {
    throw new Error('Автоматическая установка OptiFine пока не поддерживается. Vanilla, Forge, Fabric и NeoForge доступны отдельно.');
  }
  if (selected === 'fabric') {
    const versions = await getJson(`https://meta.fabricmc.net/v2/versions/loader/${encodeURIComponent(gameVersion)}`);
    const chosen = versions.find(item => item.loader?.stable) || versions[0];
    if (!chosen?.loader?.version) throw new Error('Для этой версии Minecraft не найден Fabric Loader.');
    return { name: 'fabric', version: chosen.loader.version };
  }
  if (selected === 'forge') {
    const xml = await getText('https://maven.minecraftforge.net/net/minecraftforge/forge/maven-metadata.xml');
    const matches = [...xml.matchAll(/<version>([^<]+)<\/version>/g)].map(m => m[1]).filter(v => v.startsWith(gameVersion + '-'));
    const latest = matches[matches.length - 1];
    if (!latest) throw new Error('Для этой версии Minecraft не найден Forge.');
    return { name: 'forge', version: latest.slice(gameVersion.length + 1) };
  }
  if (selected === 'neoforge') {
    const xml = await getText('https://maven.neoforged.net/releases/net/neoforged/neoforge/maven-metadata.xml');
    const parts = gameVersion.split('.');
    const prefix = parts.length >= 3 ? `${parts[1]}.${parts[2]}.` : `${parts[1]}.`;
    const matches = [...xml.matchAll(/<version>([^<]+)<\/version>/g)].map(m => m[1]).filter(v => v.startsWith(prefix));
    const latest = matches[matches.length - 1];
    if (!latest) throw new Error('Для этой версии Minecraft не найден NeoForge.');
    return { name: 'neoforge', version: latest };
  }
  throw new Error('Неизвестный загрузчик модов.');
}
function requiredJavaMajor(version) {
  const parts = version.split('.').map(Number);
  if (parts[1] >= 20 && (parts[1] > 20 || (parts[1] === 20 && (parts[2] || 0) >= 5))) return 21;
  if (parts[1] >= 18) return 17;
  if (parts[1] === 17) return 16;
  return 8;
}
function findCompatibleSystemJava(version) {
  const result = spawnSync('java', ['-version'], { encoding: 'utf8', windowsHide: true });
  if (result.error || result.status !== 0) return null;
  const output = String(result.stderr || result.stdout || '');
  const match = output.match(/version "([^"]+)"/i);
  if (!match) return null;
  const raw = match[1];
  const major = raw.startsWith('1.') ? Number(raw.split('.')[1]) : Number(raw.split('.')[0]);
  return Number.isFinite(major) && major >= requiredJavaMajor(version) ? 'java' : null;
}
function parseMinecraftServerAddress(value){
  const raw=String(value||'').trim();
  if(!raw||raw.length>253)throw new Error('Укажи корректный адрес сервера.');
  let host=raw,port=null;
  const colon=raw.lastIndexOf(':');
  if(colon>0&&raw.indexOf(':')===colon){
    host=raw.slice(0,colon);
    const parsed=Number(raw.slice(colon+1));
    if(!Number.isInteger(parsed)||parsed<1||parsed>65535)throw new Error('Порт сервера должен быть от 1 до 65535.');
    port=parsed;
  }
  const labels=host.split('.');
  const valid=labels.length>0&&labels.every(part=>part.length>=1&&part.length<=63&&/^[A-Za-z0-9-]+$/.test(part)&&!part.startsWith('-')&&!part.endsWith('-'));
  if(!valid)throw new Error('Адрес должен быть доменом или IPv4, например nova.mc или 192.168.1.10:25565.');
  return {host,port};
}
async function createOfflineGame(cfg) {
  const nickname = String(cfg.nickname || '').trim();
  const version = String(cfg.version || '').trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(nickname)) throw new Error('Ник должен содержать 3–16 латинских букв, цифр или _.');
  if (!/^\d+\.\d+(?:\.\d+)?$/.test(version)) throw new Error('Выбери корректную версию Minecraft.');
  const { Instance, offlineAuth, RuntimeManager, getJavaComponent } = require('node-launcher-kit');
  const root = mcDir();
  let javaExecutable = findCompatibleSystemJava(version);
  if (javaExecutable) {
    send('game:progress', { stage: 'java', message: 'Найдена подходящая Java в системе — повторная загрузка не нужна.' });
  } else {
    send('game:progress', { stage: 'java', message: 'Подходящая Java не найдена. Загружаем нужную версию…' });
    const runtimeManager = new RuntimeManager(path.join(root, 'java'));
    runtimeManager.on('progress', progress => send('game:progress', { stage: 'java', progress }));
    javaExecutable = await runtimeManager.use(await getJavaComponent(version));
  }
  const modloader = await resolveModloader(version, cfg.loader || 'vanilla');
  const serverTarget = cfg.serverAddress ? parseMinecraftServerAddress(cfg.serverAddress) : null;
  const instance = new Instance({
    version,
    auth: offlineAuth(nickname),
    paths: { root, instance: path.join(root, 'instances', 'NovaLauncher', modloader ? `${version}-${modloader.name}-${modloader.version}` : version) },
    javaExecutable,
    ...(serverTarget ? { args: { game: ['--server',serverTarget.host,...(serverTarget.port?['--port',String(serverTarget.port)]:[])].join(' ') } } : {}),
    ...(modloader ? { modloader } : {})
  });
  instance.on('progress', (type, done, total, doneSize, totalSize) => send('game:progress', { stage: type, done, total, doneSize, totalSize }));
  instance.on('log', (step, message) => send('game:log', { step, message: String(message) }));
  return instance;
}
ipcMain.handle('game:install', async (_e, cfg) => {
  const instance = await createOfflineGame(cfg);
  send('game:progress', { stage: 'install', message: 'Подготавливаем файлы Minecraft…' });
  await instance.install();
  send('game:progress', { stage: 'done', message: 'Minecraft установлен и готов к запуску.' });
  return { installed: true, version: String(cfg.version), folder: path.join(mcDir(), 'instances', 'NovaLauncher', String(cfg.version)) };
});
ipcMain.handle('game:launch', async (_e, cfg) => {
  if (gameProcess && !gameProcess.killed) throw new Error('Minecraft уже запущен.');
  const instance = await createOfflineGame(cfg);
  send('game:progress', { stage: 'install', message: 'Проверяем и докачиваем файлы игры…' });
  await instance.install();
  send('game:progress', { stage: 'launch', message: 'Запускаем Minecraft Java Edition…' });
  gameProcess = await instance.launch();
  gameProcess.stdout?.on('data', data => send('game:log', { step: 'stdout', message: data.toString() }));
  gameProcess.stderr?.on('data', data => send('game:log', { step: 'stderr', message: data.toString() }));
  gameProcess.once('close', code => {
    send('game:state', { running: false, code });
    gameProcess = null;
  });
  gameProcess.once('error', error => {
    send('game:log', { step: 'launch', message: `Не удалось запустить Minecraft: ${error.message}` });
    send('game:state', { running: false, error: error.message });
    gameProcess = null;
  });
  send('game:state', { running: true });
  // Оставляем NovaLauncher открытым во время игры. Minecraft получает фокус при запуске,
  // Клавиша меню обрабатывается Fabric-модом внутри игрового окна.
  return { started: true };
});
ipcMain.handle('game:stop', async () => {
  if (gameProcess && !gameProcess.killed) gameProcess.kill();
  gameProcess = null;
  send('game:state', { running: false });
  return { stopped: true };
});
,'m');
  return line.test(source)?source.replace(line,key+'='+value):(source.replace(/\\s*$/,'')+'\\r\\n'+key+'='+value+'\\r\\n');
 };
 for(const [key,value] of Object.entries({'server-ip':'','server-port':port,'motd':name,'online-mode':'false','max-players':maxPlayers}))propertiesText=setProperty(propertiesText,key,value);
 await fsp.writeFile(properties,propertiesText,'utf8');
 await fsp.writeFile(path.join(folder,'server-version.txt'),version+'\r\n','utf8');
 await fsp.writeFile(metaFile,JSON.stringify({name,type,version,port,createdAt:new Date().toISOString()},null,2),'utf8');
 serverPort=port;return{folder,jar,label,version,type,port,needsEula:!/^\s*eula=true\s*$/mi.test(await fsp.readFile(eulaFile,'utf8'))};
});

function assertPaperServer(folder){
 const resolved=path.resolve(String(folder||''));
 if(!isInsideServerRoot(resolved))throw new Error('Папка сервера находится вне каталога NovaLauncher.');
 const metaPath=path.join(resolved,'nova-server.json');
 let meta;
 try{meta=JSON.parse(fs.readFileSync(metaPath,'utf8'));}catch{throw new Error('Не удалось прочитать данные сервера. Сначала создай сервер в NovaLauncher.');}
 if(meta.type!=='paper')throw new Error('Плагины доступны только для серверов Paper.');
 return {folder:resolved,meta};
}
function safePluginFile(folder,relative){
 const {folder:root}=assertPaperServer(folder);
 const rel=String(relative||'').replace(/\\/g,'/');
 if(!rel||rel.startsWith('/')||rel.split('/').some(part=>!part||part==='.'||part==='..'))throw new Error('Недопустимый путь к файлу плагина.');
 const full=path.resolve(root,'plugins',...rel.split('/'));
 const base=path.resolve(root,'plugins');
 const inside=path.relative(base,full);
 if(!inside||inside==='..'||inside.startsWith('..'+path.sep)||path.isAbsolute(inside))throw new Error('Недопустимый путь к файлу плагина.');
 const ext=path.extname(full).toLowerCase();
 if(!['.yml','.yaml','.json','.toml','.properties','.txt','.conf','.cfg'].includes(ext))throw new Error('Можно редактировать только текстовые конфиги плагинов.');
 return full;
}
ipcMain.handle('server:listLocal',async()=>{
 const root=serverRoot();await fsp.mkdir(root,{recursive:true});
 const entries=await fsp.readdir(root,{withFileTypes:true}),items=[];
 for(const entry of entries){if(!entry.isDirectory())continue;const folder=path.join(root,entry.name);try{const meta=JSON.parse(await fsp.readFile(path.join(folder,'nova-server.json'),'utf8'));items.push({folder,name:meta.name||entry.name,type:meta.type||'vanilla',version:meta.version||'',port:meta.port||25565});}catch{}}
 return items;
});
ipcMain.handle('server:plugins:search',async(_e,cfg={})=>{
 const version=String(cfg.version||'').trim();
 if(!/^\d+\.\d+(?:\.\d+)?$/.test(version))throw new Error('Выбери корректную версию Minecraft.');
 const params=new URLSearchParams({query:String(cfg.query||'').slice(0,80),limit:'20',index:'relevance',facets:JSON.stringify([['project_type:plugin'],['versions:'+version],['categories:paper']])});
 const data=await getJson('https://api.modrinth.com/v2/search?'+params.toString());
 return(data.hits||[]).map(x=>({id:x.project_id,title:x.title,description:x.description,downloads:x.downloads,icon:x.icon_url,slug:x.slug}));
});
ipcMain.handle('server:plugins:install',async(_e,cfg={})=>{
 const {folder}=assertPaperServer(cfg.folder);
 const id=String(cfg.projectId||'');if(!/^[A-Za-z0-9_-]{3,80}$/.test(id))throw new Error('Некорректный ID плагина.');
 const versions=await getJson('https://api.modrinth.com/v2/project/'+id+'/version');
 const match=versions.find(v=>(!cfg.version||v.game_versions.includes(cfg.version))&&Array.isArray(v.loaders)&&v.loaders.some(x=>['paper','bukkit','spigot'].includes(String(x).toLowerCase())));
 if(!match||!match.files?.length)throw new Error('Для этой версии Minecraft нет совместимого Paper-плагина.');
 const file=match.files.find(x=>x.primary)||match.files[0],filename=path.basename(file.filename).replace(/[^A-Za-z0-9._-]/g,'_');
 if(path.extname(filename).toLowerCase()!=='.jar')throw new Error('Modrinth вернул файл, который не является JAR-плагином.');
 const dir=path.join(folder,'plugins');await fsp.mkdir(dir,{recursive:true});
 const dest=path.join(dir,filename),temp=dest+'.download';await fsp.rm(temp,{force:true});
 try{await download(file.url,temp);const stat=await fsp.stat(temp);if(stat.size<1024)throw new Error('Файл плагина скачался неполностью.');const fd=await fsp.open(temp,'r');try{const head=Buffer.alloc(4);await fd.read(head,0,4,0);if(head[0]!==0x50||head[1]!==0x4b)throw new Error('Скачанный файл не является JAR-архивом.');}finally{await fd.close();}await fsp.rm(dest,{force:true});await fsp.rename(temp,dest);}catch(error){await fsp.rm(temp,{force:true});throw error;}
 return{filename,folder:dir,version:match.version_number};
});
ipcMain.handle('server:plugins:addLocal',async(_e,folder)=>{
 const {folder:root}=assertPaperServer(folder);
 const result=await dialog.showOpenDialog({properties:['openFile','multiSelections'],filters:[{name:'Paper plugins',extensions:['jar']}]});
 if(result.canceled)return{cancelled:true,files:[]};
 const dir=path.join(root,'plugins');await fsp.mkdir(dir,{recursive:true});const files=[];
 for(const source of result.filePaths){const filename=path.basename(source);const dest=path.join(dir,filename);await fsp.copyFile(source,dest);files.push(filename);}
 return{cancelled:false,files};
});
ipcMain.handle('server:plugins:list',async(_e,folder)=>{
 const {folder:root}=assertPaperServer(folder),dir=path.join(root,'plugins');await fsp.mkdir(dir,{recursive:true});
 const entries=await fsp.readdir(dir,{withFileTypes:true}),items=[];
 for(const entry of entries){if(!entry.isFile()||path.extname(entry.name).toLowerCase()!=='.jar')continue;const stat=await fsp.stat(path.join(dir,entry.name));items.push({name:entry.name,size:stat.size});}
 return items;
});
ipcMain.handle('server:plugins:delete',async(_e,cfg={})=>{
 const {folder}=assertPaperServer(cfg.folder),name=path.basename(String(cfg.filename||''));
 if(!name||name!==cfg.filename||path.extname(name).toLowerCase()!=='.jar')throw new Error('Недопустимое имя JAR-файла.');
 const target=path.join(folder,'plugins',name);const stat=await fsp.lstat(target);
 if(!stat.isFile()||stat.isSymbolicLink())throw new Error('Файл плагина не найден.');
 await fsp.unlink(target);return{deleted:true};
});
ipcMain.handle('server:plugins:files',async(_e,folder)=>{
 const {folder:root}=assertPaperServer(folder),base=path.join(root,'plugins');await fsp.mkdir(base,{recursive:true});
 const output=[];async function walk(dir,depth){if(depth>4||output.length>=300)return;for(const entry of await fsp.readdir(dir,{withFileTypes:true})){const full=path.join(dir,entry.name),rel=path.relative(base,full).split(path.sep).join('/');if(entry.isSymbolicLink())continue;if(entry.isDirectory())await walk(full,depth+1);else if(entry.isFile()){try{const safe=safePluginFile(root,rel),stat=await fsp.stat(safe);if(stat.size<=1024*1024)output.push({path:rel,size:stat.size});}catch{}}}}
 await walk(base,0);return output.sort((a,b)=>a.path.localeCompare(b.path));
});
ipcMain.handle('server:plugins:readFile',async(_e,cfg={})=>{
 const full=safePluginFile(cfg.folder,cfg.relative),stat=await fsp.lstat(full);
 if(!stat.isFile()||stat.isSymbolicLink()||stat.size>1024*1024)throw new Error('Файл отсутствует, небезопасен или превышает 1 МБ.');
 return{path:String(cfg.relative),content:await fsp.readFile(full,'utf8')};
});
ipcMain.handle('server:plugins:writeFile',async(_e,cfg={})=>{
 const full=safePluginFile(cfg.folder,cfg.relative),content=String(cfg.content??'');
 if(Buffer.byteLength(content,'utf8')>1024*1024)throw new Error('Размер конфига не должен превышать 1 МБ.');
 const stat=await fsp.lstat(full);if(!stat.isFile()||stat.isSymbolicLink())throw new Error('Файл конфигурации не найден.');
 await fsp.writeFile(full,content,'utf8');return{saved:true,path:String(cfg.relative)};
});

ipcMain.handle('server:getConnectionInfo',async()=>{
 const lan=[];for(const entries of Object.values(os.networkInterfaces()))for(const entry of entries||[]){const ipv4=entry.family==='IPv4'||entry.family===4;if(ipv4&&!entry.internal&&!entry.address.startsWith('169.254.'))lan.push(entry.address);}
 return{local:'127.0.0.1:'+serverPort,lan:[...new Set(lan)].map(address=>address+':'+serverPort),port:serverPort};
});
ipcMain.handle('server:acceptEula',async(_e,folder)=>{
 if(!isInsideServerRoot(folder))throw new Error('Недопустимая папка сервера.');
 const root=path.resolve(folder);if(!fs.existsSync(path.join(root,'server.jar')))throw new Error('Сначала создай сервер.');
 await fsp.writeFile(path.join(root,'eula.txt'),'eula=true\r\n','utf8');return true;
});
ipcMain.handle('server:start',async(_e,cfg={})=>{
 if(serverProcess||serverStarting)throw new Error('Сервер уже запущен или запускается.');
 const folder=path.resolve(String(cfg.folder||''));if(!isInsideServerRoot(folder))throw new Error('Папка сервера находится вне каталога NovaLauncher.');
 const jar=path.join(folder,'server.jar'),eulaFile=path.join(folder,'eula.txt');
 if(!fs.existsSync(jar))throw new Error('server.jar не найден. Создай сервер заново.');
 if(!fs.existsSync(eulaFile)||!/^\s*eula=true\s*$/mi.test(await fsp.readFile(eulaFile,'utf8')))throw new Error('Перед запуском необходимо принять Minecraft EULA.');
 const version=(await fsp.readFile(path.join(folder,'server-version.txt'),'utf8').catch(()=> '1.21.11')).trim()||'1.21.11';
 const ram=Number(cfg.ram??4);if(![2,3,4,6,8,10,12,16].includes(ram))throw new Error('Выбери допустимый объём RAM.');
 const properties=await fsp.readFile(path.join(folder,'server.properties'),'utf8').catch(()=> '');
 const portMatch=properties.match(/^server-port=(\d+)$/m);serverPort=validateServerPort(portMatch?portMatch[1]:25565);
 serverStarting=true;send('server:state',{running:false,starting:true});
 try{
  const {RuntimeManager,getJavaComponent}=require('node-launcher-kit'),manager=new RuntimeManager(path.join(mcDir(),'java'));
  manager.on('progress',progress=>send('server:log','Подготовка Java: '+JSON.stringify(progress)+'\n'));
  send('server:log','Подготавливаем Java для Minecraft '+version+'…\n');
  const java=await manager.use(await getJavaComponent(version));if(!java)throw new Error('Не удалось получить путь к Java.');
  const child=spawn(java,['-Xms'+ram+'G','-Xmx'+ram+'G','-jar','server.jar','nogui'],{cwd:folder,windowsHide:true,stdio:['pipe','pipe','pipe']});
  serverProcess=child;serverLog=[];
  const onData=data=>{const chunk=data.toString();serverLog.push(chunk);if(serverLog.length>300)serverLog.splice(0,serverLog.length-300);send('server:log',chunk);};
  child.stdout.on('data',onData);child.stderr.on('data',onData);
  child.on('close',(code,signal)=>{if(serverProcess===child)serverProcess=null;serverStarting=false;send('server:state',{running:false,code,signal});});
  await new Promise((resolve,reject)=>{
   const onSpawn=()=>{child.removeListener('error',onError);serverStarting=false;send('server:state',{running:true,port:serverPort});resolve();};
   const onError=error=>{child.removeListener('spawn',onSpawn);if(serverProcess===child)serverProcess=null;serverStarting=false;send('server:state',{running:false,error:error.message});reject(new Error('Не удалось запустить Java: '+error.message));};
   child.once('spawn',onSpawn);child.once('error',onError);
  });
  return{started:true,port:serverPort,java};
 }catch(error){serverStarting=false;if(serverProcess&&serverProcess.exitCode!==null)serverProcess=null;send('server:state',{running:false,error:error.message});throw error;}
});
ipcMain.handle('server:stop',async()=>{
 const child=serverProcess;if(!child)return{running:false};
 if(child.stdin?.writable){try{child.stdin.write('stop\n');}catch{child.kill();}}else child.kill();
 const timer=setTimeout(()=>{if(serverProcess===child&&child.exitCode===null&&child.signalCode===null)child.kill();},10000);
 child.once('close',()=>clearTimeout(timer));return{stopping:true};
});
ipcMain.handle('server:command',async(_e,command)=>{
 if(!serverProcess||!serverProcess.stdin?.writable)throw new Error('Сервер не запущен.');
 const safe=String(command??'').replace(/[\r\n]/g,'').trim().slice(0,200);if(!safe)throw new Error('Введите команду.');
 serverProcess.stdin.write(safe+'\n');return{sent:true};
});

// --- NovaLauncher Minecraft Java runtime (offline profile) ---
let gameProcess = null;
function getText(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {headers:{'User-Agent':'NovaLauncher/0.6.0 (https://github.com/kym0n4/nova)'}}, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) return getText(res.headers.location).then(resolve,reject);
      if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} while reading loader metadata`));
      let data=''; res.setEncoding('utf8'); res.on('data', d => data += d); res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}
async function resolveModloader(gameVersion, selected) {
  if (!selected || selected === 'vanilla') return undefined;
  if (selected === 'optifine' || selected === 'forgeoptifine') {
    throw new Error('Автоматическая установка OptiFine пока не поддерживается. Vanilla, Forge, Fabric и NeoForge доступны отдельно.');
  }
  if (selected === 'fabric') {
    const versions = await getJson(`https://meta.fabricmc.net/v2/versions/loader/${encodeURIComponent(gameVersion)}`);
    const chosen = versions.find(item => item.loader?.stable) || versions[0];
    if (!chosen?.loader?.version) throw new Error('Для этой версии Minecraft не найден Fabric Loader.');
    return { name: 'fabric', version: chosen.loader.version };
  }
  if (selected === 'forge') {
    const xml = await getText('https://maven.minecraftforge.net/net/minecraftforge/forge/maven-metadata.xml');
    const matches = [...xml.matchAll(/<version>([^<]+)<\/version>/g)].map(m => m[1]).filter(v => v.startsWith(gameVersion + '-'));
    const latest = matches[matches.length - 1];
    if (!latest) throw new Error('Для этой версии Minecraft не найден Forge.');
    return { name: 'forge', version: latest.slice(gameVersion.length + 1) };
  }
  if (selected === 'neoforge') {
    const xml = await getText('https://maven.neoforged.net/releases/net/neoforged/neoforge/maven-metadata.xml');
    const parts = gameVersion.split('.');
    const prefix = parts.length >= 3 ? `${parts[1]}.${parts[2]}.` : `${parts[1]}.`;
    const matches = [...xml.matchAll(/<version>([^<]+)<\/version>/g)].map(m => m[1]).filter(v => v.startsWith(prefix));
    const latest = matches[matches.length - 1];
    if (!latest) throw new Error('Для этой версии Minecraft не найден NeoForge.');
    return { name: 'neoforge', version: latest };
  }
  throw new Error('Неизвестный загрузчик модов.');
}
function requiredJavaMajor(version) {
  const parts = version.split('.').map(Number);
  if (parts[1] >= 20 && (parts[1] > 20 || (parts[1] === 20 && (parts[2] || 0) >= 5))) return 21;
  if (parts[1] >= 18) return 17;
  if (parts[1] === 17) return 16;
  return 8;
}
function findCompatibleSystemJava(version) {
  const result = spawnSync('java', ['-version'], { encoding: 'utf8', windowsHide: true });
  if (result.error || result.status !== 0) return null;
  const output = String(result.stderr || result.stdout || '');
  const match = output.match(/version "([^"]+)"/i);
  if (!match) return null;
  const raw = match[1];
  const major = raw.startsWith('1.') ? Number(raw.split('.')[1]) : Number(raw.split('.')[0]);
  return Number.isFinite(major) && major >= requiredJavaMajor(version) ? 'java' : null;
}
function parseMinecraftServerAddress(value){
  const raw=String(value||'').trim();
  if(!raw||raw.length>253)throw new Error('Укажи корректный адрес сервера.');
  let host=raw,port=null;
  const colon=raw.lastIndexOf(':');
  if(colon>0&&raw.indexOf(':')===colon){
    host=raw.slice(0,colon);
    const parsed=Number(raw.slice(colon+1));
    if(!Number.isInteger(parsed)||parsed<1||parsed>65535)throw new Error('Порт сервера должен быть от 1 до 65535.');
    port=parsed;
  }
  const labels=host.split('.');
  const valid=labels.length>0&&labels.every(part=>part.length>=1&&part.length<=63&&/^[A-Za-z0-9-]+$/.test(part)&&!part.startsWith('-')&&!part.endsWith('-'));
  if(!valid)throw new Error('Адрес должен быть доменом или IPv4, например nova.mc или 192.168.1.10:25565.');
  return {host,port};
}
async function createOfflineGame(cfg) {
  const nickname = String(cfg.nickname || '').trim();
  const version = String(cfg.version || '').trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(nickname)) throw new Error('Ник должен содержать 3–16 латинских букв, цифр или _.');
  if (!/^\d+\.\d+(?:\.\d+)?$/.test(version)) throw new Error('Выбери корректную версию Minecraft.');
  const { Instance, offlineAuth, RuntimeManager, getJavaComponent } = require('node-launcher-kit');
  const root = mcDir();
  let javaExecutable = findCompatibleSystemJava(version);
  if (javaExecutable) {
    send('game:progress', { stage: 'java', message: 'Найдена подходящая Java в системе — повторная загрузка не нужна.' });
  } else {
    send('game:progress', { stage: 'java', message: 'Подходящая Java не найдена. Загружаем нужную версию…' });
    const runtimeManager = new RuntimeManager(path.join(root, 'java'));
    runtimeManager.on('progress', progress => send('game:progress', { stage: 'java', progress }));
    javaExecutable = await runtimeManager.use(await getJavaComponent(version));
  }
  const modloader = await resolveModloader(version, cfg.loader || 'vanilla');
  const serverTarget = cfg.serverAddress ? parseMinecraftServerAddress(cfg.serverAddress) : null;
  const instance = new Instance({
    version,
    auth: offlineAuth(nickname),
    paths: { root, instance: path.join(root, 'instances', 'NovaLauncher', modloader ? `${version}-${modloader.name}-${modloader.version}` : version) },
    javaExecutable,
    ...(serverTarget ? { args: { game: ['--server',serverTarget.host,...(serverTarget.port?['--port',String(serverTarget.port)]:[])].join(' ') } } : {}),
    ...(modloader ? { modloader } : {})
  });
  instance.on('progress', (type, done, total, doneSize, totalSize) => send('game:progress', { stage: type, done, total, doneSize, totalSize }));
  instance.on('log', (step, message) => send('game:log', { step, message: String(message) }));
  return instance;
}
ipcMain.handle('game:install', async (_e, cfg) => {
  const instance = await createOfflineGame(cfg);
  send('game:progress', { stage: 'install', message: 'Подготавливаем файлы Minecraft…' });
  await instance.install();
  send('game:progress', { stage: 'done', message: 'Minecraft установлен и готов к запуску.' });
  return { installed: true, version: String(cfg.version), folder: path.join(mcDir(), 'instances', 'NovaLauncher', String(cfg.version)) };
});
ipcMain.handle('game:launch', async (_e, cfg) => {
  if (gameProcess && !gameProcess.killed) throw new Error('Minecraft уже запущен.');
  const instance = await createOfflineGame(cfg);
  send('game:progress', { stage: 'install', message: 'Проверяем и докачиваем файлы игры…' });
  await instance.install();
  send('game:progress', { stage: 'launch', message: 'Запускаем Minecraft Java Edition…' });
  gameProcess = await instance.launch();
  gameProcess.stdout?.on('data', data => send('game:log', { step: 'stdout', message: data.toString() }));
  gameProcess.stderr?.on('data', data => send('game:log', { step: 'stderr', message: data.toString() }));
  gameProcess.once('close', code => {
    send('game:state', { running: false, code });
    gameProcess = null;
  });
  gameProcess.once('error', error => {
    send('game:log', { step: 'launch', message: `Не удалось запустить Minecraft: ${error.message}` });
    send('game:state', { running: false, error: error.message });
    gameProcess = null;
  });
  send('game:state', { running: true });
  // Оставляем NovaLauncher открытым во время игры. Minecraft получает фокус при запуске,
  // Клавиша меню обрабатывается Fabric-модом внутри игрового окна.
  return { started: true };
});
ipcMain.handle('game:stop', async () => {
  if (gameProcess && !gameProcess.killed) gameProcess.kill();
  gameProcess = null;
  send('game:state', { running: false });
  return { stopped: true };
});
