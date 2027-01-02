/* Network Handshake + Digital Eclipse. Only runs on eclipse-preview. */
(()=>{
 'use strict';
 const root=document.documentElement,motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(motion.matches||location.hash||document.visibilityState==='hidden')return;
 root.classList.add('eclipse-running');
 let cleanup=()=>root.classList.remove('eclipse-running','eclipse-revealing');
 const watchdog=setTimeout(()=>cleanup(),4200);
 document.addEventListener('DOMContentLoaded',()=>{
  if(!root.classList.contains('eclipse-running'))return;
  const overlay=document.querySelector('#eclipse-intro'),canvas=overlay?.querySelector('canvas'),back=overlay?.querySelector('.eclipse-backdrop');
  const scene=document.querySelector('#scene'),word=document.querySelector('#home .word');
  const ctx=canvas?.getContext('2d');if(!ctx||!scene||!word){root.classList.remove('eclipse-running');return}
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=x=>{x=clamp(x);return x*x*x*(10+x*(-15+6*x))},lerp=(a,b,t)=>a+(b-a)*t;
  const noise=n=>{const f=Math.sin(n*127.1+13.7)*43758.5453;return f-Math.floor(f)};
  const ink=root.dataset.theme==='light'?'22,22,22':'245,245,245';
  let W,H,cx,cy,r,geo,points=[],links=[],raf=0,done=false,start=performance.now();
  const set=(el,prop,value)=>el.style[prop]=value;
  const fade=(el,value)=>set(el,'opacity',String(clamp(value)));
  function finish(){
   if(done)return;done=true;cancelAnimationFrame(raf);clearTimeout(watchdog);
   for(const el of [scene,word]){el.style.removeProperty('transform');el.style.removeProperty('opacity')}
   back.style.removeProperty('opacity');ctx.clearRect(0,0,W,H);root.classList.remove('eclipse-running','eclipse-revealing');
   overlay.remove();window.removeEventListener('resize',finish);window.removeEventListener('hashchange',finish);document.removeEventListener('visibilitychange',onVisibility);motion.removeEventListener('change',finish);
  }
  cleanup=finish;
  function onVisibility(){if(document.hidden)finish()}
  function measure(){
   W=overlay.clientWidth;H=overlay.clientHeight;cx=W/2;cy=H*.49;
   const dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
   const sr=scene.getBoundingClientRect(),wr=word.getBoundingClientRect(),cs=getComputedStyle(word);
   const diameter=Math.min(W*.68,H*.49,360),scale=diameter/(sr.width*.61);r=diameter/2;
   const wordScale=Math.min(W*.76,400)/wr.width,wordY=H*.35;
   
   geo={sx:sr.left+sr.width/2,sy:sr.top+sr.height/2,ss:scale,gx:cx,gy:Math.min(H*.58,H-r-15),wx:wr.left+wr.width/2,wy:wr.top+wr.height/2,ws:wordScale,wordY};
   // Sample the actual letter D into a tight photon grid.
   const off=document.createElement('canvas'),sz=Math.round(Math.min(W*.30,H*.21,142));off.width=sz*2;off.height=sz*2;
   const oc=off.getContext('2d',{willReadFrequently:true});
   oc.font=cs.fontWeight+' '+sz+'px '+cs.fontFamily;oc.textAlign='center';oc.textBaseline='alphabetic';
   const m=oc.measureText('D');oc.fillStyle='#fff';oc.fillText('D',sz,sz+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
   const pix=oc.getImageData(0,0,off.width,off.height).data,grid=Math.max(3,sz/35),dest=[];
   for(let y=grid/2;y<off.height;y+=grid)for(let x=grid/2;x<off.width;x+=grid)if(pix[(Math.floor(y)*off.width+Math.floor(x))*4+3]>180)dest.push([x-sz,y-sz]);
   points=dest.map(([x,y],i)=>{const a=noise(i+3)*Math.PI*2,d=(.32+.65*noise(i+13))*Math.min(W*.47,H*.43,490);
    return{x,y,ox:Math.cos(a)*d,oy:Math.sin(a)*d*.82,seed:noise(i+56),j:noise(i+80)}});
   // A small, sparse set of connections. No per-frame all-pairs calculation.
   links=[];for(let i=0;i<Math.min(64,points.length);i++){const a=Math.floor(noise(i+600)*points.length);let b=-1,min=Infinity;for(let j=0;j<points.length;j+=3){if(j===a)continue;const d=Math.hypot(points[j].ox-points[a].ox,points[j].oy-points[a].oy);if(d<min){min=d;b=j}}if(b>=0&&min<Math.min(W,H)*.15)links.push([a,b])}
  }
  function strokeArc(x,y,radius,from,to,alpha,width=1){
   ctx.strokeStyle='rgba('+ink+','+clamp(alpha)+')';ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,radius,from,to);ctx.stroke();
  }
  function step(now){
   if(done)return;const t=now-start,g=geo;
   if(t>3050){finish();return}
   const gather=ease((t-100)/830),solid=smooth((t-810)/240),morph=ease((t-1020)/535);
   const emerge=ease((t-1220)/640),dock=ease((t-1900)/1050),rim=smooth((t-970)/530)*(1-smooth((t-1820)/510));
   // The real globe and actual wordmark move into their existing hero positions.
   const gx=lerp(g.gx,g.sx,dock),gy=lerp(g.gy,g.sy,dock),gs=lerp(g.ss*.88+g.ss*.12*emerge,1,dock);
   set(scene,'transform','translate(-50%,-50%) translate('+(gx-g.sx)+'px,'+(gy-g.sy)+'px) scale('+gs+')');
   fade(scene,emerge);fade(back,1-smooth((t-1100)/590));
   const wx=lerp(cx,g.wx,dock),wy=lerp(lerp(cy,g.wordY,morph),g.wy,dock);
   const ws=lerp(g.ws*(.82+.18*morph),1,dock);
   set(word,'transform','translate('+(wx-g.wx)+'px,'+(wy-g.wy)+'px) scale('+ws+')');fade(word,smooth((t-1160)/320));
   ctx.clearRect(0,0,W,H);
   const coordinates=points.map(p=>{const k=ease(clamp(gather+(p.seed-.5)*.18*(1-gather)));return [cx+lerp(p.ox,p.x,k),cy+lerp(p.oy,p.y,k)]});
   ctx.lineWidth=.7;for(const [a,b] of links){const p=coordinates[a],q=coordinates[b];ctx.strokeStyle='rgba('+ink+','+(.46*(1-gather)*smooth(t/160))+')';ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke()}
   for(let i=0;i<points.length;i++){
    const p=points[i],xy=coordinates[i],alpha=smooth((t-p.seed*180)/200)*(.53+.47*gather)*(1-smooth((t-1060)/300));
    ctx.fillStyle='rgba('+ink+','+alpha+')';ctx.beginPath();ctx.arc(xy[0],xy[1],lerp(.9+p.j*.9,Math.max(1.3,Math.min(W*.30,H*.21,142)/48),solid),0,Math.PI*2);ctx.fill();
   }
   // A short, soft signal wave around the assembled D.
   const pulse=clamp((t-680)/680);
   if(pulse>0&&pulse<1)strokeArc(cx,cy,lerp(35,r*1.15,pulse),0,Math.PI*2,Math.sin(pulse*Math.PI)*.32);
   // The eclipse rim draws across the actual sphere. It vanishes as the real globe settles.
   if(rim>0){
    const rr=r*(.88+.12*emerge),end=-Math.PI/2+Math.PI*2*smooth((t-970)/720);
    ctx.shadowBlur=10;ctx.shadowColor='rgba('+ink+',.4)';strokeArc(gx,gy,rr,-Math.PI/2,end,rim*.72,1.2);ctx.shadowBlur=0;
    ctx.save();ctx.translate(gx,gy);ctx.rotate(-.27);ctx.scale(1,.32);strokeArc(0,0,rr*1.28,0,Math.PI*2,rim*.21,1);ctx.restore();
   }
   if(t>=2480)root.classList.add('eclipse-revealing');
   raf=requestAnimationFrame(step);
  }
  try{measure();window.addEventListener('resize',finish,{once:true});window.addEventListener('hashchange',finish,{once:true});document.addEventListener('visibilitychange',onVisibility);motion.addEventListener('change',finish);step(start)}catch(e){finish()}
 },{once:true});
})();
