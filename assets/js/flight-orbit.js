/* An independent intro: the live globe and the live letters dock into the page. */
(() => {
 'use strict';
 const root=document.documentElement, scene=document.querySelector('#scene'), home=document.querySelector('#home');
 const word=document.querySelector('.word'), letters=[...word.querySelectorAll('.orbit-glyph')];
 const hud=document.querySelector('.orbit-hud'), count=hud.querySelector('output'), canvas=scene.querySelector('canvas');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches||location.hash||!CSS.supports('height','1svh')||!CSS.supports('selector(:has(:target))'))return;
 const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, mix=(a,b,p)=>a+(b-a)*p;
 let geometry, frame, start=performance.now(), running=true;
 function measure(){
  scene.style.transform='';letters.forEach(el=>el.style.transform='');
  const hr=home.getBoundingClientRect(), wr=word.getBoundingClientRect(), sr=scene.getBoundingClientRect();
  const cx=hr.left+hr.width/2,cy=hr.top+hr.height/2;
  const diameter=Math.min(hr.width*.59,hr.height*.45,440);
  const font=Math.min(42,Math.max(22,hr.width*.072));
  const radius=diameter/2+font*.78;
  const finalFont=parseFloat(getComputedStyle(word).fontSize);
  geometry={cx,cy,dx:cx-(sr.left+sr.width/2),dy:cy-(sr.top+sr.height/2),s:diameter/(.61*sr.width),radius,font,finalFont,
   positions:letters.map(el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})};
  hud.style.setProperty('--orbit-diameter',(diameter+font*.52)+'px');
  hud.style.setProperty('--orbit-caption',Math.min(hr.height-24,hr.height/2+radius+font*1.25)+'px');
 }
 function finish(){
  if(!running)return;running=false;cancelAnimationFrame(frame);
  scene.style.transform='';scene.style.opacity='';canvas.style.clipPath='';canvas.style.opacity='';
  letters.forEach(el=>{el.style.transform='';el.style.opacity=''});
  hud.style.opacity='';root.classList.remove('orbit-running');
  window.removeEventListener('resize',measure); reduced.removeEventListener('change',finish);
 }
 function step(now){
  if(!running)return;
  const t=now-start, load=clamp(t/3000), assemble=smooth(t/1750), dock=smooth((t-3100)/1570), orbit=smooth(t/3000);
  const g=geometry;
  scene.style.transform='translate(-50%,-50%) translate('+mix(g.dx,0,dock)+'px,'+mix(g.dy,0,dock)+'px) scale('+mix(g.s*(.80+.20*assemble),1,dock)+')';
  scene.style.opacity=String(mix(.08,1,smooth(t/850)));
  // The actual rendered globe emerges from its centre as the orbit ring loads.
  canvas.style.clipPath=t<3000?'circle('+mix(0,72,smooth(t/2350))+'% at 50% 50%)':'';
  hud.style.setProperty('--orbit-progress',(load*100)+'%');count.value=Math.round(load*100)+'%';
  hud.style.opacity=String(smooth(t/350)*(1-smooth((t-2950)/360)));
  const halfArc=.98, rotation=-2*Math.PI*(1-orbit);
  letters.forEach((el,i)=>{
   const a=rotation+mix(-halfArc,halfArc,i/(letters.length-1));
   const radius=g.radius*mix(.88,1,assemble);
   const x=g.cx+Math.sin(a)*radius, y=g.cy-Math.cos(a)*radius;
   const [fx,fy]=g.positions[i];
   // Normalize the final orbit angle so the type straightens instead of spinning back.
   const angle=t<3100?a:mix(-halfArc,halfArc,i/(letters.length-1));
   el.style.transform='translate('+mix(x-fx,0,dock)+'px,'+mix(y-fy,0,dock)+'px) rotate('+mix(angle,0,dock)+'rad) scale('+mix(g.font/g.finalFont,1,dock)+')';
   el.style.opacity=String(smooth((t-180-i*65)/550));
  });
  if(t>=4750)finish();else frame=requestAnimationFrame(step);
 }
 measure();root.classList.add('orbit-running');window.addEventListener('resize',measure);reduced.addEventListener('change',finish);step(start);
})();
