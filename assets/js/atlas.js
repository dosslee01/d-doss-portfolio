(()=>{
 'use strict';
 const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const all=s=>[...document.querySelectorAll(s)],id=s=>document.getElementById(s);
 const scene=id('scene'),surface=scene.querySelector('.routes'),pen=surface.getContext('2d');
 const links=all('.places a'),radians=Math.PI/180,clamp=x=>Math.max(0,Math.min(1,x));
 // The shared globe renderer exposes its rotation and tilt in this classic script scope.
 const globe=scene.querySelector('canvas');
 let lastTick=0,side=0,starts=[],inView=true,focus=-1,paint=0;
 function measure(){
  side=scene.clientWidth;
  const ratio=Math.min(devicePixelRatio,2);
  surface.width=surface.height=Math.round(side*ratio);pen.setTransform(ratio,0,0,ratio,0,0);
  const rect=scene.getBoundingClientRect();
  starts=links.map(a=>{const b=a.getBoundingClientRect();return [(b.left+b.width/2-rect.left)*side/rect.width,(b.bottom-rect.top)*side/rect.height]});
  schedule();
 }
 function schedule(){if(!paint&&inView&&!document.hidden&&!root.classList.contains('orbit-running'))paint=requestAnimationFrame(routes)}
 function routes(t){
  paint=0;if(!inView||document.hidden||root.classList.contains('orbit-running'))return;
  if(focus>=0&&!drag){
   const delta=(Number(links[focus].dataset.lon)-angle+540)%360-180;
   speed=0;resumeAt=t+800;
   rotate(delta*(reduce.matches?1:1-Math.exp(-Math.min(50,t-lastTick)/170)));
   if(reduce.matches)draw(0)
  }
  lastTick=t;
  pen.clearRect(0,0,side,side);
  const light=root.dataset.theme==='light',rgb=light?'23,75,145':'168,207,255';
  const pitch=tilt*radians,R=side*.305;
  links.forEach((a,i)=>{
   const lat=Number(a.dataset.lat)*radians,lon=(Number(a.dataset.lon)-angle)*radians;
   const q=Math.cos(lat)*Math.cos(lon),depth=q*Math.cos(pitch)+Math.sin(lat)*Math.sin(pitch);
   if(depth<=0)return;
   const x=side/2+R*Math.cos(lat)*Math.sin(lon),y=side/2+R*(q*Math.sin(pitch)-Math.sin(lat)*Math.cos(pitch));
   const [u,v]=starts[i],active=focus===i,alpha=clamp(depth*5)*(focus<0||active?1:.22);
   pen.globalAlpha=alpha;pen.strokeStyle='rgba('+rgb+','+(active?1:.69)+')';pen.lineWidth=active?1.8:1;
   pen.beginPath();pen.moveTo(u,v);pen.quadraticCurveTo(u,y-35,x,y);pen.stroke();
   pen.fillStyle='rgb('+rgb+')';
   if(!reduce.matches){
    const k=(t/2100+i*.26)%1;
    pen.beginPath();pen.arc(u+(x-u)*k*k,v*(1-k)**2+2*(1-k)*k*(y-35)+y*k*k,active?2.8:1.9,0,Math.PI*2);pen.fill()
   }
   pen.beginPath();pen.arc(x,y,active?5:2.8,0,Math.PI*2);pen.fill()
  });
  if(!reduce.matches)schedule()
 }
 if(typeof angle==='number'&&typeof tilt==='number'){
  rotate(101-angle);draw(0);
  links.forEach((a,i)=>{
   for(const event of ['focus','pointerenter'])a.addEventListener(event,()=>{focus=i;schedule()});
   for(const event of ['blur','pointerleave'])a.addEventListener(event,()=>{focus=-1;schedule()});
  });
  new ResizeObserver(measure).observe(scene);
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;schedule()}).observe(scene);
  new MutationObserver(measure).observe(root,{attributes:true,attributeFilter:['class','data-theme']});
  globe.addEventListener('keydown',schedule);globe.addEventListener('pointermove',schedule);
  document.addEventListener('visibilitychange',schedule);reduce.addEventListener('change',schedule);
  document.fonts.ready.then(measure);measure()
 }
 const monitor=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');monitor.unobserve(e.target)}}),{rootMargin:'0px 0px -4% 0px'});
 all('main section h2').forEach(h=>{
  const lines=h.innerHTML.split(/<br\s*\/?>/i);
  h.innerHTML=lines.map((line,i)=>'<span class="reveal-line">'+line+'</span>').join('<br>');
  h.querySelectorAll('span.reveal-line').forEach((line,i)=>line.style.setProperty('--lag',i*85+'ms'));monitor.observe(h)
 });
 const timelines=all('.career-timeline'),art=all('.section-art');
 let tick=0;
 function scroll(){
  tick=0;
  for(const a of art){const b=a.getBoundingClientRect();a.scrollTurn=(clamp((innerHeight-b.top)/(innerHeight+b.height))-.5)*.44}
  for(const timeline of timelines){
   const b=timeline.getBoundingClientRect(),articles=[...timeline.querySelectorAll('article')];
   const dots=articles.map(item=>{
    const label=item.querySelector('small').getBoundingClientRect(),y=label.top+label.height/2;
    item.style.setProperty('--dot',(y-item.getBoundingClientRect().top-item.clientTop-4.5)+'px');
    item.classList.toggle('lit',reduce.matches||y<=innerHeight*.65);return y
   });
   const length=dots.at(-1)-dots[0];
   timeline.style.setProperty('--first',(dots[0]-b.top-timeline.clientTop)+'px');
   timeline.style.setProperty('--length',length+'px');
   timeline.style.setProperty('--fill',(reduce.matches?100:100*clamp((innerHeight*.65-dots[0])/Math.max(1,length)))+'%')
  }
 }
 const update=()=>{if(!tick)tick=requestAnimationFrame(scroll)};
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);reduce.addEventListener('change',update);
 new ResizeObserver(update).observe(document.querySelector('main'));document.fonts.ready.then(update);update();
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 all('.white,.pill,#more,.ed-actions a').forEach(el=>{
  el.addEventListener('pointermove',e=>{
   if(!fine.matches||reduce.matches||e.pointerType!=='mouse')return;
   const b=el.getBoundingClientRect();el.style.translate=((e.clientX-b.left)/b.width-.5)*10+'px '+((e.clientY-b.top)/b.height-.5)*7+'px'
  });
  for(const name of ['pointerleave','blur','pointercancel'])el.addEventListener(name,()=>el.style.removeProperty('translate'))
 });
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 const time=()=>id('local-clock').textContent=clock.format(new Date());time();setInterval(time,1000);
 const protocol=performance.getEntriesByType('navigation')[0]?.nextHopProtocol;
 id('protocol').textContent=({h2:'HTTP/2',h3:'HTTP/3','http/1.1':'HTTP/1.1'})[protocol]||protocol||'Unavailable';
 id('transport').textContent=location.protocol.slice(0,-1).toUpperCase();
 // Reuse measured timings from the site's existing probes.
 function timing(entries){
  const probe=entries.filter(e=>new URL(e.name).pathname==='/assets/network-probe.json'&&e.duration>0).at(-1);
  if(probe)id('response-time').textContent=probe.responseStatus>=400?'Failed':Math.round(probe.duration)+' ms'
 }
 const footer=document.querySelector('.connection');
 let refresh=0;
 async function check(){
  if(document.hidden||!refresh)return;
  try{
   const reply=await fetch('/assets/network-probe.json?t=footer-'+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(7000)});
   if(!reply.ok||(await reply.json()).probe!=='d-doss-network-lab')throw Error();
  }catch{id('response-time').textContent='Unavailable'}
 }
 new IntersectionObserver(([e])=>{
  clearInterval(refresh);refresh=0;
  if(e.isIntersecting){refresh=setInterval(check,15000);check()}
 }).observe(footer);
 if('PerformanceObserver' in window)new PerformanceObserver(list=>timing(list.getEntries())).observe({entryTypes:['resource']});
 timing(performance.getEntriesByType('resource'))
})();
