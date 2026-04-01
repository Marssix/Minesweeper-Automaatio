/* =============================================
   MIINAHARAVA — game.js
   Vaatimukset: US-1 … US-7
   ============================================= */

'use strict';

// =============================================
// VAKIOT
// =============================================

const DIFFICULTIES = {
  easy:   { rows: 9,  cols: 9,  mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard:   { rows: 16, cols: 30, mines: 99 },
};

// =============================================
// PELITILA
// =============================================

let board        = [];          // 2D-taulukko ruuduista
let gameState    = 'idle';      // 'idle' | 'playing' | 'won' | 'lost'
let currentDiff  = 'easy';
let minesLeft    = 0;
let elapsedTime  = 0;
let timerInterval = null;
let firstClick   = true;

// Kosketusnäyttö: pitkä painallus → lippu
let touchTimer   = null;
let touchMoved   = false;

// =============================================
// DOM-VIITTEET
// =============================================

const boardEl             = document.getElementById('board');
const mineCounterEl       = document.getElementById('mine-counter');
const timerEl             = document.getElementById('timer');
const newGameBtn          = document.getElementById('new-game-btn');
const diffBtns            = document.querySelectorAll('.diff-btn');

const gameModal           = document.getElementById('game-modal');
const modalIcon           = document.getElementById('modal-icon');
const modalMessage        = document.getElementById('modal-message');
const modalTime           = document.getElementById('modal-time');
const nameInputContainer  = document.getElementById('name-input-container');
const playerNameInput     = document.getElementById('player-name');
const saveScoreBtn        = document.getElementById('save-score-btn');
const modalNewGameBtn     = document.getElementById('modal-new-game');

const scoresModal         = document.getElementById('scores-modal');
const scoresBtnEl         = document.getElementById('scores-btn');
const closeScoresBtn      = document.getElementById('close-scores-btn');
const scoresTablesEl      = document.getElementById('scores-tables');

// =============================================
// PELIN ALUSTUS  (US-1)
// =============================================

function newGame() {
  const { rows, cols, mines } = DIFFICULTIES[currentDiff];

  clearInterval(timerInterval);
  timerInterval  = null;
  firstClick     = true;
  elapsedTime    = 0;
  minesLeft      = mines;
  gameState      = 'idle';

  // Luo tyhjä lauta
  board = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      mine:    false,
      open:    false,
      flagged: false,
      number:  0,
      hitMine: false,
    }))
  );

  newGameBtn.textContent = '🙂';
  updateMineCounter();
  updateTimerDisplay();
  renderBoard();
}

// Sijoita miinat ensimmäisen klikkauksen jälkeen  (US-1: ensimmäinen ruutu ei koskaan miina)
function placeMines(safeRow, safeCol) {
  const { rows, cols, mines } = DIFFICULTIES[currentDiff];
  let placed = 0;

  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    // Suojavyöhyke: 3×3 ensimmäisen klikkauksen ympärillä
    if (Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1) continue;
    if (board[r][c].mine) continue;
    board[r][c].mine = true;
    placed++;
  }

  calculateNumbers();
}

function calculateNumbers() {
  const { rows, cols } = DIFFICULTIES[currentDiff];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!board[r][c].mine) {
        board[r][c].number = getNeighbors(r, c)
          .filter(([nr, nc]) => board[nr][nc].mine).length;
      }
    }
  }
}

function getNeighbors(row, col) {
  const { rows, cols } = DIFFICULTIES[currentDiff];
  const result = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr, c = col + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols) result.push([r, c]);
    }
  }
  return result;
}

// =============================================
// PELITOIMINNOT
// =============================================

// Avaa ruutu  (US-2)
function openCell(row, col) {
  if (gameState === 'won' || gameState === 'lost') return;

  const cell = board[row][col];
  if (cell.open || cell.flagged) return;

  // Ensimmäinen klikkaus: sijoita miinat ja käynnistä ajastin  (US-1, US-5)
  if (firstClick) {
    firstClick = false;
    placeMines(row, col);
    startTimer();
    gameState = 'playing';
  }

  if (cell.mine) {
    cell.open    = true;
    cell.hitMine = true;
    endGame(false);
    return;
  }

  floodFill(row, col);

  if (checkWin()) {
    endGame(true);
  } else {
    renderBoard();
  }
}

// Flood fill — avaa kaikki vierekkäiset tyhjät ruudut  (US-2)
function floodFill(row, col) {
  const cell = board[row][col];
  if (cell.open || cell.flagged || cell.mine) return;

  cell.open = true;

  if (cell.number === 0) {
    getNeighbors(row, col).forEach(([r, c]) => floodFill(r, c));
  }
}

// Lipun asetus / poisto  (US-3)
function toggleFlag(row, col) {
  if (gameState === 'won' || gameState === 'lost') return;

  const cell = board[row][col];
  if (cell.open) return;

  // Liput sallitaan myös ennen pelin alkua
  if (gameState === 'idle') gameState = 'playing';

  cell.flagged = !cell.flagged;
  minesLeft   += cell.flagged ? -1 : 1;
  updateMineCounter();
  renderBoard();
}

// Voitontarkistus  (US-4)
function checkWin() {
  const { rows, cols } = DIFFICULTIES[currentDiff];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!board[r][c].mine && !board[r][c].open) return false;
    }
  }
  return true;
}

// Pelin päättyminen  (US-4)
function endGame(won) {
  gameState = won ? 'won' : 'lost';
  clearInterval(timerInterval);
  timerInterval = null;

  const { rows, cols } = DIFFICULTIES[currentDiff];

  if (won) {
    // Merkitse kaikki miinat automaattisesti lipuilla
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (board[r][c].mine) board[r][c].flagged = true;
      }
    }
    minesLeft = 0;
    updateMineCounter();
    newGameBtn.textContent = '😎';
  } else {
    // Paljasta kaikki miinat; näytä väärin merkityt liput
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = board[r][c];
        if (cell.mine && !cell.flagged) cell.open = true;
        if (!cell.mine && cell.flagged)  cell.wrongFlag = true;
      }
    }
    newGameBtn.textContent = '😵';
  }

  renderBoard();

  // Pieni viive ennen modaalin näyttöä
  setTimeout(() => showGameModal(won), 350);
}

// =============================================
// AJASTIN  (US-5)
// =============================================

function startTimer() {
  elapsedTime = 0;
  timerInterval = setInterval(() => {
    elapsedTime = Math.min(elapsedTime + 1, 999);
    updateTimerDisplay();
    if (elapsedTime >= 999) clearInterval(timerInterval);
  }, 1000);
}

function updateTimerDisplay() {
  timerEl.textContent = '⏱ ' + String(elapsedTime).padStart(3, '0');
}

function updateMineCounter() {
  const val = Math.max(-99, minesLeft);
  const str = val < 0
    ? '-' + String(Math.abs(val)).padStart(2, '0')
    : String(val).padStart(3, '0');
  mineCounterEl.textContent = '💣 ' + str;
}

// =============================================
// PIIRTO
// =============================================

function renderBoard() {
  const { cols } = DIFFICULTIES[currentDiff];
  boardEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  boardEl.innerHTML = '';

  const { rows } = DIFFICULTIES[currentDiff];
  const fragment = document.createDocumentFragment();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      fragment.appendChild(buildCell(r, c));
    }
  }

  boardEl.appendChild(fragment);
}

function buildCell(r, c) {
  const cell = board[r][c];
  const el   = document.createElement('div');
  el.dataset.row = r;
  el.dataset.col = c;
  el.className   = 'cell';

  if (cell.open) {
    if (cell.mine) {
      el.className += cell.hitMine ? ' mine-hit' : ' mine-revealed';
      el.textContent = '💣';
    } else {
      el.className += ' open';
      if (cell.number > 0) {
        el.textContent   = cell.number;
        el.dataset.n     = cell.number;
      }
    }
  } else if (cell.wrongFlag) {
    el.className  += ' wrong-flag';
    el.textContent = '❌';
  } else if (cell.flagged) {
    el.className  += ' flagged';
    el.textContent = '🚩';
  } else {
    el.className += ' closed';
  }

  return el;
}

// =============================================
// TULOSLISTAUS  (US-6)
// =============================================

function getScores() {
  try {
    return JSON.parse(localStorage.getItem('minesweeper_scores') || '{}');
  } catch {
    return {};
  }
}

function saveScores(scores) {
  localStorage.setItem('minesweeper_scores', JSON.stringify(scores));
}

function isTopScore(time) {
  const list = (getScores()[currentDiff] || []);
  return list.length < 10 || time < list[list.length - 1].time;
}

function addScore(name, time) {
  const scores = getScores();
  if (!scores[currentDiff]) scores[currentDiff] = [];
  scores[currentDiff].push({ name: name.trim() || 'Anonyymi', time });
  scores[currentDiff].sort((a, b) => a.time - b.time);
  scores[currentDiff] = scores[currentDiff].slice(0, 10);
  saveScores(scores);
}

function renderScoreTables() {
  const scores    = getScores();
  const diffNames = { easy: 'Helppo (9×9)', medium: 'Keski (16×16)', hard: 'Vaikea (30×16)' };

  scoresTablesEl.innerHTML = Object.keys(DIFFICULTIES).map(diff => {
    const list = scores[diff] || [];
    const rows = list.length
      ? list.map((s, i) =>
          `<tr>
            <td>${i + 1}.</td>
            <td>${escapeHtml(s.name)}</td>
            <td>${s.time}s</td>
          </tr>`
        ).join('')
      : `<tr><td colspan="3" class="no-scores">Ei tuloksia</td></tr>`;

    return `
      <div class="score-table">
        <h3>${diffNames[diff]}</h3>
        <table>
          <thead><tr><th>#</th><th>Nimi</th><th>Aika</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }).join('');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// =============================================
// MODAALIT
// =============================================

function showGameModal(won) {
  modalIcon.textContent    = won ? '🎉' : '💥';
  modalMessage.textContent = won ? 'Voitit!' : 'Hävisit!';
  modalTime.textContent    = `Aika: ${elapsedTime} sekuntia`;

  if (won && isTopScore(elapsedTime)) {
    nameInputContainer.style.display = 'flex';
    playerNameInput.value = '';
    playerNameInput.focus();
  } else {
    nameInputContainer.style.display = 'none';
  }

  gameModal.classList.add('visible');
}

function hideGameModal() {
  gameModal.classList.remove('visible');
}

function showScoresModal() {
  renderScoreTables();
  scoresModal.classList.add('visible');
}

function hideScoresModal() {
  scoresModal.classList.remove('visible');
}

// =============================================
// TAPAHTUMANKÄSITTELIJÄT
// =============================================

// Lauta: delegoitu klikkaus (vasemmalla)
boardEl.addEventListener('click', e => {
  const el = e.target.closest('.cell');
  if (!el) return;
  openCell(+el.dataset.row, +el.dataset.col);
});

// Lauta: delegoitu oikea klikkaus → lippu
boardEl.addEventListener('contextmenu', e => {
  e.preventDefault();
  const el = e.target.closest('.cell');
  if (!el) return;
  toggleFlag(+el.dataset.row, +el.dataset.col);
});

// Kosketusnäyttö: pitkä painallus (500 ms) = lippu  (US-7)
boardEl.addEventListener('touchstart', e => {
  touchMoved = false;
  const el = e.target.closest('.cell');
  if (!el) return;
  touchTimer = setTimeout(() => {
    if (!touchMoved) toggleFlag(+el.dataset.row, +el.dataset.col);
  }, 500);
}, { passive: true });

boardEl.addEventListener('touchmove', () => {
  touchMoved = true;
  clearTimeout(touchTimer);
}, { passive: true });

boardEl.addEventListener('touchend', () => {
  clearTimeout(touchTimer);
}, { passive: true });

// Vaikeustasopainikkeet
diffBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    diffBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentDiff = btn.dataset.diff;
    newGame();
  });
});

// Uusi peli -painike
newGameBtn.addEventListener('click', newGame);

// Modaali: uusi peli
modalNewGameBtn.addEventListener('click', () => {
  hideGameModal();
  newGame();
});

// Modaali: tallenna tulos
saveScoreBtn.addEventListener('click', () => {
  addScore(playerNameInput.value, elapsedTime);
  nameInputContainer.style.display = 'none';
});

playerNameInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') saveScoreBtn.click();
});

// Tulokset
scoresBtnEl.addEventListener('click', showScoresModal);
closeScoresBtn.addEventListener('click', hideScoresModal);

// Sulje modaali klikkaamalla taustaa
scoresModal.addEventListener('click', e => {
  if (e.target === scoresModal) hideScoresModal();
});
gameModal.addEventListener('click', e => {
  if (e.target === gameModal) hideGameModal();
});

// =============================================
// KÄYNNISTYS
// =============================================

newGame();
