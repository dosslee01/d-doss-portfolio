/* Professional preview only; live website checks and a local contact-form demo. */
(() => {
 'use strict';
 const $=s=>document.querySelector(s),root=document.documentElement,motion=matchMedia('(prefers-reduced-motion: reduce)');
 const skillData={
  network:['TCP/IP & networking','Connectivity testing, IP addressing and troubleshooting network issues.'],
  dns:['DNS & domain management','A, MX, TXT and CNAME records, nameservers, propagation and email authentication.'],
  linux:['Linux administration','Linux hosting, server management, cPanel and common troubleshooting workflows.'],
  windows:['Windows Server','SolidCP, remote desktop, Windows hosting and server administration.'],
  sql:['SQL & databases','Relational database concepts, SQL queries and database management.'],
  java:['Java programming','Object-oriented programming, problem solving and application development.'],
  hosting:['Web hosting & support','Website and email configuration, SSL, cPanel, migrations and customer support.'],
  wifi:['Wi-Fi & IoT','Outdoor coverage testing, ESP32 networking and solar-powered extender prototype.']
 };
 const network=$('.skill-network'),nodes=[...network.querySelectorAll('.skill-node')],links=$('.skill-links'),lc=links.getContext('2d');
 let linkSize={w:0,h:0,dpr:1},linkPhase=0,linkFrame=0,linkLast=0,linkVisible=false,accent='#8ae4ca',ink='#aebec5';
 function palette(){const cs=getComputedStyle(root);accent=cs.getPropertyValue('--pro-accent').trim();ink=cs.getPropertyValue('--pro-soft').trim();drawNetwork();drawMetrics()}
 function resizeNetwork(){
  const r=links.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);linkSize={w:r.width,h:r.height,dpr};
  links.width=Math.round(r.width*dpr);links.height=Math.round(r.height*dpr);lc.setTransform(dpr,0,0,dpr,0,0);drawNetwork()
 }
 function drawNetwork(){
  const {w,h}=linkSize;if(!w||!h)return;
  const r=links.getBoundingClientRect(),pts=nodes.map(el=>{const b=el.getBoundingClientRect();return [b.left+b.width/2-r.left,b.top+b.height/2-r.top]});
  lc.clearRect(0,0,w,h);lc.strokeStyle=ink;lc.globalAlpha=.13;lc.lineWidth=1;
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];lc.beginPath();lc.moveTo(...a);lc.lineTo(...b);lc.stroke()}
  lc.globalAlpha=.22;lc.beginPath();lc.ellipse(w/2,h/2,w*.43,h*.36,-.35,0,Math.PI*2);lc.stroke();
  pts.forEach(([x,y],i)=>{const active=nodes[i].getAttribute('aria-pressed')==='true';lc.strokeStyle=active?accent:ink;lc.globalAlpha=active?.72:.20;lc.beginPath();lc.moveTo(w/2,h/2);lc.lineTo(x,y);lc.stroke();const t=motion.matches?.65:(linkPhase+i*.13)%1;lc.globalAlpha=active?.95:.45;lc.fillStyle=accent;lc.beginPath();lc.arc(w/2+(x-w/2)*t,h/2+(y-h/2)*t,active?2.5:1.5,0,Math.PI*2);lc.fill()});
  lc.globalAlpha=1
 }
 function networkTick(now){linkFrame=0;if(!linkVisible||document.hidden||motion.matches){linkLast=0;return}const dt=linkLast?Math.min(.05,(now-linkLast)/1000):0;linkLast=now;linkPhase=(linkPhase+dt*.38)%1;drawNetwork();linkFrame=requestAnimationFrame(networkTick)}
 function networkSync(){if(linkVisible&&!document.hidden&&!motion.matches){if(!linkFrame){linkLast=0;linkFrame=requestAnimationFrame(networkTick)}}else{if(linkFrame)cancelAnimationFrame(linkFrame);linkFrame=0;linkLast=0;drawNetwork()}}
 nodes.forEach(el=>el.addEventListener('click',()=>{nodes.forEach(n=>n.setAttribute('aria-pressed',String(n===el)));const [name,info]=skillData[el.dataset.skill];$('#skill-name').textContent=name;$('#skill-info').textContent=info;drawNetwork()}));
 const networkObserver=new IntersectionObserver(e=>{linkVisible=e[0].isIntersecting;networkSync()});networkObserver.observe(network);new ResizeObserver(resizeNetwork).observe(network);resizeNetwork();

 // A fixed command set only: this is a portfolio interface, not a real shell.
 const output=$('#terminal-output'),input=$('#terminal-command'),history=[];let hist=0;
 function addLine(text,kind='',href=null){const row=document.createElement('div');row.className=kind;if(href){const a=document.createElement('a');a.textContent=text;a.href=href;row.append(a)}else row.textContent=text;output.append(row);while(output.children.length>50)output.firstElementChild.remove();output.scrollTop=output.scrollHeight}
 function run(raw){const command=raw.trim().toLowerCase();if(!command)return;history.push(raw.trim());hist=history.length;input.value='';if(command==='clear'){output.replaceChildren();return}addLine('$ '+raw.trim(),'cmd');
  switch(command){
   case 'help':addLine('Commands: whoami, skills, projects, resume, contact, status, clear');break;
   case 'whoami':addLine('Dossaphorn Lee · Computer Science (Computer Systems & Networking), UMPSA · Kedah, Malaysia');break;
   case 'skills':addLine('TCP/IP · DNS · Linux · Windows Server · SQL · Java · Wi-Fi · Web hosting');break;
   case 'projects':addLine('Outdoor Wi-Fi coverage and solar-powered ESP32 extender.');addLine('Open project case study ↓','','#project');break;
   case 'resume':addLine('Open the draft portfolio CV (PDF) ↗','','/assets/docs/dossaphorn-lee-portfolio-cv.pdf');break;
   case 'contact':addLine('Open the contact section ↓','','#contact');break;
   case 'status':addLine('Network lab: real HTTP checks from your browser to d-doss.my. CPU and RAM are not measured.');break;
   default:addLine('Command not found. Type help for the available commands.')
  }
 }
 $('#terminal-form').addEventListener('submit',e=>{e.preventDefault();run(input.value)});
 $('#terminal-clear').addEventListener('click',()=>{output.replaceChildren();addLine('Terminal cleared. Type help.')});
 document.querySelectorAll('[data-command]').forEach(el=>el.addEventListener('click',()=>run(el.dataset.command)));
 input.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();hist=Math.max(0,Math.min(history.length,hist+(e.key==='ArrowUp'?-1:1)));input.value=history[hist]||'';input.setSelectionRange(input.value.length,input.value.length)}});

 // Live, same-origin HTTP probes; no fabricated measurements or server metrics.
 const metricSpecs={latency:{unit:' ms'},headers:{unit:' ms'},status:{unit:'',max:1},success:{unit:'%',max:100}};
 const metrics=[...document.querySelectorAll('canvas[data-metric]')].map(canvas=>({canvas,key:canvas.dataset.metric,spec:metricSpecs[canvas.dataset.metric],values:[],ctx:canvas.getContext('2d')}));
 let paused=false,labVisible=false,timer=0,inFlight=false,attempts=0,successes=0,lastStart=0,seq=0;
 const indicator=$('#lab-indicator'),result=$('#lab-result'),runBtn=$('#lab-test');
 function state(text,kind){indicator.textContent=text;indicator.dataset.state=kind}
 function setMetric(key,value){
  const target=$('#metric-'+key),unit=document.createElement('em');unit.textContent=metricSpecs[key].unit;
  target.replaceChildren(document.createTextNode(value===null?'—':String(value)),unit)
 }
 function record(key,value){const m=metrics.find(x=>x.key===key);m.values.push(value);if(m.values.length>30)m.values.shift()}
 function drawMetrics(){
  for(const m of metrics){
   const {canvas,ctx,spec,values}=m,w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
   if(!w||!h)continue;
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
   ctx.clearRect(0,0,w,h);
   const valid=values.filter(v=>Number.isFinite(v));if(!valid.length)continue;
   const max=spec.max||Math.max(10,...valid)*1.15,point=(v,i)=>[3+i/Math.max(1,values.length-1)*(w-6),h-4-v/max*(h-8)];
   ctx.beginPath();let connected=false;
   values.forEach((v,i)=>{if(!Number.isFinite(v)){connected=false;return}const p=point(v,i);connected?ctx.lineTo(...p):ctx.moveTo(...p);connected=true});
   ctx.strokeStyle=accent;ctx.lineWidth=1.5;ctx.stroke();
   const v=values.at(-1);if(Number.isFinite(v)){const [x,y]=point(v,values.length-1);ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fillStyle=accent;ctx.fill()}
  }
 }
 function navigationDetails(){
  const nav=performance.getEntriesByType('navigation')[0],dns=nav?nav.domainLookupEnd-nav.domainLookupStart:0;
  $('#service-dns').textContent=dns>0?Math.round(dns)+' ms':'Not separately measured';
  const protocol=nav?.nextHopProtocol;
  $('#service-tls').textContent=(location.protocol==='https:'?'HTTPS':'HTTP')+(protocol?' · '+protocol:'');
 }
 async function check(manual=false){
  if(inFlight||document.hidden)return;
  if(!manual&&(!labVisible||paused))return;
  inFlight=true;lastStart=performance.now();runBtn.disabled=true;state('CHECKING','waiting');
  const started=performance.now(),controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
  let headers=null,elapsed=null,status=null,ok=false,reason='';
  try{
   const url=new URL('/assets/network-probe.json',location.origin);url.searchParams.set('t',Date.now()+'-'+(++seq));
   const response=await fetch(url,{cache:'no-store',credentials:'omit',mode:'same-origin',redirect:'error',signal:controller.signal});
   headers=Math.round(performance.now()-started);status=response.status;
   if(!response.ok){reason='HTTP '+status;await response.arrayBuffer()}
   else{
    const body=await response.json();
    ok=body?.probe==='d-doss-network-lab';
    if(!ok)reason='Unexpected probe response';
   }
   elapsed=Math.round(performance.now()-started);
  }catch(error){
   reason=controller.signal.aborted?'Request timed out':navigator.onLine===false?'Browser reports offline':'Request failed';
  }finally{clearTimeout(timeout)}
  attempts++;if(ok)successes++;
  const percentage=Math.round(successes/attempts*1000)/10;
  setMetric('latency',elapsed);setMetric('headers',headers);setMetric('status',status);setMetric('success',percentage);
  record('latency',elapsed);record('headers',headers);record('status',ok?1:0);record('success',percentage);
  $('#service-web').textContent=ok?'Reachable':reason||'Probe unsuccessful';
  $('#service-last').textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'});
  result.textContent=ok?'Live check complete · '+elapsed+' ms · HTTP '+status+' · '+successes+'/'+attempts+' successful checks this session.':'Check unsuccessful · '+(reason||'Unknown error')+' · '+successes+'/'+attempts+' successful checks this session.';
  inFlight=false;runBtn.disabled=false;state(paused?'PAUSED':ok?'LIVE':'FAILED',paused?'paused':ok?'ok':'failed');drawMetrics();navigationDetails();
 }
 function labSync(){
  clearInterval(timer);timer=0;
  if(labVisible&&!paused&&!document.hidden){
   if(!inFlight&&(!lastStart||performance.now()-lastStart>=8000))check();
   timer=setInterval(()=>{if(!inFlight)check()},8000);
  }else if(paused&&!inFlight)state('PAUSED','paused');
 }
 new IntersectionObserver(e=>{labVisible=e[0].isIntersecting;labSync()},{threshold:0}).observe($('#dashboard'));
 new ResizeObserver(drawMetrics).observe($('.metrics-grid'));
 $('#lab-pause').addEventListener('click',()=>{paused=!paused;$('#lab-pause').textContent=paused?'Resume checks':'Pause checks';$('#lab-pause').setAttribute('aria-pressed',String(paused));if(!paused){lastStart=0;state('WAITING','waiting')}labSync()});
 runBtn.addEventListener('click',()=>check(true));
 window.addEventListener('offline',()=>{if(!inFlight&&!paused)state('OFFLINE','failed')});
 window.addEventListener('online',()=>{if(labVisible&&!paused){lastStart=0;labSync()}});
 navigationDetails();
 document.querySelectorAll('.activity-bar').forEach(el=>el.style.setProperty('--level',Number(el.dataset.count)/Number(el.dataset.max)*100+'%'));

 // Form is intentionally non-sending: validate and create a copyable draft.
 const form=$('#preview-contact'),prepared=$('#prepared-message'),copy=$('#copy-message');
 form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const d=new FormData(form);prepared.value='Name: '+d.get('name')+'\nEmail: '+d.get('email')+'\n\n'+d.get('message');prepared.hidden=false;copy.hidden=false;$('#contact-status').textContent='Message prepared. This preview does not send messages. Copy it to use elsewhere.'});
 copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(prepared.value);$('#contact-status').textContent='Message copied. Nothing was sent.'}catch{prepared.focus();prepared.select();$('#contact-status').textContent='Select and copy the prepared message manually. Nothing was sent.'}});

 // A subtle cursor halo, without replacing the normal pointer or affecting touch.
 const cursor=$('.pro-cursor');
 document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||motion.matches)return;cursor.style.transform='translate('+(e.clientX-11.5)+'px,'+(e.clientY-11.5)+'px)';cursor.classList.add('active');cursor.classList.toggle('on-link',!!e.target.closest('a,button,summary,input,textarea'))},{passive:true});
 document.addEventListener('pointerleave',()=>cursor.classList.remove('active'));
 document.addEventListener('visibilitychange',()=>{networkSync();labSync();cursor.classList.remove('active')});
 motion.addEventListener('change',()=>{networkSync();labSync()});
 new MutationObserver(palette).observe(root,{attributes:true,attributeFilter:['data-theme']});
 palette();
})();
