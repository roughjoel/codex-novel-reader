const controls=document.querySelector('.window-controls');
controls.removeAttribute('aria-hidden');
controls.removeAttribute('inert');
for(const button of controls.querySelectorAll('[data-window-action]')){
 button.removeAttribute('tabindex');
 button.addEventListener('click',()=>window.readerWindow[button.dataset.windowAction]());
}
document.querySelector('.desktop-bar').addEventListener('dblclick',event=>{if(!event.target.closest('button'))window.readerWindow.maximize();});
