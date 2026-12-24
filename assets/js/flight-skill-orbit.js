/* Independent skill-card orbit: same tilted plane as the intro's Saturn ring. */
(() => {
 'use strict';
 const scene=document.querySelector('#scene'),home=document.querySelector('#home');
 if(!scene||!home)return;
 const cards=[...scene.querySelectorAll('.tile')];
 if(!cards.length)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement;
 const TAU=Math.PI*2, tilt=-19*Math.PI/180,ct=Math.cos(tilt),st=Math.sin(tilt);
 const initial=[Math.PI*.91,Math.PI*.41,Math.PI*1.91,Math.PI*1.41];
 const tracks=['back','front'].map(side=>{
  const el=document.createElement('div');el.className='skill-orbit-track '+side;
  el.setAttribute('aria-hidden','true');scene.appendChild(el);return el
 });
 let phase=0,rx=0,ry=0,frame=0,last=0,visible=true,reveal=0;
 function measure(){
  const side=scene.clientWidth;
  if(!side)return;
  // Keep the complete cards inside the viewport, even on narrow phones.
  const safe=Math.min(scene.offsetLeft,home.clientWidth-scene.offsetLeft);
  const half=Math.max(...cards.map(el=>el.offsetWidth))*.53;
  rx=Math.max(side*.15,Math.min(side*.405,safe-half-6));
  ry=rx*.40;
  scene.style.setProperty('--skill-ring-w',rx*2+'px');
  scene.style.setProperty('--skill-ring-h',ry*2+'px');
  draw()
 }
 function draw(){
  if(!rx)return;
  const alpha=motion.matches?1:reveal;
  cards.forEach((el,i)=>{
   const a=phase+initial[i],depth=Math.sin(a),xx=Math.cos(a)*rx,yy=depth*ry;
   const x=xx*ct-yy*st,y=xx*st+yy*ct;
   const scale=.83+.16*depth,turn=Math.cos(a)*27,roll=-Math.cos(a)*5;
   el.style.transform='translate(calc(-50% + '+x.toFixed(2)+'px),calc(-50% + '+y.toFixed(2)+'px)) perspective(650px) rotateY('+turn.toFixed(2)+'deg) rotateZ('+roll.toFixed(2)+'deg) scale('+scale.toFixed(3)+')';
   // Cards naturally disappear behind the opaque globe on the rear arc.
   el.style.zIndex=depth>=0?String(6+Math.round(depth*12)):'2';
   el.style.opacity=String(alpha*(.78+.22*Math.max(0,depth)));
  });
  for(const el of tracks)el.style.opacity=String(alpha)
 }
 function tick(now){
  frame=0;
  if(!visible||document.hidden||motion.matches||root.classList.contains('orbit-running')){last=0;return}
  const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
  phase=(phase+dt*TAU/25)%TAU;reveal=Math.min(1,reveal+dt*1.7);
  draw();frame=requestAnimationFrame(tick)
 }
 function sync(){
  if(motion.matches){reveal=1;draw()}
  if(!visible||document.hidden||motion.matches||root.classList.contains('orbit-running')){
   if(frame)cancelAnimationFrame(frame);frame=0;last=0;return
  }
  if(!frame){last=0;frame=requestAnimationFrame(tick)}
 }
 scene.classList.add('skill-orbit-ready');
 measure();
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:0});
 observer.observe(home);
 new ResizeObserver(measure).observe(scene);
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
 motion.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 sync();
})();
