const SIZE = 4;
const TOTAL = SIZE * SIZE;
let imageUrl = "";
let tiles = [];
let moves = 0;

const startPanel = document.getElementById("startPanel");
const gamePanel = document.getElementById("gamePanel");
const board = document.getElementById("board");
const movesEl = document.getElementById("moves");
const win = document.getElementById("win");
const previewPanel = document.getElementById("previewPanel");
const previewImage = document.getElementById("previewImage");

function hideWin() { win.classList.add("hidden"); }
function showWin() { win.classList.remove("hidden"); }
function markSolved() { board.classList.add("solved"); }
function clearSolved() { board.classList.remove("solved"); }

function readImage(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    imageUrl = reader.result;
    previewImage.src = imageUrl;
    startGame();
  };
  reader.readAsDataURL(file);
}

document.getElementById("imageInput").addEventListener("change", e => readImage(e.target.files[0]));
document.getElementById("changeInput").addEventListener("change", e => readImage(e.target.files[0]));
document.getElementById("shuffleBtn").addEventListener("click", shufflePuzzle);
document.getElementById("againBtn").addEventListener("click", () => { hideWin(); shufflePuzzle(); });
document.getElementById("previewBtn").addEventListener("click", () => previewPanel.classList.remove("hidden"));
document.getElementById("closePreviewBtn").addEventListener("click", () => previewPanel.classList.add("hidden"));

window.addEventListener("load", () => {
  hideWin();
  previewPanel.classList.add("hidden");
  gamePanel.classList.add("hidden");
  startPanel.classList.remove("hidden");
});

function startGame() {
  hideWin();
  clearSolved();
  previewPanel.classList.add("hidden");
  startPanel.classList.add("hidden");
  gamePanel.classList.remove("hidden");
  tiles = [...Array(TOTAL - 1).keys()].map(n => n + 1).concat(0);
  moves = 0;
  updateMoves();
  shufflePuzzle();
}

function shufflePuzzle() {
  hideWin();
  clearSolved();
  moves = 0;
  updateMoves();
  tiles = [...Array(TOTAL - 1).keys()].map(n => n + 1).concat(0);
  let emptyIndex = TOTAL - 1;
  for (let i = 0; i < 220; i++) {
    const neighbors = getNeighbors(emptyIndex);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [tiles[emptyIndex], tiles[pick]] = [tiles[pick], tiles[emptyIndex]];
    emptyIndex = pick;
  }
  if (isSolved()) shufflePuzzle();
  render();
}

function getNeighbors(index) {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  const result = [];
  if (row > 0) result.push(index - SIZE);
  if (row < SIZE - 1) result.push(index + SIZE);
  if (col > 0) result.push(index - 1);
  if (col < SIZE - 1) result.push(index + 1);
  return result;
}

function render() {
  board.innerHTML = "";
  tiles.forEach((value, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    if (value === 0) {
      btn.className = "tile empty";
      btn.setAttribute("aria-label", "空きマス");
    } else {
      btn.className = "tile";
      btn.style.backgroundImage = `url(${imageUrl})`;
      const originalIndex = value - 1;
      const row = Math.floor(originalIndex / SIZE);
      const col = originalIndex % SIZE;
      btn.style.backgroundPosition = `${(col / (SIZE - 1)) * 100}% ${(row / (SIZE - 1)) * 100}%`;
      btn.addEventListener("click", () => moveTile(index));
      btn.setAttribute("aria-label", `${value}番のピース`);
    }
    board.appendChild(btn);
  });
}

function moveTile(index) {
  const emptyIndex = tiles.indexOf(0);
  if (!getNeighbors(emptyIndex).includes(index)) return;
  [tiles[emptyIndex], tiles[index]] = [tiles[index], tiles[emptyIndex]];
  moves++;
  updateMoves();
  render();
  if (isSolved()) {
    markSolved();
    setTimeout(showWin, 1100);
  }
}

function isSolved() {
  for (let i = 0; i < TOTAL - 1; i++) {
    if (tiles[i] !== i + 1) return false;
  }
  return tiles[TOTAL - 1] === 0;
}

function updateMoves() { movesEl.textContent = moves; }
