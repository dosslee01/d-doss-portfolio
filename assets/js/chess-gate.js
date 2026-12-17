/* Chess Gate — mate-in-one entry challenge.
   Fun visitor interaction only; it is not website security. */
(function () {
  "use strict";
  if (typeof document === "undefined") return;

  var config = window.CHESS_GATE || {};
  var storageKey = "dDossChessGatePassed";
  var remember = config.remember || "session";
  try {
    if (remember === "session" && sessionStorage.getItem(storageKey) === "1") return;
    if (remember === "day" && Date.now() - Number(localStorage.getItem(storageKey)) < 86400000) return;
  } catch (_) {}

  var files = "abcdefgh";
  var pieces = { K:"♔", Q:"♕", R:"♖", B:"♗", N:"♘", P:"♙", k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟︎" };
  var start = [
    "........",
    "........",
    "......k.",
    ".....QK.",
    "........",
    "........",
    "........",
    "........"
  ];
  // Position: White king g6, White queen f7, Black king h8. Qf8 is mate.
  var board = start.map(function (row) { return row.split(""); });
  var selected = null, moves = 0, finished = false, hintUsed = false;

  var style = document.createElement("style");
  style.textContent = [
    "html.cg-lock,html.cg-lock body{overflow:hidden!important}",
    "#chess-gate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;overflow:auto;padding:20px;box-sizing:border-box;background:radial-gradient(ellipse at 50% 20%,#263449 0%,#111923 48%,#080c12 100%);color:#f7f8fb;font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif}",
    "#chess-gate *{box-sizing:border-box}",
    "#chess-gate .cg-card{width:min(100%,480px);padding:clamp(18px,4vw,30px);border:1px solid #ffffff22;border-radius:22px;background:linear-gradient(145deg,#ffffff12,#ffffff06);box-shadow:0 24px 80px #0009;text-align:center;backdrop-filter:blur(18px)}",
    "#chess-gate .cg-eyebrow{margin:0 0 8px;color:#9db6d2;font-size:11px;font-weight:800;letter-spacing:.22em;text-transform:uppercase}",
    "#chess-gate h1{margin:0;font-size:clamp(25px,6vw,36px);letter-spacing:-.04em;font-weight:800}",
    "#chess-gate .cg-sub{margin:9px 0 18px;color:#c1cad6;font-size:14px;line-height:1.55}",
    "#chess-gate .cg-status{display:inline-flex;align-items:center;gap:8px;margin-bottom:13px;padding:7px 12px;border:1px solid #ffffff1c;border-radius:99px;background:#ffffff0c;color:#dbe5f1;font-size:12px;font-weight:700}",
    "#chess-gate .cg-dot{width:7px;height:7px;border-radius:50%;background:#86c5a0;box-shadow:0 0 12px #86c5a0}",
    "#chess-gate .cg-board{width:min(82vw,390px);aspect-ratio:1;margin:auto;display:grid;grid-template-columns:repeat(8,1fr);overflow:hidden;border:5px solid #111923;border-radius:10px;box-shadow:0 15px 38px #0008;user-select:none}",
    "#chess-gate .cg-square{position:relative;display:flex;align-items:center;justify-content:center;min-width:0;padding:0;border:0;border-radius:0;font-family:'Segoe UI Symbol','DejaVu Sans',serif;font-size:clamp(25px,8vw,49px);line-height:1;cursor:pointer}",
    "#chess-gate .cg-light{background:#e8dfce}#chess-gate .cg-dark{background:#718a78}",
    "#chess-gate .cg-white{color:#fffdf7;text-shadow:0 1px 2px #20252b,1px 0 1px #20252b,-1px 0 1px #20252b}",
    "#chess-gate .cg-black{color:#171b20;text-shadow:0 1px 0 #ffffff55}",
    "#chess-gate .cg-selected{box-shadow:inset 0 0 0 5px #f3c95e}",
    "#chess-gate .cg-target:after{content:'';position:absolute;width:23%;aspect-ratio:1;border-radius:50%;background:#183d2c99}",
    "#chess-gate .cg-check{box-shadow:inset 0 0 0 100px #d34e4e88}",
    "#chess-gate .cg-message{min-height:24px;margin:14px 0 12px;color:#d6deea;font-size:13px}",
    "#chess-gate .cg-actions{display:flex;justify-content:center;gap:9px;flex-wrap:wrap}",
    "#chess-gate button.cg-action{padding:10px 15px;border:1px solid #ffffff2c;border-radius:10px;background:#ffffff10;color:#f6f8fb;font:600 13px inherit;cursor:pointer;transition:background .2s,transform .2s}",
    "#chess-gate button.cg-action:hover{background:#ffffff20;transform:translateY(-1px)}",
    "#chess-gate button.cg-primary{border-color:#d9c18a;background:#d9c18a;color:#171b20}",
    "#chess-gate .cg-foot{margin:17px 0 0;color:#8492a4;font-size:11px}",
    "#chess-gate.cg-leaving{opacity:0;transform:scale(1.02);transition:opacity .45s,transform .45s;pointer-events:none}"
  ].join("");
  document.head.appendChild(style);
  document.documentElement.classList.add("cg-lock");

  var gate = document.createElement("section");
  gate.id = "chess-gate";
  gate.setAttribute("role", "dialog");
  gate.setAttribute("aria-modal", "true");
  gate.setAttribute("aria-label", "Chess challenge");
  gate.innerHTML = '<div class="cg-card"><p class="cg-eyebrow">A little challenge before you enter</p><h1></h1><p class="cg-sub"></p><div class="cg-status"><span class="cg-dot"></span><span class="cg-turn">White to move · Mate in one</span></div><div class="cg-board" role="group" aria-label="Chessboard"></div><p class="cg-message" aria-live="polite">Find the move that checkmates the black king.</p><div class="cg-actions"><button class="cg-action" data-action="hint" type="button">Show hint</button><button class="cg-action" data-action="reset" type="button">Reset puzzle</button><button class="cg-action cg-primary" data-action="enter" type="button" hidden>Enter portfolio</button></div><p class="cg-foot">Find checkmate in one move to unlock the portfolio.</p></div>';
  document.body.appendChild(gate);
  gate.querySelector("h1").textContent = config.title || "Checkmate to enter";
  gate.querySelector(".cg-sub").textContent = config.subtitle || "One move. One checkmate. Then you're in.";

  var boardEl = gate.querySelector(".cg-board");
  var messageEl = gate.querySelector(".cg-message");
  var enterBtn = gate.querySelector('[data-action="enter"]');

  function render() {
    boardEl.innerHTML = "";
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var sq = document.createElement("button");
        var p = board[r][c];
        sq.type = "button";
        sq.className = "cg-square " + ((r + c) % 2 ? "cg-dark" : "cg-light");
        if (selected && selected[0] === r && selected[1] === c) sq.classList.add("cg-selected");
        if (selected && selected[0] === 1 && selected[1] === 5 && r === 0 && c === 5) sq.classList.add("cg-target");
        if (r === 0 && c === 7 && finished) sq.classList.add("cg-check");
        if (p) {
          var span = document.createElement("span");
          span.className = p === p.toUpperCase() ? "cg-white" : "cg-black";
          span.textContent = pieces[p];
          sq.appendChild(span);
        }
        sq.setAttribute("aria-label", files[c] + (8-r) + (p ? " " + p : " empty"));
        sq.dataset.r = r; sq.dataset.c = c;
        boardEl.appendChild(sq);
      }
    }
  }
  function reset() {
    board = start.map(function (row) { return row.split(""); });
    selected = null; moves = 0; finished = false; hintUsed = false;
    enterBtn.hidden = true;
    gate.querySelector('[data-action="hint"]').hidden = false;
    gate.querySelector(".cg-turn").textContent = "White to move · Mate in one";
    messageEl.textContent = "Find the move that checkmates the black king.";
    render();
  }
  function win() {
    finished = true;
    selected = null;
    gate.querySelector(".cg-turn").textContent = "Checkmate · Challenge solved";
    messageEl.textContent = "Beautiful move! You found checkmate. Welcome to my portfolio.";
    messageEl.style.color = "#9ee6b2";
    enterBtn.hidden = false;
    gate.querySelector('[data-action="hint"]').hidden = true;
    render();
  }
  function choose(r,c) {
    if (finished) return;
    if (selected && selected[0] === 1 && selected[1] === 5 && r === 0 && c === 5) {
      // Qf8#: the queen moves from f7 to f8 and mates the king on h8.
      board[1][5] = ".";
      board[0][5] = "Q";
      moves++;
      win();
      return;
    }
    if (board[r][c] === "Q" && r === 1 && c === 5) {
      selected = [r,c];
      messageEl.style.color = "";
      messageEl.textContent = "Queen selected. Find the checkmating square.";
    } else {
      selected = null;
      messageEl.style.color = "";
      messageEl.textContent = "That move is not checkmate. Select the white queen and try again.";
    }
    render();
  }
  function unlock() {
    try {
      if (remember === "session") sessionStorage.setItem(storageKey, "1");
      else if (remember === "day") localStorage.setItem(storageKey, String(Date.now()));
    } catch (_) {}
    document.documentElement.classList.remove("cg-lock");
    gate.classList.add("cg-leaving");
    window.setTimeout(function () { gate.remove(); style.remove(); }, 480);
  }
  boardEl.addEventListener("click", function (event) {
    var sq = event.target.closest(".cg-square");
    if (sq) choose(Number(sq.dataset.r), Number(sq.dataset.c));
  });
  gate.addEventListener("click", function (event) {
    var action = event.target.getAttribute("data-action");
    if (action === "hint" && !finished) {
      hintUsed = true;
      selected = [1,5];
      messageEl.style.color = "#f3d58b";
      messageEl.textContent = "Hint: move the queen from f7 straight up to f8.";
      render();
    } else if (action === "reset") {
      messageEl.style.color = "";
      reset();
    } else if (action === "enter" && finished) {
      unlock();
    }
  });
  reset();
})();