(function () {
  "use strict";
  var gate = document.getElementById("chess-gate");
  var boardEl = document.getElementById("chess-board");
  var statusEl = document.getElementById("chess-status");
  var resetBtn = document.getElementById("chess-reset");
  var enterBtn = document.getElementById("chess-enter");
  if (!gate || !boardEl) return;

  // Mate-in-one puzzle: White K g6, Q f7; Black K h8. Qf8#.
  var start = {
    a8: null, b8: null, c8: null, d8: null, e8: null, f8: null, g8: null, h8: "k",
    a7: null, b7: null, c7: null, d7: null, e7: null, f7: "Q", g7: null, h7: null,
    a6: null, b6: null, c6: null, d6: null, e6: null, f6: null, g6: "K", h6: null
  };
  var files = "abcdefgh";
  var ranks = "87654321";
  var pieces = { K:"♔", Q:"♕", k:"♚" };
  var position, selected, solved;

  function fresh() {
    position = {};
    for (var r=0;r<8;r++) for (var f=0;f<8;f++) position[files[f]+ranks[r]] = null;
    position.h8 = "k"; position.f7 = "Q"; position.g6 = "K";
    selected = null; solved = false;
    statusEl.textContent = "Find the winning move.";
    enterBtn.hidden = true;
    render();
  }
  function render() {
    boardEl.innerHTML = "";
    for (var r=0;r<8;r++) for (var f=0;f<8;f++) {
      var sq = files[f]+ranks[r], btn = document.createElement("button");
      btn.type = "button"; btn.className = "chess-square " + ((r+f)%2 ? "dark" : "light");
      if (selected === sq) btn.classList.add("selected");
      btn.dataset.square = sq;
      btn.setAttribute("aria-label", sq + (position[sq] ? " " + (position[sq] === "k" ? "black king" : position[sq] === "Q" ? "white queen" : "white king") : ""));
      if (position[sq]) {
        var piece = document.createElement("span");
        piece.className = "chess-piece " + (position[sq] === "k" ? "black-piece" : "white-piece");
        piece.textContent = pieces[position[sq]];
        btn.appendChild(piece);
      }
      if (r === 7) { var fileLabel=document.createElement("small"); fileLabel.textContent=files[f]; btn.appendChild(fileLabel); }
      if (f === 0) { var rankLabel=document.createElement("i"); rankLabel.textContent=ranks[r]; btn.appendChild(rankLabel); }
      btn.addEventListener("click", onSquare);
      boardEl.appendChild(btn);
    }
  }
  function onSquare(e) {
    if (solved) return;
    var sq = e.currentTarget.dataset.square;
    if (sq === "f7" && position.f7 === "Q") {
      selected = selected === sq ? null : sq;
      statusEl.textContent = selected ? "Queen selected. Where can it deliver mate?" : "Find the winning move.";
      render(); return;
    }
    if (selected === "f7" && sq === "f8") {
      position.f7 = null; position.f8 = "Q"; selected = null; solved = true;
      render();
      statusEl.textContent = "♔ Checkmate! Brilliant move — Qf8#";
      enterBtn.hidden = false;
      gate.classList.add("is-solved");
      return;
    }
    if (sq === "f7") return;
    selected = null;
    statusEl.textContent = "Not quite. Try another move — the goal is checkmate in one.";
    render();
  }
  resetBtn.addEventListener("click", function () {
    gate.classList.remove("is-solved");
    fresh();
  });
  enterBtn.addEventListener("click", function () {
    gate.classList.add("is-leaving");
    window.setTimeout(function () {
      gate.hidden = true;
      document.body.classList.remove("chess-gate-active");
      document.getElementById("main")?.setAttribute("tabindex","-1");
      document.getElementById("main")?.focus({preventScroll:true});
    }, 420);
  });
  document.body.classList.add("chess-gate-active");
  fresh();
})();
