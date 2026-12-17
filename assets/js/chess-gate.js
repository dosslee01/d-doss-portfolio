/*!
 * Chess Gate - visitors must find a checkmate-in-one before they can enter your website.
 *
 * USE: put this line as the first script inside <head> of every page you want to protect:
 *   <script src="chess-gate.js"><\/script>
 *
 * OPTIONS (optional, put BEFORE the script line):
 *   <script>window.CHESS_GATE={title:'Checkmate to enter',subtitle:'Solve to open my portfolio',remember:'session',sound:true}</script>
 *   remember: 'session' = ask once per browser tab, 'day' = ask once every 24 hours, 'never' = ask on every page load
 *
 * NOTE: this runs in the visitor's browser, so it is a fun entry puzzle, not real security.
 */
(function(){
'use strict';
var N=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
var K8=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
function isW(p){return p<'a'}
function ok(r,c){return r>=0&&r<8&&c>=0&&c<8}
function att(b,s,byW){
  var r=s>>3,c=s&7,pr=r+(byW?1:-1),k,dc,dr;
  for(k=-1;k<=1;k+=2){dc=c+k;if(ok(pr,dc)&&b[pr*8+dc]===(byW?'P':'p'))return true}
  for(k=0;k<8;k++){var rr=r+N[k][0],cc=c+N[k][1];if(ok(rr,cc)&&b[rr*8+cc]===(byW?'N':'n'))return true}
  for(k=0;k<8;k++){
    dr=K8[k][0];dc=K8[k][1];
    var r2=r+dr,c2=c+dc,d=1;
    while(ok(r2,c2)){
      var p=b[r2*8+c2];
      if(p){
        var t=p.toLowerCase();
        if(isW(p)===byW&&(t==='q'||(dr&&dc?t==='b':t==='r')||(d===1&&t==='k')))return true;
        break;
      }
      r2+=dr;c2+=dc;d++;
    }
  }
  return false;
}
function gen(b,i){
  var p=b[i],w=isW(p),t=p.toLowerCase(),r=i>>3,c=i&7,m=[],k;
  function add(to,x){var o={f:i,t:to};if(x)for(var q in x)o[q]=x[q];m.push(o)}
  function ally(q){return q&&isW(q)===w}
  function foe(q){return q&&isW(q)!==w}
  if(t==='p'){
    var d=w?-1:1,pr=w?0:7;
    var push=function(to){add(to,(to>>3)===pr?{promo:1}:null)};
    if(ok(r+d,c)&&!b[(r+d)*8+c]){
      push((r+d)*8+c);
      if(r===(w?6:1)&&!b[(r+2*d)*8+c])add((r+2*d)*8+c);
    }
    for(k=-1;k<=1;k+=2){
      var cc=c+k;
      if(ok(r+d,cc)&&foe(b[(r+d)*8+cc]))push((r+d)*8+cc);
    }
  }else if(t==='n'||t==='k'){
    var L=t==='n'?N:K8;
    for(k=0;k<8;k++){var rr=r+L[k][0],c3=c+L[k][1];if(ok(rr,c3)&&!ally(b[rr*8+c3]))add(rr*8+c3)}
  }else{
    for(k=0;k<8;k++){
      var dr=K8[k][0],dc=K8[k][1];
      if(t==='b'&&!(dr&&dc))continue;
      if(t==='r'&&dr&&dc)continue;
      var r2=r+dr,c2=c+dc;
      while(ok(r2,c2)){
        var q=b[r2*8+c2];
        if(ally(q))break;
        add(r2*8+c2);
        if(q)break;
        r2+=dr;c2+=dc;
      }
    }
  }
  return m;
}
function app(b,m){
  var n=b.slice(),p=n[m.f];
  n[m.t]=m.promo?(isW(p)?'Q':'q'):p;
  n[m.f]='';
  return n;
}
function legal(b,i){
  var w=isW(b[i]);
  return gen(b,i).filter(function(m){
    var nb=app(b,m);
    return !att(nb,nb.indexOf(w?'K':'k'),!w);
  });
}
function hasMoves(b,w){
  for(var i=0;i<64;i++){if(b[i]&&isW(b[i])===w&&legal(b,i).length)return true}
  return false;
}
function parseFEN(f){
  var q=f.split(' '),b=[],rows=q[0].split('/');
  rows.forEach(function(row){
    for(var j=0;j<row.length;j++){
      var ch=row[j];
      if(ch>='1'&&ch<='8'){for(var k=0;k<+ch;k++)b.push('')}else b.push(ch);
    }
  });
  return{b:b,w:q[1]==='w'};
}
function isMate(b,mover){
  var opp=!mover;
  return att(b,b.indexOf(opp?'K':'k'),mover)&&!hasMoves(b,opp);
}
function matingMoves(b,w){
  var out=[];
  for(var i=0;i<64;i++){
    if(b[i]&&isW(b[i])===w){
      legal(b,i).forEach(function(m){if(isMate(app(b,m),w))out.push(m)});
    }
  }
  return out;
}

var PUZZLES=[
 "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
 "7k/6pp/8/8/8/8/8/Q5K1 w - - 0 1",
 "6rk/6pp/8/4N3/8/8/8/6K1 w - - 0 1",
 "k7/8/1K6/8/8/8/8/7R w - - 0 1",
 "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
 "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 1",
 "7k/5K2/8/8/8/8/8/6Q1 w - - 0 1",
 "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
 "4r1k1/8/8/8/8/8/5PPP/6K1 b - - 0 1",
 "7k/R7/8/8/8/8/8/1R4K1 w - - 0 1",
 "6k1/5ppp/8/8/8/8/8/1Q4K1 w - - 0 1",
 "7k/6pp/8/8/8/8/8/R5K1 w - - 0 1",
 "6k1/R7/8/8/8/8/8/1R5K w - - 0 1",
 "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1",
 "7k/8/6K1/8/8/8/8/R7 w - - 0 1",
 "7k/R7/5N2/8/8/8/8/6K1 w - - 0 1",
 "6k1/5ppp/8/8/8/8/1Q6/R5K1 w - - 0 1",
 "7k/1R6/8/8/8/8/8/R5K1 w - - 0 1",
 "1r4k1/8/8/8/8/8/r7/6K1 b - - 0 1",
 "7k/6p1/8/8/8/8/1B6/6QK w - - 0 1"
];
var GLYPH={k:'\u265a',q:'\u265b',r:'\u265c',b:'\u265d',n:'\u265e',p:'\u265f'};
var NAME={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'};
function sqName(i){return 'abcdefgh'[i&7]+(8-(i>>3))}

if(typeof document==='undefined'||(typeof module!=='undefined'&&module.exports&&!window)){
  if(typeof module!=='undefined')module.exports={PUZZLES:PUZZLES,parseFEN:parseFEN,matingMoves:matingMoves,legal:legal,app:app,isMate:isMate};
  return;
}

var CFG=window.CHESS_GATE||{};
var TITLE=CFG.title||'Checkmate to enter';
var SUB=CFG.subtitle||'Solve this chess puzzle to open the website.';
var REMEMBER=CFG.remember||'session';
var KEY='chessGatePassed';

function passed(){
  try{
    if(REMEMBER==='session')return sessionStorage.getItem(KEY)==='1';
    if(REMEMBER==='day'){var t=+localStorage.getItem(KEY);return t&&Date.now()-t<864e5}
  }catch(e){}
  return false;
}
function remember(){
  try{
    if(REMEMBER==='session')sessionStorage.setItem(KEY,'1');
    else if(REMEMBER==='day')localStorage.setItem(KEY,String(Date.now()));
  }catch(e){}
}
function pickIndex(){
  var last=-1;
  try{last=+localStorage.getItem('chessGateLast')}catch(e){}
  var i;
  do{i=Math.floor(Math.random()*PUZZLES.length)}while(PUZZLES.length>1&&i===last);
  try{localStorage.setItem('chessGateLast',String(i))}catch(e){}
  return i;
}

if(passed())return;

var hideCss=document.createElement('style');
hideCss.textContent='body{visibility:hidden!important}html.cg-lock{overflow:hidden!important}';
document.documentElement.appendChild(hideCss);
document.documentElement.classList.add('cg-lock');

var css=document.createElement('style');
css.textContent=
'#cg{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 30%,#2b3a55,#0d1119);color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;padding:12px;box-sizing:border-box;overflow:auto;transition:opacity .5s}'+
'#cg.cg-out{opacity:0;pointer-events:none}'+
'#cg .cg-card{width:min(92vw,440px);text-align:center}'+
'#cg h1{margin:0 0 4px;font-size:clamp(1.3rem,5vw,1.8rem)}'+
'#cg .cg-sub{margin:0 0 10px;opacity:.8;font-size:.95rem}'+
'#cg .cg-turn{display:inline-block;margin-bottom:10px;padding:4px 12px;border-radius:999px;background:#ffffff1f;font-weight:700;font-size:.9rem}'+
'#cg .cg-board{--bs:min(88vw,400px);width:var(--bs);height:var(--bs);margin:0 auto;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);border-radius:6px;overflow:hidden;box-shadow:0 10px 30px #0008;user-select:none;touch-action:manipulation}'+
'#cg .cg-sq{position:relative;display:flex;align-items:center;justify-content:center;font-size:calc(var(--bs)/8*.8);line-height:1;cursor:pointer;font-family:"Segoe UI Symbol","Noto Sans Symbols 2","Apple Symbols",serif}'+
'#cg .cg-l{background:#eeeed2}#cg .cg-d{background:#769656}'+
'#cg .cg-sel{box-shadow:inset 0 0 0 100px rgba(80,160,255,.55)}'+
'#cg .cg-hint{box-shadow:inset 0 0 0 100px rgba(40,200,120,.6)}'+
'#cg .cg-mate{box-shadow:inset 0 0 0 100px rgba(230,40,40,.7)}'+
'#cg .cg-dot::after{content:"";position:absolute;width:28%;height:28%;border-radius:50%;background:rgba(0,0,0,.3)}'+
'#cg .cg-cap::after{content:"";position:absolute;inset:6%;border-radius:50%;border:5px solid rgba(0,0,0,.3)}'+
'#cg .cg-w{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000,0 0 1px #000}#cg .cg-b{color:#111}'+
'#cg .cg-msg{min-height:1.5em;margin:12px 0 6px;font-weight:700}'+
'#cg .cg-bad{color:#ff8a8a}#cg .cg-good{color:#8affb0}'+
'#cg .cg-btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}'+
'#cg button{padding:8px 14px;border-radius:8px;border:1px solid #ffffff40;background:#ffffff1a;color:#fff;font:inherit;cursor:pointer}'+
'#cg button:hover{background:#ffffff33}'+
'@keyframes cgshake{0%,100%{transform:none}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}'+
'#cg .cg-shake{animation:cgshake .35s}';
document.documentElement.appendChild(css);

var root=document.createElement('div');
root.id='cg';
root.innerHTML='<div class="cg-card"><h1></h1><p class="cg-sub"></p><div class="cg-turn"></div><div class="cg-board"></div><div class="cg-msg"></div><div class="cg-btns"><button class="cg-new" type="button">Try another puzzle</button><button class="cg-help" type="button">Hint</button></div></div>';
document.documentElement.appendChild(root);
var $=function(s){return root.querySelector(s)};
$('h1').textContent='\u265e '+TITLE;
$('.cg-sub').textContent=SUB;

var S={b:[],w:true,sel:-1,tg:[],tries:0,done:false,flip:false,hint:-1,mate:-1,idx:0};

function load(idx){
  var p=parseFEN(PUZZLES[idx]);
  S.b=p.b;S.w=p.w;S.sel=-1;S.tg=[];S.tries=0;S.done=false;S.flip=!p.w;S.hint=-1;S.mate=-1;S.idx=idx;
  $('.cg-turn').textContent=(p.w?'White':'Black')+' to move: checkmate in one move!';
  msg('','');
  draw();
}
function msg(t,cls){var m=$('.cg-msg');m.textContent=t;m.className='cg-msg '+(cls||'')}
function draw(){
  var h='';
  for(var d=0;d<64;d++){
    var i=S.flip?63-d:d,r=i>>3,c=i&7,p=S.b[i];
    var cls='cg-sq '+((r+c)%2?'cg-d':'cg-l');
    if(i===S.sel)cls+=' cg-sel';
    if(i===S.hint)cls+=' cg-hint';
    if(i===S.mate)cls+=' cg-mate';
    for(var k=0;k<S.tg.length;k++){if(S.tg[k].t===i)cls+=S.b[i]?' cg-cap':' cg-dot'}
    h+='<div class="'+cls+'" data-i="'+i+'">'+(p?'<span class="'+(isW(p)?'cg-w':'cg-b')+'">'+GLYPH[p.toLowerCase()]+'\uFE0E</span>':'')+'</div>';
  }
  $('.cg-board').innerHTML=h;
}
function onSquare(i){
  if(S.done)return;
  var mv=null;
  for(var k=0;k<S.tg.length;k++){if(S.tg[k].t===i)mv=S.tg[k]}
  if(S.sel>=0&&mv){tryMove(mv);return}
  var p=S.b[i];
  if(p&&isW(p)===S.w){S.sel=i;S.tg=legal(S.b,i)}else{S.sel=-1;S.tg=[]}
  draw();
}
function tryMove(mv){
  var nb=app(S.b,mv);
  if(isMate(nb,S.w)){
    S.b=nb;S.sel=-1;S.tg=[];S.done=true;S.hint=-1;
    S.mate=nb.indexOf(S.w?'k':'K');
    draw();
    msg('Checkmate! Welcome in.','cg-good');
    beep();
    setTimeout(open,1400);
  }else{
    S.tries++;S.sel=-1;S.tg=[];
    draw();
    msg('That is not checkmate. Try again!','cg-bad');
    var bd=$('.cg-board');bd.classList.remove('cg-shake');void bd.offsetWidth;bd.classList.add('cg-shake');
    if(S.tries>=3)showHint();
  }
}
function showHint(){
  var mm=matingMoves(S.b,S.w);
  if(!mm.length)return;
  S.hint=mm[0].f;
  var p=S.b[mm[0].f].toLowerCase();
  msg('Hint: look at your '+NAME[p]+' (the green square).','cg-bad');
  draw();
}
function open(){
  remember();
  root.classList.add('cg-out');
  hideCss.remove();
  document.documentElement.classList.remove('cg-lock');
  setTimeout(function(){root.remove();css.remove()},600);
  try{window.dispatchEvent(new CustomEvent('chessgate:passed'))}catch(e){}
  if(typeof CFG.onPass==='function')CFG.onPass();
}
function beep(){
  if(CFG.sound===false)return;
  try{
    var AC=window.AudioContext||window.webkitAudioContext,a=new AC(),t=a.currentTime;
    [523,659,784].forEach(function(f,n){
      var o=a.createOscillator(),g=a.createGain();
      o.type='triangle';o.frequency.value=f;
      g.gain.setValueAtTime(.2,t+n*.12);g.gain.exponentialRampToValueAtTime(.001,t+n*.12+.3);
      o.connect(g);g.connect(a.destination);o.start(t+n*.12);o.stop(t+n*.12+.3);
    });
  }catch(e){}
}

$('.cg-board').addEventListener('click',function(e){
  var el=e.target.closest?e.target.closest('.cg-sq'):null;
  if(el)onSquare(+el.getAttribute('data-i'));
});
$('.cg-new').addEventListener('click',function(){
  var i;do{i=Math.floor(Math.random()*PUZZLES.length)}while(PUZZLES.length>1&&i===S.idx);
  load(i);
});
$('.cg-help').addEventListener('click',function(){if(!S.done)showHint()});

if(CFG.test)window.__chessGate={S:S,onSquare:onSquare,load:load,PUZZLES:PUZZLES,matingMoves:matingMoves,passed:function(){return passed()}};
load(pickIndex());

})();