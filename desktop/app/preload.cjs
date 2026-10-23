const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('readerWindow',Object.freeze({minimize:()=>ipcRenderer.send('reader:minimize'),maximize:()=>ipcRenderer.send('reader:maximize'),close:()=>ipcRenderer.send('reader:close')}));
