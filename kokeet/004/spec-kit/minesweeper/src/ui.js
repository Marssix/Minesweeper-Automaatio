import { createGame, revealCell, toggleFlag, restartGame, tickTimer } from './engine.js';

let game = createGame('beginner');
let timerInterval = null;
let explodedCell = null; // [row, col] of the mine that was clicked

// ─── DOM references ──────────────────────────────────────────────────────────

const gridEl      = document.getElementById('grid');
const mineCountEl = document.getElementById('mine-count');
const timerEl     = document.getElementById('timer');
const restartBtn  = document.getElementById('restart-btn');
const statusMsg   = document.getElementById('status-msg');
const diffBtns    = document.querySelectorAll('.diff-btn');

// ─── Timer ───────────────────────────────────────────────────────────────────

function startTimer() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    game = tickTimer(game);
    timerEl.textContent = String(game.elapsedSeconds).padStart(3, '0');
    if (game.status !== 'active') stopTimer();
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

// ─── Render ──────────────────────────────────────────────────────────────────

function render() {
  const { grid, status, flagsPlaced } = game;

  // Header
  mineCountEl.textContent = String(grid.mineCount - flagsPlaced).padStart(3, '0');
  timerEl.textContent     = String(game.elapsedSeconds).padStart(3, '0');
  restartBtn.textContent  = status === 'won' ? '😎' : status === 'lost' ? '😵' : '🙂';

  // Status message
  statusMsg.textContent  = status === 'won' ? 'You Win! 🎉' : status === 'lost' ? 'Game Over 💣' : '';
  statusMsg.className    = status === 'won' ? 'won' : status === 'lost' ? 'lost' : '';

  // Grid layout
  gridEl.style.gridTemplateColumns = `repeat(${grid.cols}, 32px)`;

  // Diff buttons active state
  diffBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.diff === game.difficulty));

  // Cells — reuse existing DOM nodes if count matches, else rebuild
  if (gridEl.children.length !== grid.rows * grid.cols) {
    gridEl.innerHTML = '';
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        const el = document.createElement('div');
        el.className = 'cell';
        el.dataset.row = r;
        el.dataset.col = c;
        el.addEventListener('click', onLeftClick);
        el.addEventListener('contextmenu', onRightClick);
        gridEl.appendChild(el);
      }
    }
  }

  // Update each cell
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      const cell = grid.cells[r][c];
      const el   = gridEl.children[r * grid.cols + c];

      el.dataset.state = cell.state;
      delete el.dataset.n;
      el.classList.remove('is-mine', 'exploded');
      el.textContent = '';

      if (cell.state === 'flagged') {
        el.textContent = '🚩';
      } else if (cell.state === 'revealed') {
        if (cell.isMine) {
          el.classList.add('is-mine');
          el.textContent = '💣';
          if (explodedCell && explodedCell[0] === r && explodedCell[1] === c) {
            el.classList.add('exploded');
          }
        } else if (cell.adjacentMines > 0) {
          el.dataset.n  = cell.adjacentMines;
          el.textContent = cell.adjacentMines;
        }
      }
    }
  }
}

// ─── Event handlers ──────────────────────────────────────────────────────────

function onLeftClick(e) {
  if (game.status === 'won' || game.status === 'lost') return;
  const r = parseInt(e.currentTarget.dataset.row, 10);
  const c = parseInt(e.currentTarget.dataset.col, 10);

  const wasIdle = game.status === 'idle';
  game = revealCell(game, r, c);

  if (wasIdle && game.status === 'active') startTimer();

  if (game.status === 'lost') {
    explodedCell = [r, c];
    stopTimer();
  } else if (game.status === 'won') {
    stopTimer();
  }

  render();
}

function onRightClick(e) {
  e.preventDefault();
  if (game.status !== 'active') return;
  const r = parseInt(e.currentTarget.dataset.row, 10);
  const c = parseInt(e.currentTarget.dataset.col, 10);
  game = toggleFlag(game, r, c);
  render();
}

restartBtn.addEventListener('click', () => {
  stopTimer();
  explodedCell = null;
  game = restartGame(game);
  render();
});

diffBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    stopTimer();
    explodedCell = null;
    game = createGame(btn.dataset.diff);
    render();
  });
});

// ─── Boot ────────────────────────────────────────────────────────────────────
render();
