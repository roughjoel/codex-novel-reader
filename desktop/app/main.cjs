const {app,BrowserWindow,Menu,protocol,ipcMain,session}=require('electron');
const path=require('node:path');
const {readFile}=require('node:fs/promises');
const {mkdirSync}=require('node:fs');
protocol.registerSchemesAsPrivileged([{scheme:'reader',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true,codeCache:true}}]);
// Keep the original profile so renaming preserves books, progress and notes.
const profile=path.join(app.getPath('appData'),'CodexNovelReader');
mkdirSync(profile,{recursive:true});
app.setPath('userData',profile);
app.setPath('sessionData',profile);
app.setName('ReadGPT');
let mainWindow;
const gotLock=app.requestSingleInstanceLock();
if(!gotLock)app.quit();
app.on('second-instance',()=>{if(mainWindow){if(mainWindow.isMinimized())mainWindow.restore();mainWindow.show();mainWindow.focus();}});
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff':'font/woff','.woff2':'font/woff2'};
const csp="default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self' blob: data:; connect-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-src 'none'";
function isTrusted(event){return event.sender===mainWindow?.webContents&&event.senderFrame?.url.startsWith('reader://app/');}
function createWindow(){
 mainWindow=new BrowserWindow({width:1100,height:900,minWidth:720,minHeight:600,show:false,frame:false,backgroundColor:'#f7f7f7',title:'ReadGPT',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,spellcheck:false}});
 Menu.setApplicationMenu(null);
 mainWindow.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 mainWindow.webContents.on('will-navigate',(event,url)=>{if(!url.startsWith('reader://app/'))event.preventDefault();});
 mainWindow.webContents.on('will-attach-webview',event=>event.preventDefault());
 mainWindow.once('ready-to-show',()=>mainWindow.show());
 mainWindow.webContents.on('did-finish-load',()=>console.log('READER_READY '+mainWindow.webContents.getURL()));
 mainWindow.webContents.on('did-fail-load',(_event,code,description,url)=>console.error('READER_LOAD_FAILED',code,description,url));
 mainWindow.webContents.on('console-message',(_event,details)=>{if(details?.level==='error')console.error('READER_RENDERER_ERROR',details.message);});
 mainWindow.webContents.on('render-process-gone',(_event,details)=>console.error('READER_RENDERER_EXIT',details.reason));
 mainWindow.on('closed',()=>{mainWindow=null;});
 mainWindow.loadURL('reader://app/');
}
app.whenReady().then(()=>{
 const root=path.join(__dirname,'dist');
 protocol.handle('reader',async request=>{
  try{
   const url=new URL(request.url);if(url.hostname!=='app')return new Response('Forbidden',{status:403});
   const filename=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
   if(!filename.startsWith(root+path.sep))return new Response('Forbidden',{status:403});
   const bytes=await readFile(filename);
   return new Response(bytes,{headers:{'Content-Type':types[path.extname(filename)]||'application/octet-stream','Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff'}});
  }catch{return new Response('Not found',{status:404});}
 });
 session.defaultSession.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));
 session.defaultSession.setPermissionCheckHandler(()=>false);
 // The application is fully local. Embedded book resources cannot make network requests.
 session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_details,callback)=>callback({cancel:true}));
 for(const [channel,handler] of Object.entries({minimize:()=>mainWindow.minimize(),maximize:()=>mainWindow.isMaximized()?mainWindow.unmaximize():mainWindow.maximize(),close:()=>mainWindow.close()}))ipcMain.on('reader:'+channel,event=>{if(isTrusted(event))handler();});
 createWindow();
 app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});
});
app.on('window-all-closed',()=>app.quit());
