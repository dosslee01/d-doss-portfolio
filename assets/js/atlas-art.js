/* Five distinct, lightweight 3D point-and-line sculptures. No images, video or dependencies. */
(() => {
 'use strict';
 const TAU=Math.PI*2, reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const mix=(a,b,t)=>a+(b-a)*t;
 const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 function model(){return {points:[],lines:[],pulses:[]}}
 function dot(m,p,r=.8,a=.65){m.points.push({p,r,a})}
 function line(m,a,b,opacity=.32,width=.8){m.lines.push({a,b,opacity,width})}
 function dotted(m,a,b,step=.075,r=.8,alpha=.65){
  const n=Math.max(1,Math.ceil(Math.hypot(...a.map((v,i)=>v-b[i]))/step));
  for(let j=0;j<=n;j++)dot(m,lerp(a,b,j/n),r,alpha)
 }
 function trail(m,a,b,offset=0){line(m,a,b,.16);m.pulses.push({a,b,offset})}
 function box(m,c,d,grid=true){
  const [x,y,z]=c,[w,h,l]=d.map(v=>v/2);
  const p=[[-w,-h,-l],[w,-h,-l],[w,h,-l],[-w,h,-l],[-w,-h,l],[w,-h,l],[w,h,l],[-w,h,l]].map(v=>v.map((n,i)=>n+c[i]));
  for(const [a,b] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]){line(m,p[a],p[b],.42);dotted(m,p[a],p[b],.075,.78,.55)}
  if(grid)for(const s of [-1,1]){
   for(let i=-w+.07;i<w;i+=.09)for(let j=-h+.07;j<h;j+=.08)dot(m,[x+i,y+j,z+s*l],.65,.30);
   for(let i=-w+.07;i<w;i+=.11)for(let j=-l+.07;j<l;j+=.11)dot(m,[x+i,y+s*h,z+j],.63,.24);
  }
 }
 function ring(m,r,center,orientation=0,alpha=.35){
  for(let j=0;j<100;j++){
   const a=j/100*TAU,p=[Math.cos(a)*r,Math.sin(a)*r,0];
   const q=orientation===1?[p[0],0,p[1]]:orientation===2?[0,p[0],p[1]]:p;
   dot(m,q.map((v,i)=>v+center[i]),.66,alpha)
  }
 }
 function about(){
  const m=model(),nodes=[],n=18,golden=Math.PI*(3-Math.sqrt(5));
  for(let i=0;i<n;i++){
   const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*golden;
   nodes.push([Math.cos(a)*r*1.58,y*1.27,Math.sin(a)*r*1.30])
  }
  nodes.forEach((p,i)=>{
   dot(m,p,2.7,.95);trail(m,[0,0,0],p,i*.13);
   for(let j=i+1;j<n;j++)if(Math.hypot(...p.map((v,k)=>v-nodes[j][k]))<1.30){line(m,p,nodes[j],.27);dotted(m,p,nodes[j],.105,.69,.31)}
  });
  for(let i=0;i<220;i++){const y=1-2*(i+.5)/220,r=Math.sqrt(1-y*y),a=i*golden;dot(m,[Math.cos(a)*r*.38,y*.38,Math.sin(a)*r*.38],.95,.8)}
  ring(m,1.72,[0,0,0],1,.25);
  return m
 }
 function project(){
  const m=model();box(m,[0,-.86,0],[1.75,.33,.95]);
  for(const x of [-.58,.58]){
   dotted(m,[x,-.68,-.30],[x,.21,-.30],.045,1.3,.86);
   line(m,[x,-.68,-.30],[x,.21,-.30],.7,1.25)
  }
  for(let i=0;i<7;i++)dot(m,[-.55+i*.18,-.86,.49],1.5,.95);
  for(let i=0;i<4;i++){
   const r=.48+i*.36;
   for(let j=0;j<=44;j++){
    const a=Math.PI*.20+j/44*Math.PI*.60,p=[Math.cos(a)*r,.10+Math.sin(a)*r,0];
    dot(m,p,1.1,.40+i*.08);
    if(j>0){const b=a-Math.PI*.60/44;line(m,[Math.cos(b)*r,.10+Math.sin(b)*r,0],p,.17)}
   }
  }
  ring(m,1.49,[0,-1.16,0],1,.28);
  m.wave=true;return m
 }
 function experience(){
  const m=model();
  for(let row=0;row<3;row++){
   const y=-.76+row*.73;box(m,[0,y,0],[1.88,.53,1.02]);
   // front faces: vents, drive bays and indicator lamps
   for(let i=0;i<14;i++)for(let j=0;j<3;j++)dot(m,[-.79+i*.085,y-.10+j*.10,.522],.94,.64);
   for(let k=0;k<2;k++){
    const a=[.42+k*.25,y-.11,.53],b=[.60+k*.25,y-.11,.53],c=[b[0],y+.11,.53],d=[a[0],y+.11,.53];
    line(m,a,b,.75);line(m,b,c,.75);line(m,c,d,.75);line(m,d,a,.75);dot(m,[(a[0]+b[0])/2,y,.54],1.7,.95)
   }
  }
  for(const x of [-1.03,1.03])for(const z of [-.59,.59])dotted(m,[x,-1.15,z],[x,1.07,z],.06,.9,.45);
  ring(m,1.52,[0,-1.14,0],1,.3);
  m.status=true;return m
 }
 function education(){
  const m=model();
  // Open book, curved page surfaces and layered page edges.
  const page=(side,u,v,layer=0)=>[side*u*1.31,-.19+Math.sin(u*Math.PI)*.37-layer,v*1.55];
  for(const side of [-1,1]){
   for(let i=0;i<=16;i++)for(let j=0;j<=19;j++)dot(m,page(side,i/16,j/19-.5),.87,.48);
   for(let layer=0;layer<5;layer++)for(const v of [-.5,.5]){
    for(let i=0;i<26;i++)line(m,page(side,i/26,v,layer*.044),page(side,(i+1)/26,v,layer*.044),.43)
   }
   for(let k=0;k<5;k++)for(let i=0;i<23;i++)line(m,page(side,.16+i*.031,-.32+k*.145).map((v,j)=>v+(j===1?.012:0)),page(side,.19+i*.031,-.32+k*.145).map((v,j)=>v+(j===1?.012:0)),.70,1.1);
   dotted(m,page(side,1,-.5),page(side,1,.5),.055,.8,.85)
  }
  line(m,[0,-.20,-.80],[0,-.20,.80],.8,1.1);
  // Mortarboard suspended above the book, with a tassel.
  const corners=[[-.85,.90,0],[0,.90,-.66],[.85,.90,0],[0,.90,.66]];
  for(let i=0;i<4;i++){line(m,corners[i],corners[(i+1)%4],.9,1.1);dotted(m,corners[i],corners[(i+1)%4],.058,1,.85)}
  for(let i=0;i<=16;i++)for(let j=0;j<=16;j++)dot(m,lerp(lerp(corners[0],corners[1],i/16),lerp(corners[3],corners[2],i/16),j/16),.78,.55);
  box(m,[0,.72,0],[.63,.29,.57],false);
  dotted(m,[0,.92,.05],[.84,.92,.03],.06,.8,.8);dotted(m,[.84,.92,.03],[.84,.39,.03],.047,1,.9);
  m.book=true;return m
 }
 function contact(){
  const m=model();box(m,[0,0,0],[2.05,1.37,.15],false);
  for(const z of [-.08,.08]){
   const a=[-1.025,.685,z],b=[1.025,.685,z],c=[1.025,-.685,z],d=[-1.025,-.685,z],center=[0,-.035,z];
   for(const [p,q] of [[a,center],[b,center],[d,[-.39,.20,z]],[c,[.39,.20,z]]]){line(m,p,q,.94,1.15);dotted(m,p,q,.056,1,.85)}
   for(let i=0;i<=23;i++)for(let j=0;j<=15;j++)dot(m,[mix(-1.02,1.02,i/23),mix(-.68,.68,j/15),z],.6,.21);
  }
  ring(m,1.65,[0,0,0],1,.45);ring(m,1.86,[0,0,0],1,.24);
  m.message=true;return m
 }
 // Calculate one safe camera frame across the entire rotation range.
 // Static framing avoids both hard canvas clipping and a distracting zoom while rotating.
 function camera(m){
  return {angle:m.message?-.38:m.wave?-.20:.50,pitch:m.wave?.09:m.book?.65:.27}
 }
 function projection(angle,pitch){
  const ca=Math.cos(angle),sa=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
  return ([x,y,z])=>{
   const xx=x*ca+z*sa,zz=-x*sa+z*ca,yy=y*cp-zz*sp,depth=y*sp+zz*cp,k=5/(5-depth);
   return [xx*k,-yy*k,depth,k]
  };
 }
 function frameBounds(m){
  const corners=m.points.map(d=>d.p);
  for(const l of m.lines)corners.push(l.a,l.b);
  // Include the farthest animated wave, not just the fixed router geometry.
  if(m.wave)for(let i=0;i<=48;i++){const a=Math.PI*.20+i/48*Math.PI*.60;corners.push([Math.cos(a)*1.68,.10+Math.sin(a)*1.68,.035])}
  const cam=camera(m),bounds={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
  for(let i=0;i<=16;i++)for(let j=0;j<=8;j++){
   const project=projection(cam.angle-.43+i*.86/16,cam.pitch-.08+j*.16/8);
   for(const p of corners){const [x,y]=project(p);bounds.left=Math.min(bounds.left,x);bounds.right=Math.max(bounds.right,x);bounds.top=Math.min(bounds.top,y);bounds.bottom=Math.max(bounds.bottom,y)}
  }
  return bounds
 }
 const builders={network:about,wifi:project,servers:experience,book:education,mail:contact};
 const items=[...document.querySelectorAll('.section-art[data-art]')].map(el=>{
  const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
  const m=builders[el.dataset.art]();return {el,canvas,ctx,m,bounds:frameBounds(m),active:false,w:0,h:0,phase:0}
 }).filter(s=>s.ctx);
 function draw(s,time){
  const {ctx,w,h,m}=s;if(!w||!h)return;
  ctx.clearRect(0,0,w,h);
  const anim=reduce.matches?0:time,cam=camera(m),bounds=s.bounds;
  const view=projection(cam.angle+Math.sin(anim*.32)*.20+(reduce.matches?0:(s.el.scrollTurn||0)),cam.pitch+Math.sin(anim*.24)*.08);
  const pad=Math.max(12,Math.min(w,h)*.06),size=Math.min((w-2*pad)/(bounds.right-bounds.left),(h-2*pad)/(bounds.bottom-bounds.top))*.99;
  const ox=w/2-(bounds.left+bounds.right)*size/2,oy=h/2-(bounds.top+bounds.bottom)*size/2;
  const project=p=>{const [x,y,depth,k]=view(p);return [ox+x*size,oy+y*size,depth,k]};
  const shade=z=>clamp(.85+z*.18,.40,1);
  const stroke=(a,b,opacity,width)=>{
   const p=project(a),q=project(b);ctx.strokeStyle='rgba(239,245,250,'+clamp(opacity*1.45*shade((p[2]+q[2])/2))+')';ctx.lineWidth=width*1.10;
   ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()
  };
  const pixel=(p,r,opacity)=>{
   const [x,y,z,k]=p;ctx.globalAlpha=clamp(opacity*1.23*shade(z));ctx.beginPath();ctx.arc(x,y,Math.max(.45,r*k*clamp(size/75,.77,1.42)),0,TAU);ctx.fill()
  };
  // A gentle radial bloom around each animated sculpture.
  const glow=ctx.createRadialGradient(w*.5,h*.49,0,w*.5,h*.49,Math.min(w,h)*.45);glow.addColorStop(0,'rgba(227,239,249,.062)');glow.addColorStop(1,'rgba(227,239,249,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  m.lines.forEach(l=>stroke(l.a,l.b,l.opacity,l.width));
  ctx.fillStyle='#f5f8fb';
  const points=m.points.map(d=>({p:project(d.p),r:d.r,a:d.a})).sort((a,b)=>a.p[2]-b.p[2]);
  for(const d of points)pixel(d.p,d.r,d.a);
  for(const p of m.pulses){const t=(anim*.30+p.offset)%1;pixel(project(lerp(p.a,p.b,t)),1.8,.95)}
  if(m.wave)for(let i=0;i<4;i++){
   const phase=(anim*.33+i*.25)%1,r=.35+phase*1.33;
   for(let j=0;j<48;j++){
    const a=Math.PI*.20+j/47*Math.PI*.60;pixel(project([Math.cos(a)*r,.10+Math.sin(a)*r,.035]),1.45,(1-phase)*.89)
   }
  }
  if(m.status)for(let i=0;i<3;i++)pixel(project([.51,-.76+i*.73,.55]),2.1,.55+.45*Math.sin(anim*2.8+i));
  if(m.message){const a=anim*.75;pixel(project([Math.cos(a)*1.65,0,Math.sin(a)*1.65]),2.6,.95)}
  ctx.globalAlpha=1;
 }
 function resize(s){
  const r=s.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
  s.w=r.width;s.h=r.height;if(!s.w||!s.h)return;
  s.canvas.width=Math.round(s.w*dpr);s.canvas.height=Math.round(s.h*dpr);
  s.ctx.setTransform(dpr,0,0,dpr,0,0);draw(s,s.phase)
 }
 let raf=0,last=0;
 function tick(now){
  raf=0;
  if(document.hidden||reduce.matches)return;
  const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
  for(const s of items)if(s.active){s.phase+=dt;draw(s,s.phase)}
  if(items.some(s=>s.active))raf=requestAnimationFrame(tick);else last=0;
 }
 function schedule(){
  if(document.hidden||reduce.matches||!items.some(s=>s.active)){if(raf)cancelAnimationFrame(raf);raf=0;last=0;return}
  if(!raf){last=0;raf=requestAnimationFrame(tick)}
 }
 const visibility=new IntersectionObserver(entries=>{for(const e of entries){const s=items.find(v=>v.el===e.target);if(s)s.active=e.isIntersecting}schedule()},{threshold:.05});
 const sizing=new ResizeObserver(entries=>{for(const e of entries){const s=items.find(v=>v.el===e.target);if(s)resize(s)}});
 for(const s of items){resize(s);visibility.observe(s.el);sizing.observe(s.el)}
 document.addEventListener('visibilitychange',schedule);
 reduce.addEventListener('change',()=>{items.forEach(s=>draw(s,s.phase));schedule()});
})();

