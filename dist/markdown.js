import {Marked} from './lib/marked.js';

const escapeHTML=text=>text.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const markdown=new Marked({gfm:true,breaks:true,renderer:{
 html:({text})=>escapeHTML(text),
 image:({text})=>escapeHTML(text)
}});
const allowed=new Set('p br hr h1 h2 h3 h4 h5 h6 strong em del blockquote ul ol li pre code a table thead tbody tr th td input'.split(' '));

// Rebuild Markdown output with a small DOM allowlist. User HTML remains literal text.
export function renderMarkdown(text){
 const parsed=new DOMParser().parseFromString(markdown.parse(text),'text/html');
 function clean(node){
  if(node.nodeType===Node.TEXT_NODE)return document.createTextNode(node.textContent);
  if(node.nodeType!==Node.ELEMENT_NODE)return document.createDocumentFragment();
  const tag=node.localName;
  if(!allowed.has(tag))return document.createTextNode(node.textContent);
  if(tag==='input'){
   if(node.getAttribute('type')!=='checkbox')return document.createDocumentFragment();
   const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.disabled=true;checkbox.checked=node.hasAttribute('checked');return checkbox;
  }
  const element=document.createElement(tag);
  if(tag==='a'){
   const href=node.getAttribute('href')||'';
   if(/^(https?:\/\/|mailto:)/i.test(href)&&!/[\u0000-\u0020\u007f]/.test(href)){
    element.setAttribute('href',href);element.target='_blank';element.rel='noopener noreferrer';
   }
   if(node.hasAttribute('title'))element.title=node.getAttribute('title');
  }
  if(tag==='ol'&&/^\d{1,9}$/.test(node.getAttribute('start')||''))element.start=Number(node.getAttribute('start'));
  if((tag==='th'||tag==='td')&&/^(left|center|right)$/.test(node.getAttribute('align')||''))element.style.textAlign=node.getAttribute('align');
  for(const child of node.childNodes)element.append(clean(child));
  if(tag==='table'){
   const wrap=document.createElement('div');wrap.className='reply-table';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Markdown 表格，可横向滚动');wrap.append(element);return wrap;
  }
  return element;
 }
 const fragment=document.createDocumentFragment();
 for(const child of parsed.body.childNodes)fragment.append(clean(child));
 return fragment;
}
