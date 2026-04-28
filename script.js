const SIZE = 4;
const TOTAL = SIZE * SIZE;

const imageInput = document.getElementById('imageInput');
const shuffleButton = document.getElementById('shuffleButton');
const resetButton = document.getElementById('resetButton');
const board = document.getElementById('board');
const preview = document.getElementById('preview');
const message = document.getElementById('message');
const moveCountEl = document.getElementById('moveCount');
const timerEl = document.getElementById('timer');
const sourceCanvas = document.getElementById('sourceCanvas');
const sparkles = document.getElementById('sparkles');
const completeModal = document.getElementById('completeModal');
const playAgainButton = document.getElementById('playAgainButton');
const closeModalButton = document.getElementById('closeModalButton');
const completeText = document.getElementById('completeText');

let imageDataUrl = '';
let tiles = Array.from({ length: TOTAL }, (_, i) => i);
let moves = 0;
let seconds = 0;
let timerId = null;
let playing = false;

function pad(n) { return String(n).padStart(2, '0'); }

function setMessage(text) { message.textContent = text; }

function startTimer() {
  if (timerId) return;
  timerId = setInterval(() => {
    seconds += 1;
    timerEl.textContent = `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
}

function resetStats() {
  moves = 0;
  seconds = 0;
  moveCountEl.textContent = '0';
  timerEl.textContent = '00:00';
  stopTimer();
}

function cropToSquare(img) {
  const canvas = sourceCanvas;
  const ctx = canvas.getContext('2d');
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;
  canvas.width = 800;
  canvas.height = 800;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, sx, sy, side, side, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.92);
}

function render() {
  board.innerHTML = '';
  tiles.forEach((value, position) => {
    const cell = document.createElement(value === TOTAL - 1 ? 'div' : 'button');
    cell.className = value === TOTAL - 1 ? 'empty' : 'tile';
    if (value !== TOTAL - 1) {
      const correctRow = Math.floor(value / SIZE);
      const correctCol = value % SIZE;
      cell.style.backgroundImage = `url(${imageDataUrl})`;
      cell.style.backgroundPosition = `${(correctCol / (SIZE - 1)) * 100}% ${(correctRow / (SIZE - 1)) * 100}%`;
      cell.setAttribute('aria-label', `ピース ${value + 1}`);
      cell.addEventListener('click', () => moveTile(position));
    }
    board.appendChild(cell);
  });
}

function emptyIndex() {
  return tiles.indexOf(TOTAL - 1);
}

function isNeighbor(a, b) {
  const ar = Math.floor(a / SIZE), ac = a % SIZE;
  const br = Math.floor(b / SIZE), bc = b % SIZE;
  return Math.abs(ar - br) + Math.abs(ac - bc) === 1;
}

function moveTile(index) {
  if (!imageDataUrl || !playing) return;
  const empty = emptyIndex();
  if (!isNeighbor(index, empty)) return;
  [tiles[index], tiles[empty]] = [tiles[empty], tiles[index]];
  moves += 1;
  moveCountEl.textContent = String(moves);
  startTimer();
  render();
  if (isSolved()) complete();
}

function isSolved() {
  return tiles.every((value, index) => value === index);
}

function shuffleSolvable() {
  tiles = Array.from({ length: TOTAL }, (_, i) => i);
  let lastEmpty = -1;
  for (let i = 0; i < 220; i++) {
    const empty = emptyIndex();
    const candidates = [];
    for (let p = 0; p < TOTAL; p++) {
      if (isNeighbor(p, empty) && p !== lastEmpty) candidates.push(p);
    }
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    [tiles[pick], tiles[empty]] = [tiles[empty], tiles[pick]];
    lastEmpty = empty;
  }
  if (isSolved()) shuffleSolvable();
}

function loadImage(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      imageDataUrl = cropToSquare(img);
      preview.src = imageDataUrl;
      tiles = Array.from({ length: TOTAL }, (_, i) => i);
      render();
      resetStats();
      playing = false;
      shuffleButton.disabled = false;
      resetButton.disabled = false;
      setMessage('写真セット完了！シャッフルしてスタート🧩');
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function resetToSolved() {
  tiles = Array.from({ length: TOTAL }, (_, i) => i);
  playing = false;
  resetStats();
  render();
  setMessage('完成形にもどしました📷');
}

function fireSparkles() {
  sparkles.innerHTML = '';
  const marks = ['✨', '⭐', '💫', '✨', '🌟'];
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('span');
    s.className = 'sparkle';
    s.textContent = marks[Math.floor(Math.random() * marks.length)];
    s.style.left = `${Math.random() * 92 + 2}%`;
    s.style.top = `${Math.random() * 88 + 4}%`;
    s.style.animationDelay = `${Math.random() * 220}ms`;
    sparkles.appendChild(s);
  }
}

function playClearSound() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.16, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.18);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.2);
    });
  } catch (e) {
    // 音が鳴らない環境でもゲームは動きます
  }
}

function complete() {
  playing = false;
  stopTimer();
  fireSparkles();
  playClearSound();
  setMessage('完成！キラキラ✨');
  completeText.textContent = `${moves}手・${timerEl.textContent}で完成！`;
  setTimeout(() => {
    completeModal.hidden = false;
  }, 550);
}

imageInput.addEventListener('change', (event) => {
  const file = event.target.files && event.target.files[0];
  if (file) loadImage(file);
});

shuffleButton.addEventListener('click', () => {
  if (!imageDataUrl) return;
  shuffleSolvable();
  playing = true;
  resetStats();
  render();
  setMessage('スタート！空いているマスの隣をタップしてね');
});

resetButton.addEventListener('click', resetToSolved);

playAgainButton.addEventListener('click', () => {
  completeModal.hidden = true;
  shuffleButton.click();
});

closeModalButton.addEventListener('click', () => {
  completeModal.hidden = true;
});

render();
