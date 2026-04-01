'use strict';

// ── Constants ──────────────────────────────────────────────────────────────
const ROWS = 9;
const COLS = 9;
const MINE_COUNT = 10;

// ── State ──────────────────────────────────────────────────────────────────
let cells = [];       // flat array of cell objects (length ROWS*COLS)
let gameOver = false;
let gameWon = false;
let firstClick = true;
let flagCount = 0;
let timerInterval = null;
let seconds = 0;

// ── DOM references ─────────────────────────────────────────────────────────
const boardEl        = document.getElementById('board');
const mineCounterEl  = document.getElementById('mine-counter');
const timerEl        = document.getElementById('timer');
const newGameBtn     = document.getElementById('new-game-btn');
const overlayEl      = document.getElementById('overlay');
const overlayEmoji   = document.getElementById('overlay-emoji');
const overlayMsg     = document.getElementById('overlay-message');
const overlayBtn     = document.getElementById('overlay-btn');

// ── Helpers ────────────────────────────────────────────────────────────────
function idx(row, col) {
  return row * COLS + col;
}

function pad3(n) {
  return String(Math.min(Math.max(n, -99), 999)).padStart(3, '0');
}

function neighbours(row, col) {
  const result = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
        result.push({ r, c });
      }
    }
  }
  return result;
}

// ── Initialisation ─────────────────────────────────────────────────────────
function initGame() {
  // Stop any running timer
  clearInterval(timerInterval);
  timerInterval = null;
  seconds = 0;
  flagCount = 0;
  firstClick = true;
  gameOver = false;
  gameWon = false;

  // Reset UI
  timerEl.textContent = '000';
  updateMineCounter();
  newGameBtn.textContent = '🙂';
  overlayEl.classList.add('hidden');

  // Build cell data
  cells = Array.from({ length: ROWS * COLS }, (_, i) => ({
    index: i,
    row: Math.floor(i / COLS),
    col: i % COLS,
    isMine: false,
    isRevealed: false,
    isFlagged: false,
    adjacentMines: 0,
  }));

  renderBoard();
}

// ── Mine placement (deferred until first click) ────────────────────────────
function placeMines(safeRow, safeCol) {
  const safeIdx = idx(safeRow, safeCol);
  const available = cells
    .map(c => c.index)
    .filter(i => i !== safeIdx);

  // Fisher-Yates shuffle, take first MINE_COUNT
  for (let i = available.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [available[i], available[j]] = [available[j], available[i]];
  }

  available.slice(0, MINE_COUNT).forEach(i => {
    cells[i].isMine = true;
  });

  // Calculate adjacency counts
  cells.forEach(cell => {
    if (cell.isMine) return;
    cell.adjacentMines = neighbours(cell.row, cell.col)
      .filter(({ r, c }) => cells[idx(r, c)].isMine)
      .length;
  });
}

// ── Rendering ──────────────────────────────────────────────────────────────
function renderBoard() {
  boardEl.innerHTML = '';
  cells.forEach(cell => {
    const el = document.createElement('div');
    el.className = 'cell';
    el.dataset.index = cell.index;
    updateCellEl(el, cell);
    boardEl.appendChild(el);
  });
}

function updateCellEl(el, cell) {
  // Reset state classes
  el.classList.remove('revealed', 'flagged', 'mine', 'mine-hit');
  el.removeAttribute('data-n');
  el.textContent = '';

  if (cell.isFlagged && !cell.isRevealed) {
    el.classList.add('flagged');
    el.textContent = '🚩';
    return;
  }

  if (!cell.isRevealed) return;

  el.classList.add('revealed');

  if (cell.isMine) {
    el.classList.add('mine');
    el.textContent = '💣';
    return;
  }

  if (cell.adjacentMines > 0) {
    el.dataset.n = cell.adjacentMines;
    el.textContent = cell.adjacentMines;
  }
}

function refreshCell(cell) {
  const el = boardEl.querySelector(`[data-index="${cell.index}"]`);
  if (el) updateCellEl(el, cell);
}

// ── Game actions ───────────────────────────────────────────────────────────
function revealCell(row, col) {
  const cell = cells[idx(row, col)];
  if (cell.isRevealed || cell.isFlagged || gameOver || gameWon) return;

  // First click: place mines, start timer
  if (firstClick) {
    firstClick = false;
    placeMines(row, col);
    startTimer();
  }

  cell.isRevealed = true;
  refreshCell(cell);

  if (cell.isMine) {
    triggerLoss(cell);
    return;
  }

  // Flood-fill: reveal connected empty cells
  if (cell.adjacentMines === 0) {
    neighbours(row, col).forEach(({ r, c }) => {
      if (!cells[idx(r, c)].isRevealed && !cells[idx(r, c)].isFlagged) {
        revealCell(r, c);
      }
    });
  }

  checkWin();
}

function toggleFlag(row, col) {
  const cell = cells[idx(row, col)];
  if (cell.isRevealed || gameOver || gameWon) return;

  cell.isFlagged = !cell.isFlagged;
  flagCount += cell.isFlagged ? 1 : -1;
  refreshCell(cell);
  updateMineCounter();
}

// ── Win / Loss ─────────────────────────────────────────────────────────────
function checkWin() {
  const revealedSafe = cells.filter(c => !c.isMine && c.isRevealed).length;
  if (revealedSafe === ROWS * COLS - MINE_COUNT) {
    gameWon = true;
    stopTimer();
    newGameBtn.textContent = '😎';
    // Flag all remaining unflagged mines
    cells.filter(c => c.isMine && !c.isFlagged).forEach(c => {
      c.isFlagged = true;
      refreshCell(c);
    });
    flagCount = MINE_COUNT;
    updateMineCounter();
    showOverlay(true);
  }
}

function triggerLoss(hitCell) {
  gameOver = true;
  stopTimer();
  newGameBtn.textContent = '😵';

  // Reveal all mines
  cells.filter(c => c.isMine).forEach(c => {
    c.isRevealed = true;
    refreshCell(c);
  });

  // Highlight the clicked mine
  const el = boardEl.querySelector(`[data-index="${hitCell.index}"]`);
  if (el) el.classList.add('mine-hit');

  showOverlay(false);
}

// ── Overlay ────────────────────────────────────────────────────────────────
function showOverlay(won) {
  overlayEmoji.textContent = won ? '🎉' : '💥';
  overlayMsg.textContent   = won ? 'Voitit!' : 'Hävisit!';
  overlayEl.classList.remove('hidden');
}

// ── Timer ──────────────────────────────────────────────────────────────────
function startTimer() {
  timerInterval = setInterval(() => {
    seconds = Math.min(seconds + 1, 999);
    timerEl.textContent = pad3(seconds);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

// ── HUD ────────────────────────────────────────────────────────────────────
function updateMineCounter() {
  mineCounterEl.textContent = pad3(MINE_COUNT - flagCount);
}

// ── Event listeners ────────────────────────────────────────────────────────
boardEl.addEventListener('click', e => {
  const el = e.target.closest('.cell');
  if (!el) return;
  const cell = cells[Number(el.dataset.index)];
  revealCell(cell.row, cell.col);
});

boardEl.addEventListener('contextmenu', e => {
  e.preventDefault();
  const el = e.target.closest('.cell');
  if (!el) return;
  const cell = cells[Number(el.dataset.index)];
  toggleFlag(cell.row, cell.col);
});

newGameBtn.addEventListener('click', initGame);
overlayBtn.addEventListener('click', initGame);

// ── Start ──────────────────────────────────────────────────────────────────
initGame();
