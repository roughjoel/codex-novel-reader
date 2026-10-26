import {mkdir,readFile,writeFile,cp,rename,stat,unlink} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createWriteStream,createReadStream} from 'node:fs';
import {Readable,Transform} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const cache=path.join(root,'.deps','electron');
const output=path.resolve(root,'..','ReadGPT');
await mkdir(cache,{recursive:true});
let locked;try{locked=JSON.parse(await readFile(path.join(root,'desktop','runtime-version.json'),'utf8'));}catch{}
let version=locked?.version;if(!version){const registry=await fetch('https://registry.npmjs.org/electron/latest');if(!registry.ok)throw Error('无法获取 Electron 发行信息');version=(await registry.json()).version;}
if(!/^\d+\.\d+\.\d+$/.test(version))throw Error('发行版本无效');
const zipName=`electron-v${version}-win32-x64.zip`;
const base=`https://github.com/electron/electron/releases/download/v${version}`;
const archive=path.join(cache,zipName);
let expected=locked?.sha256;if(!expected){const sums=await fetch(base+'/SHASUMS256.txt');if(!sums.ok)throw Error('无法获取官方校验值：'+sums.status);const line=(await sums.text()).split('\n').find(l=>l.trim().endsWith(zipName));if(!line)throw Error('未找到官方校验值');expected=line.trim().split(/\s+/)[0];}
let archiveExists=await stat(archive).then(()=>true).catch(()=>false);
if(!archiveExists){
 const response=await fetch(base+'/'+zipName);if(!response.ok)throw Error('运行时下载失败：'+response.status);
 const total=Number(response.headers.get('content-length'))||0;let downloaded=0,last=0;
 console.log(`下载官方 Electron ${version} Windows x64 运行时…`);
 const monitor=new Transform({transform(chunk,encoding,callback){downloaded+=chunk.length;const now=Date.now();if(now-last>8000){last=now;console.log(`已下载 ${(downloaded/1048576).toFixed(1)} MB${total?' / '+(total/1048576).toFixed(1)+' MB':''}`);}callback(null,chunk);}});
 await pipeline(Readable.fromWeb(response.body),monitor,createWriteStream(archive+'.partial'));
 await rename(archive+'.partial',archive);
}
const hash=createHash('sha256');for await(const chunk of createReadStream(archive))hash.update(chunk);if(hash.digest('hex')!==expected)throw Error('运行时 SHA-256 校验失败，请重新下载');
console.log('官方 SHA-256 校验通过，正在打包…');
await mkdir(output,{recursive:true});
execFileSync('tar',['-xf',archive,'-C',output]);
await cp(path.join(output,'electron.exe'),path.join(output,'ReadGPT.exe'));await unlink(path.join(output,'electron.exe'));
const appDir=path.join(output,'resources','app');
await cp(path.join(root,'desktop','app'),appDir,{recursive:true});
await cp(path.join(root,'dist'),path.join(appDir,'dist'),{recursive:true});
for(const filename of ['desktop-shell.js','desktop-shell.css'])await cp(path.join(root,'desktop','app',filename),path.join(appDir,'dist',filename));
const index=path.join(appDir,'dist','index.html');
let html=await readFile(index,'utf8');
html=html.replace('</head>','<link rel="stylesheet" href="./desktop-shell.css"></head>').replace('</body>','<script type="module" src="./desktop-shell.js"></script></body>');
await writeFile(index,html);
await writeFile(path.join(output,'使用说明.txt'),'ReadGPT · Windows 独立版\r\n\r\n双击“ReadGPT.exe”即可使用，无需浏览器、登录或启动服务。\r\n请保留整个文件夹，不能只移动 EXE。\r\n打开书籍：左上角“新聊天”、底部加号，或拖入 PDF / EPUB / TXT。\r\n目录可以整体收起、逐级折叠；阅读区可上下滚动。\r\n书籍、进度和笔记保存在本机应用数据中，与网页版各自独立。\r\n\r\n包含 Electron 与对应开源许可证，运行时版本：'+version+'\r\n');
await writeFile(path.join(root,'desktop','runtime-version.json'),JSON.stringify({version,sha256:expected,platform:'win32-x64'},null,2)+'\n');
console.log('DESKTOP_BUILT '+path.join(output,'ReadGPT.exe'));
