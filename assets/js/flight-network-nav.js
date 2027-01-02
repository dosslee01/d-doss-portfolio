/* Isolated enhancements for the Titanium preview. */
(() => {
 'use strict';
 const root=document.documentElement, sections=[...document.querySelectorAll('main>section')];
 const names=sections.map(section=>document.querySelector('#menu a[href=\"#'+section.id+'\"]')?.textContent||section.id);
 const menu=[...document.querySelectorAll('#menu a')], side=[...document.querySelectorAll('aside a')];
 const title=document.querySelector('.ti-section-name');
 let frame=0,current=-1;
 function render(){
  frame=0;
  const max=Math.max(1,root.scrollHeight-innerHeight);
  root.style.setProperty('--ti-progress',String(Math.max(0,Math.min(1,scrollY/max))));
  const guide=innerHeight*.42;
  let index=0;
  sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=guide)index=i});
  if(index!==current){
   current=index;
   title.textContent=names[index];
   [...menu,...side].forEach(a=>{if(a.hash==='#'+sections[index].id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render)}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 schedule();
 const statusNodes=[...document.querySelectorAll('.ti-site-status')];
 const web=document.getElementById('service-web');
 function health(value,state){statusNodes.forEach(el=>{el.dataset.health=state;el.lastElementChild.textContent=value})}
 function fromLab(){
  const value=web.textContent;
  if(value==='Waiting')return;
  health(value==='Reachable'?'Site reachable':'Probe unsuccessful',value==='Reachable'?'ok':'failed');
 }
 new MutationObserver(fromLab).observe(web,{childList:true,characterData:true,subtree:true});
 // One initial real probe; subsequent header/footer status follows the Network Lab.
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
 fetch('/assets/network-probe.json?t='+Date.now(),{cache:'no-store',credentials:'omit',mode:'same-origin',redirect:'error',signal:controller.signal}).then(async r=>{
  const ok=r.ok&&(await r.json()).probe==='d-doss-network-lab';
  if(web.textContent==='Waiting')health(ok?'Site reachable':'Probe unsuccessful',ok?'ok':'failed');
 }).catch(()=>{if(web.textContent==='Waiting')health('Probe unsuccessful','failed')}).finally(()=>clearTimeout(timeout));
 function time(){
  const now=new Date();
  document.getElementById('ti-clock').textContent='Malaysia · '+now.toLocaleTimeString('en-GB',{timeZone:'Asia/Kuala_Lumpur',hour:'2-digit',minute:'2-digit'});
  document.getElementById('ti-year').textContent=now.toLocaleDateString('en-GB',{timeZone:'Asia/Kuala_Lumpur',year:'numeric'});
 }
 time();setInterval(time,15000);
})();
