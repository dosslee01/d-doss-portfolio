/* A scripted geographic search: scan the globe, locate Malaysia, extract the particles, then dock the live wordmark. */
(() => {
 'use strict';
 const root=document.documentElement, scene=document.querySelector('#scene'), home=document.querySelector('#home');
 const word=document.querySelector('.word'), letters=[...word.querySelectorAll('.orbit-glyph')];
 const hud=document.querySelector('.orbit-hud'), label=document.querySelector('#location-label'), canvas=scene.querySelector('canvas');
 const particleCanvas=document.querySelector('.orbit-particles'), pc=particleCanvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches||location.hash||!CSS.supports('height','1svh')||!CSS.supports('selector(:has(:target))'))return;
 const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, mix=(a,b,p)=>a+(b-a)*p;
 const ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)};
 let geometry, frame, start=performance.now(), running=true, particles=[];
 const hash=n=>{const x=Math.sin(n*127.1+98.13)*43758.5453123;return x-Math.floor(x)};
 function sampleWord(hr,wr,font){
  const pad=Math.ceil(font*.14), off=document.createElement('canvas');
  off.width=Math.ceil(wr.width+pad*2);off.height=Math.ceil(wr.height+pad*2);
  const sc=off.getContext('2d',{willReadFrequently:true}), style=getComputedStyle(word);
  sc.font=style.fontWeight+' '+font+'px '+style.fontFamily;sc.fillStyle='white';sc.textBaseline='alphabetic';
  letters.forEach(el=>{
   const glyph=el.textContent, r=el.getBoundingClientRect();
   // Measure the real CSS text baseline so particles match the live glyph exactly.
   const marker=document.createElement('i');marker.style.cssText='display:inline-block;width:0;height:0;padding:0;margin:0;border:0;vertical-align:baseline;letter-spacing:0';
   el.appendChild(marker);const baseline=marker.getBoundingClientRect().top;marker.remove();
   sc.fillText(glyph,r.left-wr.left+pad,baseline-wr.top+pad);
  });
  const data=sc.getImageData(0,0,off.width,off.height).data, step=Math.max(2.1,font/39);
  const points=[];
  for(let y=step/2;y<off.height;y+=step)for(let x=step/2;x<off.width;x+=step){
   if(data[(Math.floor(y)*off.width+Math.floor(x))*4+3]<155)continue;
   points.push({x:wr.left-hr.left+x-pad,y:wr.top-hr.top+y-pad,u:clamp((x-pad)/wr.width),v:(y-pad)/Math.max(1,wr.height)-.5});
  }
  return points.map((p,i)=>({...p,a:hash(i+3)*Math.PI*2-Math.PI,r:hash(i+71),j:hash(i+159),size:hash(i+330),step}));
 }
 function measure(){
  scene.style.transform='';letters.forEach(el=>el.style.transform='');
  const hr=home.getBoundingClientRect(), wr=word.getBoundingClientRect(), sr=scene.getBoundingClientRect();
  const cx=hr.left+hr.width/2,cy=hr.top+hr.height/2;
  const diameter=Math.min(hr.width*.77,hr.height*.57,520);
  const font=Math.min(42,Math.max(22,hr.width*.072));
  const radius=diameter/2+font*.78;
  const rx=Math.min(hr.width*.40,diameter*.74+font*.16),ry=rx*.40;
  const finalFont=parseFloat(getComputedStyle(word).fontSize);
  geometry={cx,cy,left:hr.left,top:hr.top,w:hr.width,h:hr.height,dx:cx-(sr.left+sr.width/2),dy:cy-(sr.top+sr.height/2),s:diameter/(.61*sr.width),radius,rx,ry,diameter,font,finalFont,color:getComputedStyle(word).color,wordX:wr.left-hr.left+wr.width/2,wordY:wr.top-hr.top+wr.height/2,stageScale:Math.min(.90,diameter*.97/wr.width),
   positions:letters.map(el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})};
  const dpr=Math.min(devicePixelRatio||1,2);
  particleCanvas.width=Math.round(hr.width*dpr);particleCanvas.height=Math.round(hr.height*dpr);pc.setTransform(dpr,0,0,dpr,0,0);
  particles=sampleWord(hr,wr,finalFont);
  home.style.setProperty('--orbit-diameter',(rx*2)+'px');
  hud.style.setProperty('--orbit-caption',Math.min(hr.height-36,hr.height/2+diameter/2+36)+'px');
 }
 function finish(){
  if(!running)return;running=false;cancelAnimationFrame(frame);
  scene.style.transform='';scene.style.opacity='';canvas.style.clipPath='';canvas.style.opacity='';
  letters.forEach(el=>{el.style.transform='';el.style.opacity=''});
  resumeAt=performance.now()+2200;pc.clearRect(0,0,geometry.w,geometry.h);hud.style.opacity='';home.style.removeProperty('--orbit-ring-opacity');root.classList.remove('orbit-running');
  window.removeEventListener('resize',measure); reduced.removeEventListener('change',finish);
 }
 // The centre of Peninsular Malaysia (approximate), not a visitor location.
 const targetLon=101.7,targetLat=4.2;
 function sweep(g,t,focus){
  const x=g.w/2,y=g.h/2,r=g.diameter/2,fade=smooth(t/550)*(1-ease((t-3400)/630));
  if(fade<=.001)return;
  const lock=ease((t-2640)/420);
  const c=pc;c.save();c.globalAlpha=fade;
  // A restrained scanning line moves across the rendered globe.
  if(t<2850){
   c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();
   const sy=y-r+(Math.sin(t/450-Math.PI/2)+1)*r;
   const gradient=c.createLinearGradient(0,sy-18,0,sy+18);
   gradient.addColorStop(0,'#ffffff00');gradient.addColorStop(.49,'#ffffff10');gradient.addColorStop(.5,'#ffffff46');gradient.addColorStop(1,'#ffffff00');
   c.fillStyle=gradient;c.fillRect(x-r,sy-18,r*2,36);c.restore();
  }
  c.strokeStyle='rgba(255,255,255,'+mix(.28,.88,lock)+')';c.lineWidth=1;
  const size=mix(34,20,lock);
  for(let k=0;k<4;k++){
   const a=k*Math.PI/2;
   c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(size,-9);c.lineTo(size,9);c.stroke();c.restore()
  }
  if(lock>0){
   c.beginPath();c.arc(x,y,8+lock*4,0,Math.PI*2);c.stroke();
   const pulse=clamp((t-2680)/1020);
   c.strokeStyle='rgba(255,255,255,'+(.7*(1-pulse))+')';c.beginPath();c.arc(x,y,12+pulse*43,0,Math.PI*2);c.stroke();
   c.fillStyle='#fff';c.beginPath();c.arc(x,y,2.5+lock*1.5,0,Math.PI*2);c.fill();
  }
  c.restore()
 }
 function step(now){
  if(!running)return;
  const t=now-start,g=geometry;
  const search=ease((t-150)/2550),load=clamp(t/2700),found=t>=2700;
  const assemble=ease(t/850),dock=ease((t-4130)/1910),solid=ease((t-5790)/720);
  // Rotate the actual globe, ending exactly on the chosen Malaysia coordinates.
  angle=mix(-119,targetLon,search);tilt=mix(17,targetLat,search);
  resumeAt=now+2200;speed=0;
  scene.style.transform='translate(-50%,-50%) translate('+mix(g.dx,0,dock)+'px,'+mix(g.dy,0,dock)+'px) scale('+mix(g.s*(.80+.20*assemble),1,dock)+')';
  scene.style.opacity=String(mix(.06,1,smooth(t/700)));
  canvas.style.clipPath=t<950?'circle('+mix(0,74,ease(t/950))+'% at 50% 50%)':'';
  home.style.setProperty('--orbit-progress',(load*100)+'%');
  if(found&&!hud.classList.contains('found')){hud.classList.add('found');label.textContent='Malaysia located'}
  hud.style.opacity=String(smooth(t/400)*(1-ease((t-3450)/550)));
  pc.clearRect(0,0,g.w,g.h);sweep(g,t,search);
  pc.fillStyle=g.color;
  const ox=g.w/2,oy=g.h/2,stageY=oy+g.diameter*.30;
  const dotRadius=Math.max(.85,Math.min(1.8,g.finalFont/100));
  // Dots leave the actual point of lock, assembling in the air into a readable name.
  // Each particle has a short curved path and a tiny stagger, never a teleport.
  particles.forEach(p=>{
   const local=t-2930-p.j*280-p.u*90;
   if(local<=0)return;
   const pull=ease(local/1110),lift=ease(local/280);
   const sx=ox+(p.x-g.wordX)*g.stageScale,sy=stageY+(p.y-g.wordY)*g.stageScale;
   const spread=Math.sin(Math.PI*pull),phase=p.a+pull*1.9;
   const x=mix(ox,sx,pull)+Math.cos(phase)*g.diameter*.095*spread;
   const y=mix(oy,sy,pull)+Math.sin(phase)*g.diameter*.12*spread-g.diameter*.10*spread;
   // The dotted name travels as a coherent object into its real layout coordinates.
   const travel=ease((t-4150)/1790);
   const px=mix(x,p.x,travel),py=mix(y,p.y,travel)-Math.sin(Math.PI*travel)*g.h*.036;
   const merge=ease((t-5640)/500);
   const opacity=lift*(1-solid)*mix(.74,.98,pull);
   if(opacity<.015)return;
   const r=mix(dotRadius*mix(.64+p.size*.56,1.05,pull),p.step*.70,merge);
   pc.globalAlpha=opacity;pc.beginPath();pc.arc(px,py,r,0,Math.PI*2);pc.fill();
  });
  pc.globalAlpha=1;
  letters.forEach(el=>{el.style.transform='';el.style.opacity=String(solid)});
  if(t>=6530)finish();else frame=requestAnimationFrame(step);
 }
 measure();root.classList.add('orbit-running');window.addEventListener('resize',measure);reduced.addEventListener('change',finish);step(start);
})();

