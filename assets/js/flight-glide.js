/* An independent intro: the live globe and the live letters dock into the page. */
(() => {
 'use strict';
 const root=document.documentElement, scene=document.querySelector('#scene'), home=document.querySelector('.globe-stage');
 const word=document.querySelector('.word'), letters=[...word.querySelectorAll('.orbit-glyph')];
 const hud=document.querySelector('.orbit-hud'), count=hud.querySelector('output'), canvas=scene.querySelector('canvas');
 const particleCanvas=document.querySelector('.orbit-particles'), pc=particleCanvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // One native scroll track for the same globe, its skill cards and drag target.
 const track=home.parentElement,copy=home.querySelector('.glide-copy');
 const pose={x:0,y:0,scale:1};
 let dims,scrollFrame=0;
 function layout(){
  const w=home.clientWidth,h=home.clientHeight,side=scene.clientWidth;
  const phone=matchMedia('(max-width:760px) and (orientation:portrait), (max-width:540px)').matches;
  const opening=phone?Math.min(w*1.025,Math.max(210,(h-copy.offsetHeight-115)*1.3)):Math.min(w*.54,h*.97);
  const y=phone?Math.max(copy.offsetTop+copy.offsetHeight+opening*.33+12,h*.60):h*.53;
  dims={travel:track.offsetHeight-h,x:w*(phone ? .10 : .206),y:y-h*.5,scale:Math.min(1,opening/side),centerY:h*.035,phone};
  positionScene()
 }
 function positionScene(){
  scrollFrame=0;
  const d=dims,progress=d.travel>0?Math.min(1,Math.max(0,-track.getBoundingClientRect().top/d.travel)):0;
  const t=Math.min(1,progress/.84),k=t*t*(3-2*t);
  const fade=Math.min(1,progress/.54),opacity=1-fade*fade*(3-2*fade);
  pose.x=d.x*(1-k);pose.y=d.y*(1-k)+d.centerY*k;pose.scale=d.scale+(1-d.scale)*k;
  home.style.setProperty('--glide-x',pose.x+'px');
  home.style.setProperty('--glide-y',pose.y+'px');
  home.style.setProperty('--glide-scale',pose.scale);
  copy.style.opacity=opacity;
  copy.style.visibility=opacity===0?'hidden':'visible';
  copy.style.transform='translate3d(0,'+(-fade*(d.phone?62:80))+'px,0)';
 }
 function queueScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(positionScene)}
 layout();
 new ResizeObserver(layout).observe(copy);
 new ResizeObserver(layout).observe(home);
 addEventListener('scroll',queueScroll,{passive:true});
 addEventListener('resize',layout);addEventListener('pageshow',layout);
 reduced.addEventListener('change',layout);

 if(scrollY>2||reduced.matches||location.hash||!CSS.supports('height','1svh')||!CSS.supports('selector(:has(:target))'))return;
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
  scene.style.transform='translate(-50%,-50%)';letters.forEach(el=>el.style.transform='');
  const hr=home.getBoundingClientRect(), wr=word.getBoundingClientRect(), sr=scene.getBoundingClientRect();
  const cx=hr.left+hr.width/2,cy=hr.top+Math.min(hr.height,innerHeight)/2;
  const diameter=Math.min(hr.width*.59,hr.height*.45,440);
  const font=Math.min(42,Math.max(22,hr.width*.072));
  const radius=diameter/2+font*.78;
  const rx=Math.min(hr.width*.40,diameter*.74+font*.16),ry=rx*.40;
  const finalFont=parseFloat(getComputedStyle(word).fontSize);
  geometry={cx,cy,left:hr.left,top:hr.top,w:hr.width,h:hr.height,dx:cx-(sr.left+sr.width/2),dy:cy-(sr.top+sr.height/2),s:diameter/(.61*sr.width),radius,rx,ry,diameter,font,finalFont,color:getComputedStyle(word).color,
   positions:letters.map(el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})};
  const dpr=Math.min(devicePixelRatio||1,2);
  particleCanvas.width=Math.round(hr.width*dpr);particleCanvas.height=Math.round(hr.height*dpr);pc.setTransform(dpr,0,0,dpr,0,0);
  particles=sampleWord(hr,wr,finalFont);
  home.style.setProperty('--orbit-diameter',(rx*2)+'px');
  hud.style.setProperty('--orbit-caption',Math.min(hr.height-24,cy-hr.top+radius+font*1.25)+'px');
 }
 function finish(){
  if(!running)return;running=false;cancelAnimationFrame(frame);
  scene.style.transform='';scene.style.opacity='';canvas.style.clipPath='';canvas.style.opacity='';
  letters.forEach(el=>{el.style.transform='';el.style.opacity=''});
  pc.clearRect(0,0,geometry.w,geometry.h);hud.style.opacity='';home.style.removeProperty('--orbit-ring-opacity');root.classList.remove('orbit-running');
  window.removeEventListener('resize',measure); reduced.removeEventListener('change',finish);
 }
 function step(now){
  if(!running)return;
  if(scrollY>2){finish();return}
  const t=now-start, load=clamp(t/3000), assemble=smooth(t/1750), dock=ease((t-2950)/2020), orbit=smooth(t/3000);
  const g=geometry;
  scene.style.transform='translate(-50%,-50%) translate('+mix(g.dx,pose.x,dock)+'px,'+mix(g.dy,pose.y,dock)+'px) scale('+mix(g.s*(.80+.20*assemble),pose.scale,dock)+')';
  scene.style.opacity=String(mix(.08,1,smooth(t/850)));
  // The actual rendered globe emerges from its centre as the orbit ring loads.
  canvas.style.clipPath=t<3000?'circle('+mix(0,72,smooth(t/2350))+'% at 50% 50%)':'';
  home.style.setProperty('--orbit-progress',(load*100)+'%');count.value=Math.round(load*100)+'%';
  const ringOpacity=smooth(t/350)*(1-smooth((t-2950)/360));
  hud.style.opacity=String(ringOpacity);home.style.setProperty('--orbit-ring-opacity',String(ringOpacity));
  // Orbiting dots converge into the actual wordmark's pixel positions.
  const rotation=-2*Math.PI*(1-orbit), tilt=-19*Math.PI/180,ct=Math.cos(tilt),st=Math.sin(tilt);
  const gather=ease((t-1500)/1550), solid=ease((t-4790)/720);
  const lift=smooth((t-80)/800);
  const radius=g.diameter/2, dotRadius=Math.max(.85,Math.min(1.8,g.finalFont/100));
  pc.clearRect(0,0,g.w,g.h);
  pc.fillStyle=g.color;
  particles.forEach(p=>{
   const target=(p.u-.5)*1.72+(p.j-.5)*.07;
   const a=rotation+mix(p.a,target,gather);
   const band=(p.r-.5)*(g.font*.74);
   const ex=(g.rx+g.font*.32+band)*Math.sin(a),ey=(g.ry+g.font*.25+band*.45)*Math.cos(a);
   const x=g.w/2+ex*ct-ey*st,y=g.cy-g.top+ex*st+ey*ct;
   const depth=Math.cos(a),dist=Math.hypot(ex,ey);
   const visible=depth<0?smooth((dist-radius+g.font*.10)/(g.font*.60)):1;
   // Each dot follows a gently staggered, continuous curve before settling.
   const morph=ease((t-2900-p.j*150)/1850);
   const merge=ease((t-4560)/520);
   const opacity=lift*(1-solid)*mix(visible,1,morph)*mix(.26+p.size*.48,.98,morph);
   if(opacity<.015)return;
   const px=mix(x,p.x,morph),py=mix(y,p.y,morph)-Math.sin(Math.PI*morph)*g.h*.025*(.65+p.j*.35);
   // Close gaps between neighbouring dots only once they're in the lettering.
   const r=mix(dotRadius*mix(.64+p.size*.56,1.05,morph),p.step*.70,merge);
   pc.globalAlpha=opacity;pc.beginPath();pc.arc(px,py,r,0,Math.PI*2);pc.fill();
  });
  pc.globalAlpha=1;
  // The final live letters fade in at precisely the dots' destination.
  letters.forEach(el=>{el.style.transform='';el.style.opacity=String(solid)});
  if(t>=5540)finish();else frame=requestAnimationFrame(step);
 }
 measure();document.fonts?.ready.then(()=>{if(running)measure()});root.classList.add('orbit-running');window.addEventListener('resize',measure);reduced.addEventListener('change',finish);step(start);
})();

