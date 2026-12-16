const pieces = {
  r:"♜", n:"♞", b:"♝", q:"♛", k:"♚", p:"♟",
  R:"♖", N:"♘", B:"♗", Q:"♕", K:"♔", P:"♙"
};

let board = [
  ["r","n","b","q","k","b","n","r"],
  ["p","p","p","p","p","p","p","p"],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["P","P","P","P","P","P","P","P"],
  ["R","N","B","Q","K","B","N","R"]
];
let selected = null;
let history = [];
let turn = "white";
let lastMove = null;

const boardEl = document.getElementById("board");

function isWhite(piece) { return piece && piece === piece.toUpperCase(); }

function renderBoard() {
  boardEl.innerHTML = "";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const square = document.createElement("button");
      square.className = `square ${(r+c)%2 ? "dark" : "light"}`;
      square.dataset.row = r;
      square.dataset.col = c;
      if (selected && selected.r === r && selected.c === c) square.classList.add("selected");
      if (lastMove && ((lastMove.from.r===r&&lastMove.from.c===c)||(lastMove.to.r===r&&lastMove.to.c===c))) square.classList.add("last");
      if (selected && isLegalMove(selected.r, selected.c, r, c)) square.classList.add("legal");
      const piece = board[r][c];
      if (piece) {
        square.textContent = pieces[piece];
        square.classList.add(isWhite(piece) ? "piece-white" : "piece-black");
      }
      square.addEventListener("click", onSquareClick);
      boardEl.appendChild(square);
    }
  }
}

function onSquareClick(event) {
  if (turn !== "white") return;
  const r = Number(event.currentTarget.dataset.row);
  const c = Number(event.currentTarget.dataset.col);
  const piece = board[r][c];

  if (selected) {
    if (isLegalMove(selected.r, selected.c, r, c)) {
      makeMove(selected.r, selected.c, r, c);
      selected = null;
      turn = "black";
      renderBoard();
      setTimeout(makeOpponentMove, 550);
    } else if (piece && isWhite(piece)) {
      selected = {r,c};
      renderBoard();
    } else {
      selected = null;
      renderBoard();
    }
  } else if (piece && isWhite(piece)) {
    selected = {r,c};
    renderBoard();
  }
}

function isLegalMove(fr, fc, tr, tc) {
  if (fr === tr && fc === tc) return false;
  const piece = board[fr][fc];
  const target = board[tr][tc];
  if (!piece) return false;
  if (target && isWhite(piece) === isWhite(target)) return false;
  const dr = tr - fr, dc = tc - fc;
  const ar = Math.abs(dr), ac = abs(dc);
  const type = piece.toLowerCase();
  if (type === "p") {
    const dir = isWhite(piece) ? -1 : 1;
    if (dc === 0 && !target && dr === dir) return true;
    if (dc === 0 && dr === 2*dir && fr === (isWhite(piece) ? 6 : 1) && !board[fr+dir][fc]) return true;
    if (ac === 1 && dr === dir && target) return true;
  }
  if (type === "r") if ((dr===0||dc===0)&&clearPath(fr,fc,tr,tc)) return true;
  if (type === "b") if (ar===ac&&clearPath(fr,fc,tr,tc)) return true;
  if (type === "q") if ((dr===0||dc===0||ar===ac)&&clearPath(fr,fc,tr,tc)) return true;
  if (type === "n") if ((ar===2&&ac===1)||(ar===1&&ac===2)) return true;
  if (type === "k") if (ar<=1&&ac<=1) return true;
  return false;
}
function abs(n) { return Math.abs(n); }

function clearPath(fr, fc, tr, tc) {
  const dr = Math.sign(tr-fr), dc = Math.sign(tc-fc);
  let r = fr+dr, c = fc+dc;
  while (r!==tr || c!==tc) {
    if (board[r][c]) return false;
    r += dr; c += dc;
  }
  return true;
}

function makeMove(fr, fc, tr, tc) {
  history.push(board.map(row => [...row]));
  const captured = board[tr][tc];
  board[tr][tc] = board[fr][fc];
  board[fr][fc] = "";
  lastMove = {from:{r:fr,c:fc},to:{r:tr,c:tc}};
  if (captured) addCaptured(captured);
  if (board[tr][tc] === "P" && tr === 0) board[tr][tc] = "Q";
  if (board[tr][tc] === "p" && tr === 7) board[tr][tc] = "q";
  showToast(captured ? "God slag! +" + (captured.toLower ? 8 : 8) + " XP" : "Dit træk er sat");
}

function addCaptured(piece) {
  const el = isWhite(piece) ? document.getElementById("capturedTop") : document.getElementById("capturedBottom");
  el.textContent += pieces[piece];
}

function makeOpponentMove() {
  const moves = [];
  for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
    if (board[r][c] && !isWhite(board[r][c])) {
      for (let tr=0;tr<8;tr++) for (let tc=0;tc<8;tc++) {
        if (isLegalMove(r,c,tr,tc)) moves.push({fr:r,fc:c,tr,tc});
      }
    }
  }
  if (!moves.length) { turn = "white"; return; }
  const captureMoves = moves.filter(m => board[m.tr][m.tc]);
  const move = captureMoves.length && Math.random() > .55
    ? captureMoves[Math.floor(Math.random()*captureMoves.length)]
    : moves[Math.floor(Math.random()*moves.length)];
  makeMove(move.fr,move.fc,move.tr,move.tc);
  turn = "white";
  renderBoard();
  showToast("Mads har trukket");
}

function resetGame() {
  board = [
    ["r","n","b","q","k","b","n","r"],["p","p","p","p","p","p","p","p"],
    ["","","","","","","",""],["","","","","","","",""],["","","","","","","",""],["","","","","","","",""],
    ["P","P","P","P","P","P","P","P"],["R","N","B","Q","K","B","N","R"]
  ];
  selected = null; history = []; turn = "white"; lastMove = null;
  document.getElementById("capturedTop").textContent = "";
  document.getElementById("capturedBottom").textContent = "";
  renderBoard();
  showToast("Nyt spil startet");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

document.getElementById("newGameBtn").addEventListener("click", resetGame);
document.getElementById("undoBtn").addEventListener("click", () => {
  if (!history.length) return showToast("Der er ikke noget at fortryde");
  board = history.pop();
  selected = null; turn = "white"; lastMove = null;
  renderBoard();
  showToast("Trækket blev fortrydt");
});
document.getElementById("hintBtn").addEventListener("click", () => showToast("Tip: Udvikl en brik mod centrum"));

document.querySelectorAll(".nav-link").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".nav-link").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  if (button.dataset.view !== "play") showToast(button.textContent + " kommer ind i fokus");
}));

document.getElementById("themeBtn").addEventListener("click", () => document.body.classList.toggle("dark"));

const lessonDialog = document.getElementById("lessonDialog");
document.getElementById("lessonBtn").addEventListener("click", () => lessonDialog.showModal());
document.querySelector(".dialog-close").addEventListener("click", () => lessonDialog.close());
document.getElementById("startLessonBtn").addEventListener("click", () => {
  lessonDialog.close();
  showToast("Lektionen er startet");
});

document.getElementById("puzzleBtn").addEventListener("click", () => {
  document.querySelector(".nav-link[data-view='puzzles']").click();
  showToast("Opgave åbnet: Find dronningen");
});

const tiny = document.getElementById("tinyBoard");
const tinyPieces = ["","","♛","","","♘","","","♟","♟","","","♙","♙","",""];
tinyPieces.forEach(piece => {
  const square = document.createElement("i");
  square.textContent = piece;
  tiny.appendChild(square);
});

renderBoard();
