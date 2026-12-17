/* Full-screen random mate-in-one gate. Uses chess.js for legal chess rules. */
(function () {
  "use strict";

  var puzzles = [
    ["k7/8/2K5/8/8/8/8/1Q6 w - - 0 1", "b1b7"],
    ["k7/8/2K5/8/8/8/1Q6/8 w - - 0 1", "b2b7"],
    ["k7/8/2K5/8/8/1Q6/8/8 w - - 0 1", "b3b7"],
    ["k7/8/2K5/8/1Q6/8/8/8 w - - 0 1", "b4b7"],
    ["k7/8/2K5/1Q6/8/8/8/8 w - - 0 1", "b5b7"],
    ["7k/8/5K2/8/6Q1/8/8/8 w - - 0 1", "g5g7"],
    ["7k/8/5K2/8/8/8/6Q1/8 w - - 0 1", "g2g7"],
    ["7k/8/5K2/8/8/6Q1/8/8 w - - 0 1", "g3g7"],
    ["7k/8/5K2/8/6Q1/8/8/8 w - - 0 1", "g4g7"],
    ["7k/8/5K2/8/8/8/8/6Q1 w - - 0 1", "g1g7"],
    ["6Q1/8/8/8/8/5K2/8/7k w - - 0 1", "g8g2"],
    ["8/6Q1/8/8/8/5K2/8/7k w - - 0 1", "g7g2"],
    ["8/8/6Q1/8/8/5K2/8/7k w - - 0 1", "g6g2"],
    ["8/8/8/6Q1/8/5K2/8/7k w - - 0 1", "g5g2"],
    ["8/8/8/8/6Q1/5K2/8/7k w - - 0 1", "g4g2"],
    ["1Q6/8/8/8/8/2K5/8/k7 w - - 0 1", "b8b2"],
    ["8/1Q6/8/8/8/2K5/8/k7 w - - 0 1", "b7b2"],
    ["8/8/1Q6/8/8/2K5/8/k7 w - - 0 1", "b6b2"],
    ["8/8/8/1Q6/8/2K5/8/k7 w - - 0 1", "b5b2"],
    ["8/8/8/8/1Q6/2K5/8/k7 w - - 0 1", "b4b2"]
  ];

  var pieceGlyph = {
    wK: "♔", wQ: "♕", wR: "♖", wB: "♗", wN: "♘", wP: "♙",
    bK: "♚", bQ: "♛", bR: "♜", bB: "♝", bN: "♞", bP: "♟︎"
  };
  var files = "abcdefgh";
  var chosen, game, selected = null, solved = false, hintOn = false;
  var gate, boardEl, messageEl, enterBtn, hintBtn, taskNumber;

  function validatePuzzles() {
    if (typeof window.Chess !== "function") return [];
    return puzzles.filter(function (p) {
      try {
        var test = new window.Chess(p[0]);
        var move = test.move({ from: p[1].slice(0, 2), to: p[1].slice(2, 4), promotion: "q" });
        return !!move && test.in_checkmate();
      } catch (e) { return false; }
    });
  }

  var validPuzzles = validatePuzzles();
  if (!validPuzzles.length) {
    document.addEventListener("DOMContentLoaded", function () {
      var warning = document.createElement("div");
      warning.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#111827;color:white;display:grid;place-items:center;padding:24px;font:16px system-ui;text-align:center";
      warning.textContent = "The chess challenge could not load. Please refresh the page.";
      document.body.appendChild(warning);
    });
    return;
  }

  chosen = validPuzzles[Math.floor(Math.random() * validPuzzles.length)];
  game = new window.Chess(chosen[0]);

  var style = document.createElement("style");
  style.textContent = [
    "html.chess-gate-open,html.chess-gate-open body{overflow:hidden!important}",
    "#chess-entry{position:fixed;inset:0;z-index:2147483647;overflow:auto;display:flex;align-items:center;justify-content:center;padding:22px;background:radial-gradient(ellipse at 50% 0%,#263b53 0%,#111a27 48%,#080d14 100%);color:#f8fafc;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;}",
    "#chess-entry *{box-sizing:border-box}",
    "#chess-entry .ce-wrap{width:min(100%,980px);display:grid;grid-template-columns:minmax(0,540px) minmax(240px,1fr);gap:clamp(20px,4vw,48px);align-items:center}",
    "#chess-entry .ce-left{min-width:0}#chess-entry .ce-kicker{margin:0 0 8px;color:#a9c0d9;font-size:11px;font-weight:800;letter-spacing:.2em;text-transform:uppercase}",
    "#chess-entry h1{margin:0;font-size:clamp(27px,4vw,42px);line-height:1.08;letter-spacing:-.04em}#chess-entry .ce-intro{margin:10px 0 18px;color:#bdc9d8;font-size:14px;line-height:1.6}",
    "#chess-entry .ce-board-shell{width:100%;padding:clamp(5px,1vw,9px);border-radius:10px;background:#17202c;box-shadow:0 24px 70px #0008;border:1px solid #ffffff24}",
    "#chess-entry .ce-board{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));aspect-ratio:1;overflow:hidden;user-select:none}",
    "#chess-entry .ce-square{position:relative;display:flex;align-items:center;justify-content:center;min-width:0;min-height:0;padding:0;border:0;border-radius:0;cursor:pointer;font-family:'Arial Unicode MS','Segoe UI Symbol',serif;font-size:clamp(27px,6.5vw,64px);line-height:1}",
    "#chess-entry .ce-light{background:#eeeed2}#chess-entry .ce-dark{background:#769656}",
    "#chess-entry .ce-piece-white{color:#fff;text-shadow:0 1px 1px #333,1px 0 1px #333,-1px 0 1px #333;filter:drop-shadow(0 2px 1px #3338)}",
    "#chess-entry .ce-piece-black{color:#202020;text-shadow:0 1px 1px #fff5;filter:drop-shadow(0 2px 1px #0004)}",
    "#chess-entry .ce-square.ce-selected{background:#f6f669!important}#chess-entry .ce-square.ce-last{background:#f6f669!important}",
    "#chess-entry .ce-square.ce-legal:after{content:'';position:absolute;width:25%;aspect-ratio:1;border-radius:50%;background:#1b332b66;pointer-events:none}",
    "#chess-entry .ce-square.ce-capture:after{content:'';position:absolute;inset:4%;border:5px solid #1b332b77;border-radius:50%;pointer-events:none}",
    "#chess-entry .ce-coord{position:absolute;font:700 10px/1 system-ui;pointer-events:none;opacity:.85}#chess-entry .ce-rank{left:4px;top:3px}#chess-entry .ce-file{right:4px;bottom:3px}",
    "#chess-entry .ce-light .ce-coord{color:#769656}#chess-entry .ce-dark .ce-coord{color:#eeeed2}",
    "#chess-entry .ce-side{padding:clamp(18px,3vw,28px);border:1px solid #ffffff20;border-radius:18px;background:#ffffff0b;box-shadow:0 18px 55px #0004}",
    "#chess-entry .ce-taskline{display:flex;justify-content:space-between;gap:12px;color:#9fb5ce;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}",
    "#chess-entry .ce-side h2{margin:14px 0 8px;font-size:22px}#chess-entry .ce-side p{color:#c1ccda;font-size:14px;line-height:1.6}",
    "#chess-entry .ce-message{min-height:48px;margin:18px 0;color:#e5eaf1!important;font-weight:600}",
    "#chess-entry .ce-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:18px}",
    "#chess-entry .ce-btn{border:1px solid #ffffff30;border-radius:9px;padding:11px 15px;background:#ffffff10;color:#f8fafc;font:700 13px system-ui;cursor:pointer}",
    "#chess-entry .ce-btn:hover{background:#ffffff20}#chess-entry .ce-btn-primary{background:#e7c879;color:#18202a;border-color:#e7c879}#chess-entry .ce-btn-primary:hover{background:#f0d995}",
    "#chess-entry .ce-enter{width:100%;margin-top:12px;padding:14px 16px;font-size:14px}",
    "#chess-entry .ce-foot{margin:15px 0 0;color:#8292a5;font-size:11px}",
    "#chess-entry.ce-exit{opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s}",
    "@media(max-width:720px){#chess-entry{align-items:flex-start;padding:18px 14px}#chess-entry .ce-wrap{grid-template-columns:1fr;gap:16px;max-width:540px}#chess-entry .ce-side{padding:17px}#chess-entry .ce-side h2{margin-top:7px}#chess-entry .ce-side p{margin:7px 0}#chess-entry .ce-message{min-height:0;margin:10px 0}}",
    "@media(min-width:721px){#chess-entry .ce-board{max-height: min(72vh,540px)}}"
  ].join("\n");
  document.head.appendChild(style);

  gate = document.createElement("section");
  gate.id = "chess-entry";
  gate.setAttribute("role", "dialog");
  gate.setAttribute("aria-modal", "true");
  gate.setAttribute("aria-label", "Chess challenge to enter portfolio");
  gate.innerHTML = '<div class="ce-wrap"><div class="ce-left"><p class="ce-kicker">Before you enter</p><h1>Checkmate to unlock</h1><p class="ce-intro">Solve the chess puzzle to enter my portfolio. Find checkmate in one move.</p><div class="ce-board-shell"><div class="ce-board" role="group" aria-label="Chess board"></div></div></div><aside class="ce-side"><div class="ce-taskline"><span>Chess challenge</span><span>Mate in 1</span></div><h2>White to move</h2><p>There are 20 possible puzzles. You will receive one random position each time you visit.</p><p class="ce-message" aria-live="polite">Find the move that checkmates the black king.</p><div class="ce-actions"><button class="ce-btn" type="button" data-action="hint">Show hint</button><button class="ce-btn" type="button" data-action="reset">Reset board</button></div><button class="ce-btn ce-btn-primary ce-enter" type="button" data-action="enter" hidden>Enter my portfolio →</button><p class="ce-foot">Your portfolio stays hidden until you solve the puzzle.</p></aside></div>';

  function squareName(r, c) { return files[c] + (8 - r); }
  function render() {
    var selectedMoves = selected ? game.moves({ square: selected, verbose: true }) : [];
    var board = game.board();
    boardEl.innerHTML = "";
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var name = squareName(r, c), piece = board[r][c], btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ce-square " + ((r + c) % 2 ? "ce-dark" : "ce-light");
        btn.dataset.square = name;\n        btn.draggable = !!piece && piece.color === "w";
        btn.setAttribute("aria-label", name + (piece ? " " + (piece.color === "w" ? "white " : "black ") + piece.type : " empty"));
        if (selected === name) btn.classList.add("ce-selected");
        if (selectedMoves.some(function (m) { return m.to === name; })) btn.classList.add(piece ? "ce-capture" : "ce-legal");
        if (piece) {
          var span = document.createElement("span");
          span.className = piece.color === "w" ? "ce-piece-white" : "ce-piece-black";
          span.textContent = pieceGlyph[piece.color + piece.type.toUpperCase()];
          btn.appendChild(span);
        }
        if (c === 0) {
          var rank = document.createElement("span"); rank.className = "ce-coord ce-rank"; rank.textContent = 8 - r; btn.appendChild(rank);
        }
        if (r === 7) {
          var file = document.createElement("span"); file.className = "ce-coord ce-file"; file.textContent = files[c]; btn.appendChild(file);
        }
        boardEl.appendChild(btn);
      }
    }
  }

  function tryMove(from, to) {
    if (!from || !to || solved) return;
    var move = game.move({ from: from, to: to, promotion: "q" });
    if (!move) {
      selected = null;
      messageEl.textContent = "That move is not legal. Select a piece and try again.";
      render();
      return;
    }
    if (game.in_checkmate()) {
      solved = true;
      selected = null;
      hintBtn.hidden = true;
      enterBtn.hidden = false;
      messageEl.textContent = "Checkmate! Correct move. Your portfolio is unlocked.";
      messageEl.style.color = "#9ee6b2";
      render();
      return;
    }
    game.undo();
    selected = null;
    messageEl.textContent = "That move does not deliver checkmate. Try another move.";
    messageEl.style.color = "#f2b3a9";
    render();
  }

  function chooseSquare(square) {
    if (solved) return;
    var piece = game.get(square);
    if (selected) {
      if (selected === square) { selected = null; render(); return; }
      if (piece && piece.color === "w") { selected = square; render(); return; }
      tryMove(selected, square);
      return;
    }
    if (piece && piece.color === "w") { selected = square; messageEl.textContent = "Now choose where to move that piece."; render(); }
    else { messageEl.textContent = "Select a white piece first."; }
  }

  function resetBoard() {
    game = new window.Chess(chosen[0]);
    selected = null;
    solved = false;
    hintOn = false;
    enterBtn.hidden = true;
    hintBtn.hidden = false;
    messageEl.style.color = "";
    messageEl.textContent = "Find the move that checkmates the black king.";
    render();
  }

  boardEl = gate.querySelector(".ce-board");
  messageEl = gate.querySelector(".ce-message");
  enterBtn = gate.querySelector('[data-action="enter"]');
  hintBtn = gate.querySelector('[data-action="hint"]');
  boardEl.addEventListener("click", function (event) {
    var square = event.target.closest("[data-square]");
    if (square) chooseSquare(square.dataset.square);
  });
  boardEl.addEventListener("dragstart", function (event) {
    var square = event.target.closest("[data-square]");
    if (!square || solved) { event.preventDefault(); return; }
    var piece = game.get(square.dataset.square);
    if (!piece || piece.color !== "w") { event.preventDefault(); return; }
    selected = square.dataset.square;
    event.dataTransfer.setData("text/plain", selected);
  });
  boardEl.addEventListener("dragover", function (event) { if (event.target.closest("[data-square]")) event.preventDefault(); });
  boardEl.addEventListener("drop", function (event) {
    var target = event.target.closest("[data-square]");
    if (!target) return;
    event.preventDefault();
    var from = event.dataTransfer.getData("text/plain");
    tryMove(from, target.dataset.square);
  });
  boardEl.querySelectorAll(".ce-square").forEach(function (el) { el.draggable = true; });

  gate.addEventListener("click", function (event) {
    var action = event.target.getAttribute("data-action");
    if (action === "hint" && !solved) {
      hintOn = true;
      messageEl.style.color = "#f1d58e";
      messageEl.textContent = "Hint: the winning move is " + chosen[1].slice(0, 2) + " to " + chosen[1].slice(2, 4) + ".";
      selected = chosen[1].slice(0, 2);
      render();
    }
    if (action === "reset") resetBoard();
    if (action === "enter" && solved) {
      document.documentElement.classList.remove("chess-gate-open");
      gate.classList.add("ce-exit");
      window.setTimeout(function () { gate.remove(); style.remove(); }, 380);
    }
  });

  document.documentElement.classList.add("chess-gate-open");
  document.body.appendChild(gate);
  resetBoard();
})();