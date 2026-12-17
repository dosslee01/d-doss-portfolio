/* 20-puzzle random mate-in-one Chess Gate. Browser-side visitor challenge only. */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  var cfg = window.CHESS_GATE || {};
  var remember = cfg.remember || "never";
  var puzzles = [
    ["k.K.Q.../......../......../......../......../......../......../........","e8a4"],
    ["k.K..Q../......../......../......../......../......../......../........","f8a3"],
    ["k.K...Q./......../......../......../......../......../......../........","g8a2"],
    ["k.K....Q/......../......../......../......../......../......../........","h8a1"],
    ["k.K...../.......Q/......../......../......../......../......../........","h7b7"],
    ["..K...../k......./..Q...../......../......../......../......../........","c6b7"],
    ["k.K...../......../......Q./......../......../......../......../........","g6a6"],
    ["k.K...../......../.......Q/......../......../......../......../........","h6a6"],
    ["..K...../k......./......../....Q.../......../......../......../........","e5a5"],
    ["k.K...../......../......../.....Q../......../......../......../........","f5a5"],
    ["..K...../k......./......../.....Q../......../......../......../........","f5a5"],
    ["k.K...../......../......../......Q./......../......../......../........","g5a5"],
    ["..K...../k......./......../......Q./......../......../......../........","g5a5"],
    ["k.K...../......../......../.......Q/......../......../......../........","h5a5"],
    ["..K...../k......./......../.......Q/......../......../......../........","h5a5"],
    ["..K...../k......./......../......../....Q.../......../......../........","e4b7"],
    ["k.K...../......../......../......../......Q./......../......../........","g4a4"],
    ["k.K...../......../......../......../.......Q/......../......../........","h4a4"],
    ["..K...../k......./......../......../......../.Q....../......../........","b3b7"],
    ["..K...../k......./......../......../......../..Q...../......../........","c3a5"]
  ];
  var chosen = puzzles[Math.floor(Math.random() * puzzles.length)];
  var solution = chosen[1];
  var board = chosen[0].split("/").map(function (row) { return row.split(""); });
  var glyph = {K:"♔",Q:"♕",k:"♚"};
  var files = "abcdefgh", selected = null, solved = false, hintShown = false;
  function sqName(r,c){return files[c]+(8-r);}
  function coords(s){return [8-Number(s[1]),files.indexOf(s[0])];}
  function pathClear(fr,fc,tr,tc){
    var dr=Math.sign(tr-fr),dc=Math.sign(tc-fc),r=fr+dr,c=fc+dc;
    while(r!==tr||c!==tc){if(board[r][c]!==".")return false;r+=dr;c+=dc;}
    return true;
  }
  function isLegal(from,to){
    var p=board[from[0]][from[1]], target=board[to[0]][to[1]];
    if(!p||p==="."||target==="k"||target==="K")return false;
    var dr=to[0]-from[0],dc=to[1]-from[1];
    if(p==="K")return Math.max(Math.abs(dr),Math.abs(dc))===1;
    if(p==="Q")return (dr===0||dc===0||Math.abs(dr)===Math.abs(dc))&&(dr!==0||dc!==0)&&pathClear(from[0],from[1],to[0],to[1]);
    return false;
  }
  function isAttacked(r,c,b){
    var wk=null,wq=null;
    for(var y=0;y<8;y++)for(var x=0;x<8;x++){if(b[y][x]==="K")wk=[y,x];if(b[y][x]==="Q")wq=[y,x];}
    if(wk&&Math.max(Math.abs(wk[0]-r),Math.abs(wk[1]-c))===1)return true;
    if(wq){
      var dr=r-wq[0],dc=c-wq[1];
      if((dr===0||dc===0||Math.abs(dr)===Math.abs(dc))&&(dr!==0||dc!==0)){
        var sr=Math.sign(dr),sc=Math.sign(dc),yy=wq[0]+sr,xx=wq[1]+sc,clear=true;
        while(yy!==r||xx!==c){if(b[yy][xx]!=="."){clear=false;break;}yy+=sr;xx+=sc;}
        if(clear)return true;
      }
    }
    return false;
  }
  function checkmateAfter(from,to){
    var b=board.map(function(row){return row.slice();});
    b[to[0]][to[1]]=b[from[0]][from[1]];b[from[0]][from[1]]=".";
    var bk=null;for(var r=0;r<8;r++)for(var c=0;c<8;c++)if(b[r][c]==="k")bk=[r,c];
    if(!bk||!isAttacked(bk[0],bk[1],b))return false;
    for(var dr=-1;dr<=1;dr++)for(var dc=-1;dc<=1;dc++){
      if(!dr&&!dc)continue;
      var nr=bk[0]+dr,nc=bk[1]+dc;
      if(nr<0||nr>7||nc<0||nc>7)continue;
      if(b[nr][nc]==="K"||b[nr][nc]==="k")continue;
      if(b[nr][nc]==="Q"&&isAttacked(nr,nc,b))continue;
      if(b[nr][nc]==="."&&!isAttacked(nr,nc,b))return false;
    }
    return true;
  }
  var style=document.createElement("style");
  style.textContent=[
    "html.cg-lock,html.cg-lock body{overflow:hidden!important}",
    "#chess-gate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;overflow:auto;padding:20px;box-sizing:border-box;background:radial-gradient(ellipse at 50% 18%,#29394f 0%,#111923 52%,#080c12 100%);color:#f7f8fb;font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif}",
    "#chess-gate *{box-sizing:border-box}#chess-gate .cg-card{width:min(100%,490px);padding:clamp(18px,4vw,30px);border:1px solid #ffffff24;border-radius:23px;background:linear-gradient(145deg,#ffffff13,#ffffff07);box-shadow:0 24px 80px #0009;text-align:center;backdrop-filter:blur(18px)}",
    "#chess-gate .cg-kicker{margin:0 0 8px;color:#a8bfd8;font-size:11px;font-weight:800;letter-spacing:.2em;text-transform:uppercase}#chess-gate h1{margin:0;font-size:clamp(25px,6vw,36px);letter-spacing:-.04em;font-weight:800}",
    "#chess-gate .cg-sub{margin:9px 0 16px;color:#c1cad6;font-size:14px;line-height:1.55}#chess-gate .cg-task{display:flex;justify-content:space-between;gap:12px;margin:0 auto 12px;width:min(82vw,400px);color:#d8e2ee;font-size:12px;font-weight:700}",
    "#chess-gate .cg-board{width:min(82vw,400px);aspect-ratio:1;margin:auto;display:grid;grid-template-columns:repeat(8,1fr);overflow:hidden;border:5px solid #111923;border-radius:10px;box-shadow:0 15px 38px #0008;user-select:none}",
    "#chess-gate .cg-square{position:relative;display:flex;align-items:center;justify-content:center;min-width:0;padding:0;border:0;border-radius:0;font-family:'Segoe UI Symbol','DejaVu Sans',serif;font-size:clamp(25px,8vw,49px);line-height:1;cursor:pointer}",
    "#chess-gate .cg-light{background:#e8dfce}#chess-gate .cg-dark{background:#718a78}#chess-gate .cg-white{color:#fffdf7;text-shadow:0 1px 2px #20252b,1px 0 1px #20252b,-1px 0 1px #20252b}#chess-gate .cg-black{color:#171b20}",
    "#chess-gate .cg-selected{box-shadow:inset 0 0 0 5px #f3c95e}#chess-gate .cg-target:after{content:'';position:absolute;width:23%;aspect-ratio:1;border-radius:50%;background:#183d2c99}",
    "#chess-gate .cg-message{min-height:24px;margin:14px 0 12px;color:#d6deea;font-size:13px}#chess-gate .cg-actions{display:flex;justify-content:center;gap:9px;flex-wrap:wrap}",
    "#chess-gate button.cg-action{padding:10px 15px;border:1px solid #ffffff2c;border-radius:10px;background:#ffffff10;color:#f6f8fb;font:600 13px system-ui;cursor:pointer}#chess-gate button.cg-action:hover{background:#ffffff20}",
    "#chess-gate button.cg-primary{border-color:#d9c18a;background:#d9c18a;color:#171b20}#chess-gate .cg-foot{margin:17px 0 0;color:#8492a4;font-size:11px}#chess-gate.cg-leaving{opacity:0;transform:scale(1.02);transition:opacity .45s,transform .45s;pointer-events:none}"
  ].join("");
  document.head.appendChild(style);
  document.documentElement.classList.add("cg-lock");
  var gate=document.createElement("section");gate.id="chess-gate";gate.setAttribute("role","dialog");gate.setAttribute("aria-modal","true");
  gate.innerHTML='<div class="cg-card"><p class="cg-kicker">Portfolio entry challenge</p><h1></h1><p class="cg-sub"></p><div class="cg-task"><span>RANDOM TASK</span><span>Mate in one move</span></div><div class="cg-board"></div><p class="cg-message" aria-live="polite">Find the one move that checkmates the black king.</p><div class="cg-actions"><button class="cg-action" data-action="hint" type="button">Need a hint?</button><button class="cg-action" data-action="reset" type="button">Reset task</button><button class="cg-action cg-primary" data-action="enter" type="button" hidden>Enter portfolio</button></div><p class="cg-foot">A new random chess task is selected whenever the page is opened.</p></div>';
  document.body.appendChild(gate);
  gate.querySelector("h1").textContent=cfg.title||"Checkmate to enter";
  gate.querySelector(".cg-sub").textContent=cfg.subtitle||"Solve the chess task in one move to unlock my portfolio.";
  var boardEl=gate.querySelector(".cg-board"),msg=gate.querySelector(".cg-message"),enter=gate.querySelector('[data-action="enter"]');
  function render(){
    boardEl.innerHTML="";
    for(var r=0;r<8;r++)for(var c=0;c<8;c++){
      var btn=document.createElement("button"),p=board[r][c];btn.type="button";btn.className="cg-square "+((r+c)%2?"cg-dark":"cg-light");
      if(selected&&selected[0]===r&&selected[1]===c)btn.classList.add("cg-selected");
      if(selected&&selected[0]===coords(solution)[0]&&selected[1]===coords(solution)[1]&&r===coords(solution.slice(2))[0]&&c===coords(solution.slice(2))[1])btn.classList.add("cg-target");
      if(p!=="."){var span=document.createElement("span");span.className=p===p.toUpperCase()?"cg-white":"cg-black";span.textContent=glyph[p];btn.appendChild(span);}
      btn.dataset.r=r;btn.dataset.c=c;btn.setAttribute("aria-label",sqName(r,c)+(p==="."?" empty":" "+p));boardEl.appendChild(btn);
    }
  }
  function reset(){selected=null;solved=false;hintShown=false;enter.hidden=true;gate.querySelector('[data-action="hint"]').hidden=false;msg.style.color="";msg.textContent="Find the one move that checkmates the black king.";render();}
  function finish(){solved=true;selected=null;msg.style.color="#9ee6b2";msg.textContent="Checkmate! Excellent move. Your portfolio is unlocked.";enter.hidden=false;gate.querySelector('[data-action="hint"]').hidden=true;render();}
  function selectSquare(r,c){
    if(solved)return;
    if(selected&&selected[0]===r&&selected[1]===c){selected=null;render();return;}
    if(selected){
      var from=sqName(selected[0],selected[1]),to=sqName(r,c),attempt=from+to;
      if(isLegal(selected,[r,c])&&attempt===solution&&checkmateAfter(selected,[r,c])){
        board[r][c]=board[selected[0]][selected[1]];board[selected[0]][selected[1]]=".";finish();
      }else{
        selected=null;msg.style.color="#f1a0a0";msg.textContent="Not checkmate. Try another move — you only need one move.";render();
      }
      return;
    }
    if(board[r][c]==="K"||board[r][c]==="Q"){selected=[r,c];msg.style.color="";msg.textContent="Piece selected. Now choose its destination.";render();}
    else{msg.style.color="#f1a0a0";msg.textContent="Select a white piece first."; }
  }
  boardEl.addEventListener("click",function(e){var b=e.target.closest(".cg-square");if(b)selectSquare(+b.dataset.r,+b.dataset.c);});
  gate.addEventListener("click",function(e){
    var action=e.target.getAttribute("data-action");
    if(action==="hint"&&!solved){var from=coords(solution.slice(0,2));selected=from;msg.style.color="#f3d58b";msg.textContent="Hint: select the highlighted piece, then move it to "+solution.slice(2,4)+".";render();}
    if(action==="reset")reset();
    if(action==="enter"&&solved){
      try{if(remember==="session")sessionStorage.setItem("dDossChessGatePassed","1");else if(remember==="day")localStorage.setItem("dDossChessGatePassed",String(Date.now()));}catch(_){}
      document.documentElement.classList.remove("cg-lock");gate.classList.add("cg-leaving");setTimeout(function(){gate.remove();style.remove();},480);
    }
  });
  reset();
})();