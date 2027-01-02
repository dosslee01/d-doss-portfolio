/* Set the chosen palette before the page paints; works with strict CSP. */
(() => {
 'use strict';
 const root=document.documentElement,key='d-doss-theme';
 let saved='dark';
 try{if(localStorage.getItem(key)==='light')saved='light'}catch{}
 root.dataset.theme=saved;
 function apply(theme,persist=true){
  const light=theme==='light';
  root.dataset.theme=light?'light':'dark';
  const button=document.getElementById('theme-toggle');
  if(button){
   const action=light?'Switch to dark mode':'Switch to light mode';
   button.setAttribute('aria-label',action);
   button.setAttribute('title',action);
   button.setAttribute('aria-pressed',String(light));
   button.querySelector('.theme-label').textContent=light?'Dark':'Light';
  }
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=light?'#f4f6f7':'#090a0c';
  if(persist)try{localStorage.setItem(key,light?'light':'dark')}catch{}
 }
 document.addEventListener('DOMContentLoaded',()=>{
  apply(root.dataset.theme,false);
  document.getElementById('theme-toggle')?.addEventListener('click',()=>apply(root.dataset.theme==='light'?'dark':'light'));
 });
 window.addEventListener('storage',e=>{if(e.key===key)apply(e.newValue==='light'?'light':'dark',false)});
})();
