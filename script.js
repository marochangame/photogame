const SIZE = 4;
const TOTAL = SIZE * SIZE;
let imageUrl = "";
let tiles = [];
let moves = 0;
let completed = false;
let toastTimer = null;
let lastPointerMoveAt = 0;

const startPanel = document.getElementById("startPanel");
const gamePanel = document.getElementById("gamePanel");
const board = document.getElementById("board");
const movesEl = document.getElementById("moves");
const win = document.getElementById("win");
const previewPanel = document.getElementById("previewPanel");
const previewImage = document.getElementById("previewImage");

function hideWin() {
  win.classList.add("hidden");
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
}

function showWin() {
  win.classList.remove("hidden");
  toastTimer = setTimeout(() => {
    win.classList.add("hidden");
  }, 2200);
}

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
  previewPanel.classList.add("hidden");
  startPanel.classList.add("hidden");
  gamePanel.classList.remove("hidden");
  tiles = [...Array(TOTAL - 1).keys()].map(n => n + 1).concat(0);
  moves = 0;
  completed = false;
  updateMoves();
  shufflePuzzle();
}

function shufflePuzzle() {
  hideWin();
  completed = false;
  board.classList.remove("completed");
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

function setTileImage(btn, originalIndex) {
  btn.style.backgroundImage = `url(${imageUrl})`;
  const row = Math.floor(originalIndex / SIZE);
  const col = originalIndex % SIZE;
  btn.style.backgroundPosition = `${(col / (SIZE - 1)) * 100}% ${(row / (SIZE - 1)) * 100}%`;
}

function render() {
  board.innerHTML = "";
  board.classList.toggle("completed", completed);
  tiles.forEach((value, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.draggable = false;

    if (value === 0) {
      if (completed) {
        btn.className = "tile solvedTile";
        setTileImage(btn, TOTAL - 1);
        btn.setAttribute("aria-label", "完成した最後のピース");
      } else {
        btn.className = "tile empty";
        btn.setAttribute("aria-label", "空きマス");
      }
    } else {
      btn.className = "tile";
      setTileImage(btn, value - 1);
      if (!completed) attachTileInput(btn, index);
      btn.setAttribute("aria-label", `${value}番のピース`);
    }
    board.appendChild(btn);
  });
}

function attachTileInput(tileEl, index) {
  let startX = 0;
  let startY = 0;
  let tracking = false;

  tileEl.addEventListener("pointerdown", event => {
    if (completed) return;
    tracking = true;
    startX = event.clientX;
    startY = event.clientY;
    tileEl.setPointerCapture?.(event.pointerId);
  });

  tileEl.addEventListener("pointerup", event => {
    if (!tracking || completed) return;
    tracking = false;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    const moved = handleTileGesture(index, dx, dy);

    if (moved) {
      lastPointerMoveAt = Date.now();
      event.preventDefault();
    }
  });

  tileEl.addEventListener("pointercancel", () => {
    tracking = false;
  });

  tileEl.addEventListener("click", event => {
    if (Date.now() - lastPointerMoveAt < 350) {
      event.preventDefault();
      return;
    }
    moveTile(index);
  });
}

function handleTileGesture(index, dx, dy) {
  const TAP_MAX = 12;
  const SWIPE_MIN = 18;

  if (Math.abs(dx) <= TAP_MAX && Math.abs(dy) <= TAP_MAX) {
    return moveTile(index);
  }

  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return false;
  if (Math.abs(dx) === Math.abs(dy)) return false;

  const direction = Math.abs(dx) > Math.abs(dy)
    ? (dx > 0 ? "right" : "left")
    : (dy > 0 ? "down" : "up");

  return moveTile(index, direction);
}

function directionToEmpty(index, emptyIndex) {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  const emptyRow = Math.floor(emptyIndex / SIZE);
  const emptyCol = emptyIndex % SIZE;

  if (row === emptyRow && col + 1 === emptyCol) return "right";
  if (row === emptyRow && col - 1 === emptyCol) return "left";
  if (col === emptyCol && row + 1 === emptyRow) return "down";
  if (col === emptyCol && row - 1 === emptyRow) return "up";
  return null;
}

function moveTile(index, direction = null) {
  if (completed) return;
  const emptyIndex = tiles.indexOf(0);
  if (!getNeighbors(emptyIndex).includes(index)) return false;
  if (direction && directionToEmpty(index, emptyIndex) !== direction) return false;
  [tiles[emptyIndex], tiles[index]] = [tiles[index], tiles[emptyIndex]];
  moves++;
  updateMoves();
  render();
  if (isSolved()) {
    completed = true;
    render();
    setTimeout(showWin, 900);
  }
  return true;
}

function isSolved() {
  for (let i = 0; i < TOTAL - 1; i++) {
    if (tiles[i] !== i + 1) return false;
  }
  return tiles[TOTAL - 1] === 0;
}

function updateMoves() { movesEl.textContent = moves; }
