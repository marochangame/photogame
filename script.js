const SIZE = 4;
const startPanel = document.getElementById('startPanel');
const gamePanel = document.getElementById('gamePanel');
const imageInput = document.getElementById('imageInput');
const newPhotoBtn = document.getElementById('newPhotoBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const board = document.getElementById('board');
const preview = document.getElementById('preview');
const movesEl = document.getElementById('moves');
const overlay = document.getElementById('clearOverlay');
const closeClearBtn = document.getElementById('closeClearBtn');
let imageUrl = '';
let tiles = [];
let moves = 0;
let solvedShown = false;

function solvedTiles(){ return [...Array(15).keys()].map(n=>n+1).concat(0); }
function resetMoves(){ moves = 0; movesEl.textContent = '0'; }
function isSolved(){ return tiles.every((v,i)=>v === solvedTiles()[i]); }
function canMove(index){ const empty = tiles.indexOf(0); const r1=Math.floor(index/SIZE), c1=index%SIZE; const r2=Math.floor(empty/SIZE), c2=empty%SIZE; return Math.abs(r1-r2)+Math.abs(c1-c2)===1; }
function move(index){ if(!canMove(index)) return; const empty=tiles.indexOf(0); [tiles[index],tiles[empty]]=[tiles[empty],tiles[index]]; moves++; movesEl.textContent = String(moves); render(); if(isSolved() && !solvedShown){ solvedShown=true; setTimeout(()=>overlay.classList.remove('hidden'),250); } }
function render(){ board.innerHTML=''; tiles.forEach((value,index)=>{ const cell=document.createElement('div'); if(value===0){ cell.className='empty'; } else { cell.className='tile'; const correctIndex=value-1; const row=Math.floor(correctIndex/SIZE); const col=correctIndex%SIZE; cell.style.backgroundImage=`url(${imageUrl})`; cell.style.backgroundPosition=`${(col/(SIZE-1))*100}% ${(row/(SIZE-1))*100}%`; cell.addEventListener('click',()=>move(index)); } board.appendChild(cell); }); }
function shuffleSolvable(){ tiles = solvedTiles(); let empty = 15; for(let i=0;i<180;i++){ const candidates=[]; for(let j=0;j<16;j++){ const r1=Math.floor(j/SIZE), c1=j%SIZE; const r2=Math.floor(empty/SIZE), c2=empty%SIZE; if(Math.abs(r1-r2)+Math.abs(c1-c2)===1) candidates.push(j); } const pick=candidates[Math.floor(Math.random()*candidates.length)]; [tiles[pick],tiles[empty]]=[tiles[empty],tiles[pick]]; empty=pick; } if(isSolved()) shuffleSolvable(); }
function startGame(url){ imageUrl=url; preview.src=url; startPanel.classList.add('hidden'); gamePanel.classList.remove('hidden'); overlay.classList.add('hidden'); solvedShown=false; resetMoves(); shuffleSolvable(); render(); }
imageInput.addEventListener('change', e=>{ const file=e.target.files && e.target.files[0]; if(!file) return; const url=URL.createObjectURL(file); startGame(url); });
newPhotoBtn.addEventListener('click',()=>imageInput.click());
shuffleBtn.addEventListener('click',()=>{ if(!imageUrl) return; overlay.classList.add('hidden'); solvedShown=false; resetMoves(); shuffleSolvable(); render(); });
closeClearBtn.addEventListener('click',()=>{ overlay.classList.add('hidden'); solvedShown=false; resetMoves(); shuffleSolvable(); render(); });
// 初期状態では必ず写真選択だけ表示
startPanel.classList.remove('hidden');
gamePanel.classList.add('hidden');
overlay.classList.add('hidden');
