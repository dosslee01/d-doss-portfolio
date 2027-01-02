/* Isolated, real browser-based networking tools and interactive portfolio navigation. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const result=(el,value,error=false)=>{el.textContent=value;el.toggleAttribute('data-error',error)};
 function domain(raw){
  const value=raw.trim().replace(/\.$/,'');
  if(!value||/[\s/:@?#\\]/.test(value)||!value.includes('.'))throw Error('Enter a public DNS hostname, such as d-doss.my.');
  let host;
  try{host=new URL('https://'+value).hostname.toLowerCase()}catch{throw Error('Invalid DNS hostname.')}
  const labels=host.split('.');
  if(host.length>253||labels.some(l=>!l||l.length>63||!(/^[a-z0-9_]([a-z0-9_-]*[a-z0-9_])?$/i.test(l)))||!/[a-z]/.test(labels.at(-1))||['local','localhost','internal','lan','home','test','invalid'].includes(labels.at(-1)))throw Error('Enter a valid public DNS hostname. Private names are not supported.');
  return host;
 }
 async function timedFetch(url,options={}){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  const started=performance.now();
  try{
   const res=await fetch(url,{...options,signal:controller.signal,credentials:'omit',redirect:'error',cache:'no-store'});
   const headersMs=Math.round(performance.now()-started);
   const body=await res.json();
   return {res,body,headersMs,total:Math.round(performance.now()-started)};
  }catch(error){if(controller.signal.aborted)throw Error('Request timed out. Try again.');throw error}
  finally{clearTimeout(timer)}
 }
 const dnsTypes={1:'A',2:'NS',5:'CNAME',6:'SOA',15:'MX',16:'TXT',28:'AAAA',257:'CAA'};
 const dnsCodes={1:'FORMERR',2:'SERVFAIL',3:'NXDOMAIN (domain does not exist)',4:'NOTIMP',5:'REFUSED'};
 $('dns-form').addEventListener('submit',async e=>{
  e.preventDefault();const out=$('dns-result'),btn=e.currentTarget.querySelector('button');let host;
  try{host=domain($('dns-name').value)}catch(error){result(out,error.message,true);return}
  const type=$('dns-type').value;
  if(!Object.values(dnsTypes).includes(type))return;
  btn.disabled=true;result(out,'Querying public DNS…');
  try{
   const query=new URL('https://dns.google/resolve');query.searchParams.set('name',host);query.searchParams.set('type',type);query.searchParams.set('edns_client_subnet','0.0.0.0/0');
   const {res,body,total}=await timedFetch(query,{mode:'cors',referrerPolicy:'no-referrer'});
   if(!res.ok||!Number.isInteger(body.Status))throw Error('DNS service returned HTTP '+res.status+'.');
   if(body.Status!==0){result(out,host+' · '+type+'\n'+(dnsCodes[body.Status]||'DNS status '+body.Status)+'\n'+total+' ms · Google Public DNS',true);return}
   const answers=Array.isArray(body.Answer)?body.Answer.slice(0,40):[];
   const summary=host+' · '+type+'\n'+total+' ms · Google Public DNS\n'+(body.AD?'DNSSEC validated response':'DNSSEC validation not indicated');
   const rows=answers.map(a=>String(a.name||host)+'  '+(dnsTypes[a.type]||a.type)+'  '+Math.max(0,Number(a.TTL)||0)+'s\n'+String(a.data||'').slice(0,2000));
   result(out,summary+'\n\n'+(rows.length?rows.join('\n\n'):'No records returned for this type.')+(body.TC?'\nResponse truncated.':'')+(Array.isArray(body.Answer)&&body.Answer.length>40?'\nShowing first 40 records.':''));
  }catch(error){result(out,'DNS lookup unavailable. '+(error.message==='Failed to fetch'?'Check your network or browser restrictions.':error.message),true)}
  finally{btn.disabled=false}
 });
 const ipText=n=>[24,16,8,0].map((_,i)=>Math.floor(n/2**(24-8*i))%256).join('.');
 function subnet(raw){
  const m=raw.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  if(!m)throw Error('Use IPv4 address/prefix, for example 192.168.1.10/24.');
  const octets=m.slice(1,5).map(Number),p=Number(m[5]);
  if(octets.some(n=>n>255)||p>32)throw Error('Octets must be 0–255 and prefix must be 0–32.');
  const ip=octets.reduce((n,v)=>n*256+v,0),size=2**(32-p),network=Math.floor(ip/size)*size,last=network+size-1;
  const hosts=p>=31?size:Math.max(0,size-2),firstHost=p>=31?network:network+1,lastHost=p>=31?last:last-1;
  return 'Network       '+ipText(network)+'/'+p+'\nSubnet mask   '+ipText(2**32-size)+'\n'+(p>=31?'Last address  ':'Broadcast     ')+ipText(last)+'\nUsable range  '+ipText(firstHost)+' – '+ipText(lastHost)+'\nTotal IPs     '+size.toLocaleString('en-US')+'\nUsable        '+hosts.toLocaleString('en-US')+(p===31?' (point-to-point)':p===32?' (single host)':'');
 }
 function calculate(){try{result($('subnet-result'),subnet($('subnet-ip').value))}catch(error){result($('subnet-result'),error.message,true)}}
 $('subnet-form').addEventListener('submit',e=>{e.preventDefault();calculate()});calculate();
 $('http-test').addEventListener('click',async()=>{
  const btn=$('http-test'),out=$('http-result');btn.disabled=true;result(out,'Testing…');
  try{
   const {res,body,total,headersMs}=await timedFetch('/assets/network-probe.json?t='+Date.now(),{mode:'same-origin'});
   const ok=res.ok&&body.probe==='d-doss-network-lab';
   result(out,'HTTP '+res.status+' '+(res.statusText||'')+'\nResponse   '+total+' ms\nHeaders    '+headersMs+' ms\n'+(ok?'Probe response verified.':'Unexpected response.'),!ok);
  }catch(error){result(out,'Request failed: '+error.message,true)}finally{btn.disabled=false}
 });
 $('tls-test').addEventListener('click',async()=>{
  const btn=$('tls-test'),out=$('tls-result');btn.disabled=true;result(out,'Checking connection…');
  try{
   if(location.protocol!=='https:'){result(out,'This page uses HTTP, not HTTPS.',true);return}
   const {res,body}=await timedFetch('/assets/network-probe.json?t='+Date.now(),{mode:'same-origin'});
   const ok=res.ok&&body.probe==='d-doss-network-lab';
   const nav=performance.getEntriesByType('navigation')[0],proto=nav?.nextHopProtocol||'Not exposed';
   result(out,'HTTPS in use · '+location.hostname+'\nNegotiated HTTP protocol: '+proto+'\n'+(ok?'Browser accepted the HTTPS response.':'Probe response unsuccessful.')+'\nCertificate chain/expiry: not exposed.',!ok);
  }catch(error){result(out,'HTTPS request failed: '+error.message,true)}finally{btn.disabled=false}
 });
 const roles={
  client:['Client','The browser initiates a web request and receives the response.'],
  dns:['DNS resolver','Resolves the hostname to an IP address before the browser connects. DNS is a separate query.'],
  router:['Router','Forwards IP packets toward the destination network; actual requests may pass through multiple routers.'],
  firewall:['Firewall','Applies access-control rules to traffic and permits or blocks connections.'],
  server:['Web server','Accepts an HTTP or HTTPS request and sends the requested content back.']
 };
 const nodes=[...document.querySelectorAll('.topo-node')],links=[...document.querySelectorAll('.topo-link')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function select(node){nodes.forEach(n=>n.setAttribute('aria-pressed',String(n===node)));const [title,info]=roles[node.dataset.node];$('topo-title').textContent=title;$('topo-info').textContent=info}
 let tracing=false;
 nodes.forEach(node=>node.addEventListener('click',()=>{if(!tracing)select(node)}));
 $('topo-trace').addEventListener('click',async()=>{
  if(tracing)return;tracing=true;const btn=$('topo-trace');btn.disabled=true;
  [...nodes,...links].forEach(x=>{x.removeAttribute('data-traced');x.removeAttribute('data-moving')});
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  try{
   for(let i=0;i<nodes.length;i++){
    if(i>0){const link=links[i-1];link.setAttribute('data-moving','');if(!reduced.matches)await wait(480);link.removeAttribute('data-moving');link.setAttribute('data-traced','')}
    select(nodes[i]);nodes[i].setAttribute('data-traced','');if(!reduced.matches)await wait(260);
   }
   $('topo-info').textContent='Demo complete: the server responds to the client. This is an illustrative sequence, not a live traceroute.';
  }finally{tracing=false;btn.disabled=false}
 });
 const palette=$('command-palette'),input=$('command-input'),results=$('command-results');
 const choices=[...document.querySelectorAll('#menu a')].map(a=>({title:a.textContent,hash:a.hash,keywords:a.hash==='#toolkit'?'dns subnet http ssl https topology lookup calculator':a.hash==='#skills-lab'?'terminal commands skills':a.hash==='#dashboard'?'live status ping response uptime':a.hash==='#experience'?'internships job career':a.hash==='#education'?'university diploma resume cv':''}));
 let matches=[],active=0,previous=null;
 input.setAttribute('role','combobox');input.setAttribute('aria-controls','command-results');input.setAttribute('aria-expanded','true');input.setAttribute('aria-autocomplete','list');results.setAttribute('role','listbox');
 function go(choice){if(!choice)return;palette.close();if(location.hash===choice.hash)document.querySelector(choice.hash)?.scrollIntoView({behavior:'smooth'});else location.hash=choice.hash}
 function highlight(){[...results.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-selected',String(i===active)));const chosen=results.querySelector('#command-choice-'+active);if(chosen){input.setAttribute('aria-activedescendant',chosen.id);chosen.scrollIntoView({block:'nearest'})}else input.removeAttribute('aria-activedescendant')}
 function render(){
  const q=input.value.trim().toLowerCase();matches=choices.filter(c=>(c.title+' '+c.keywords).toLowerCase().includes(q));active=0;results.replaceChildren();
  if(!matches.length){const p=document.createElement('p');p.textContent='No matching sections.';results.append(p);highlight();return}
  matches.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.id='command-choice-'+i;b.setAttribute('role','option');b.textContent=c.title;const arrow=document.createElement('span');arrow.textContent='↗';b.append(arrow);b.addEventListener('click',()=>go(c));results.append(b)});highlight();
 }
 function openPalette(){if(palette.open)return;if(document.querySelector('dialog[open]'))return;previous=document.activeElement;input.value='';palette.showModal();render();input.focus()}
 $('command-open').addEventListener('click',openPalette);
 $('command-menu').addEventListener('click',openPalette);
 $('command-close').addEventListener('click',()=>palette.close());
 palette.addEventListener('click',e=>{if(e.target===palette){const r=palette.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)palette.close()}});
 palette.addEventListener('close',()=>{const target=previous?.getClientRects().length?previous:$('toggle');target?.focus({preventScroll:true})});
 input.addEventListener('input',render);
 input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(matches.length){active=(active+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;highlight()}}else if(e.key==='Enter'){e.preventDefault();go(matches[active])}});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(palette.open)palette.close();else openPalette()}});
})();
