'use strict';

// =========================================================
// Minesweeper — game.js
// Architecture: GameState | GameLogic | BoardRenderer | EventHandlers
// =========================================================

const DEBUG = false;
function dbg(...args) { if (DEBUG) console.log('[MSW]', ...args); }

// ---------------------------------------------------------
// CONSTANTS
// ---------------------------------------------------------

const DIFFICULTIES = {
  easy:   { rows: 9,  cols: 9,  mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard:   { rows: 16, cols: 30, mines: 99 },
};

// ---------------------------------------------------------
// GAME STATE  — single source of truth, no DOM access
// ---------------------------------------------------------

const GameState = {
  board: [],           // Cell[row][col]
  mineLocations: new Set(),
  gameStatus: 'idle',  // 'idle' | 'playing' | 'won' | 'lost'
  timerInterval: null,
  elapsedSeconds: 0,
  flagCount: 0,
  revealedCount: 0,    // non-mine revealed cells (for O(1) win check)
  difficulty: DIFFICULTIES.medium,
  firstClick: true,
};

// ---------------------------------------------------------
// GAME LOGIC  — pure functions, no DOM, fully unit-testable
// ---------------------------------------------------------

const GameLogic = {

  /**
   * Build an empty Cell[][] of given dimensions.
   * Call this before generateMines so the board exists.
   */
  buildEmptyBoard(rows, cols) {
    const board = [];
    for (let r = 0; r < rows; r++) {
      board[r] = [];
      for (let c = 0; c < cols; c++) {
        board[r][c] = {
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborCount: 0,
        };
      }
    }
    return board;
  },

  /**
   * Return all valid [row, col] neighbours of a cell.
   */
  getNeighbors(row, col, rows, cols) {
    const result = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const r = row + dr;
        const c = col + dc;
        if (r >= 0 && r < rows && c >= 0 && c < cols) {
          result.push([r, c]);
        }
      }
    }
    return result;
  },

  /**
   * Generate mine positions using Fisher-Yates shuffle.
   * Excludes the clicked cell and its 8 neighbours (safe first click).
   * Returns a Set<string> of "row,col" keys.
   */
  generateMines(rows, cols, mineCount, excludeCell) {
    // Build exclusion set
    const excluded = new Set();
    const { row: er, col: ec } = excludeCell;
    excluded.add(`${er},${ec}`);
    for (const [r, c] of GameLogic.getNeighbors(er, ec, rows, cols)) {
      excluded.add(`${r},${c}`);
    }

    // Gather all candidate positions
    const candidates = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!excluded.has(`${r},${c}`)) {
          candidates.push([r, c]);
        }
      }
    }

    // Fisher-Yates shuffle then take first mineCount
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    const mines = new Set();
    const take = Math.min(mineCount, candidates.length);
    for (let i = 0; i < take; i++) {
      const [r, c] = candidates[i];
      mines.add(`${r},${c}`);
    }
    return mines;
  },

  /**
   * Stamp mine locations into the board and calculate neighborCount for every cell.
   * Mutates board in-place.
   */
  stampMines(board, mineLocations, rows, cols) {
    // Place mines
    for (const key of mineLocations) {
      const [r, c] = key.split(',').map(Number);
      board[r][c].isMine = true;
    }
    // Calculate neighbor counts
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (board[r][c].isMine) continue;
        let count = 0;
        for (const [nr, nc] of GameLogic.getNeighbors(r, c, rows, cols)) {
          if (board[nr][nc].isMine) count++;
        }
        board[r][c].neighborCount = count;
      }
    }
  },

  /**
   * BFS flood-fill: reveal all connected empty cells and their numbered borders.
   * Mutates board in-place.
   * Returns array of [row, col] pairs that were revealed (for DOM updates).
   */
  floodFill(board, startRow, startCol, rows, cols) {
    const revealed = [];
    const queue = [[startRow, startCol]];
    const visited = new Set();
    visited.add(`${startRow},${startCol}`);

    while (queue.length > 0) {
      const [r, c] = queue.shift();
      const cell = board[r][c];

      if (cell.isRevealed || cell.isFlagged || cell.isMine) continue;

      cell.isRevealed = true;
      revealed.push([r, c]);

      // Expand further only from zero-count cells
      if (cell.neighborCount === 0) {
        for (const [nr, nc] of GameLogic.getNeighbors(r, c, rows, cols)) {
          const key = `${nr},${nc}`;
          if (!visited.has(key) && !board[nr][nc].isRevealed && !board[nr][nc].isFlagged) {
            visited.add(key);
            queue.push([nr, nc]);
          }
        }
      }
    }
    return revealed;
  },

  /**
   * Win check: all non-mine cells are revealed.
   */
  checkWin(revealedCount, rows, cols, totalMines) {
    return revealedCount === (rows * cols - totalMines);
  },
};

// ---------------------------------------------------------
// BOARD RENDERER  — all DOM writes, no game logic
// ---------------------------------------------------------

const BoardRenderer = {

  boardEl: null,
  minesRemainingEl: null,
  timerEl: null,
  overlayLose: null,
  overlayWin: null,
  winTimeEl: null,

  init() {
    this.boardEl = document.getElementById('board');
    this.minesRemainingEl = document.getElementById('mines-remaining');
    this.timerEl = document.getElementById('timer');
    this.overlayLose = document.getElementById('overlay-lose');
    this.overlayWin = document.getElementById('overlay-win');
    this.winTimeEl = document.getElementById('win-time');
  },

  /**
   * Build the full grid from GameState. Called once per new game.
   */
  renderBoard(board, rows, cols) {
    this.boardEl.innerHTML = '';
    this.boardEl.classList.remove('game-over');
    this.boardEl.style.gridTemplateColumns = `repeat(${cols}, 32px)`;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const div = document.createElement('div');
        div.className = 'cell';
        div.dataset.row = r;
        div.dataset.col = c;
        this.boardEl.appendChild(div);
      }
    }
  },

  /**
   * Update a single cell's appearance to match board state.
   */
  updateCell(board, row, col) {
    const cell = board[row][col];
    const div = this.getCellEl(row, col);
    if (!div) return;

    // Reset classes to base
    div.className = 'cell';
    div.textContent = '';

    if (cell.isFlagged && !cell.isRevealed) {
      div.classList.add('flagged');
      div.textContent = '🚩';
      return;
    }

    if (!cell.isRevealed) return; // unrevealed, no further styling

    div.classList.add('revealed');

    if (cell.isMine) {
      div.classList.add('mine');
      div.textContent = '💣';
      return;
    }

    if (cell.neighborCount > 0) {
      div.classList.add(`n${cell.neighborCount}`);
      div.textContent = cell.neighborCount;
    }
  },

  /**
   * Reveal all mines and mark wrong flags on game over.
   */
  showGameOver(board, rows, cols, hitRow, hitCol) {
    this.boardEl.classList.add('game-over');

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = board[r][c];
        const div = this.getCellEl(r, c);
        if (!div) continue;

        if (cell.isMine && !cell.isFlagged) {
          div.className = 'cell mine';
          div.textContent = '💣';
        } else if (cell.isFlagged && !cell.isMine) {
          div.className = 'cell wrong-flag';
          div.textContent = '❌';
        }
      }
    }

    // Highlight the mine that was hit
    const hitDiv = this.getCellEl(hitRow, hitCol);
    if (hitDiv) {
      hitDiv.className = 'cell mine mine-hit';
      hitDiv.textContent = '💥';
    }

    this.overlayLose.classList.remove('hidden');
  },

  showWin(elapsedSeconds) {
    this.winTimeEl.textContent = `Aika: ${elapsedSeconds} s`;
    this.overlayWin.classList.remove('hidden');
  },

  hideOverlays() {
    this.overlayLose.classList.add('hidden');
    this.overlayWin.classList.add('hidden');
  },

  updateTimer(seconds) {
    this.timerEl.textContent = seconds;
  },

  updateMineCounter(remaining) {
    this.minesRemainingEl.textContent = remaining;
  },

  getCellEl(row, col) {
    return this.boardEl.querySelector(
      `[data-row="${row}"][data-col="${col}"]`
    );
  },
};

// ---------------------------------------------------------
// EVENT HANDLERS  — bridge between DOM events and logic
// ---------------------------------------------------------

const EventHandlers = {

  handleLeftClick(row, col) {
    const state = GameState;
    if (state.gameStatus === 'won' || state.gameStatus === 'lost') return;

    const cell = state.board[row][col];
    if (cell.isRevealed || cell.isFlagged) return;

    // First click: generate mines, build board, start timer
    if (state.firstClick) {
      state.firstClick = false;
      state.gameStatus = 'playing';

      state.mineLocations = GameLogic.generateMines(
        state.difficulty.rows,
        state.difficulty.cols,
        state.difficulty.mines,
        { row, col }
      );
      GameLogic.stampMines(
        state.board,
        state.mineLocations,
        state.difficulty.rows,
        state.difficulty.cols
      );

      // Start timer
      state.elapsedSeconds = 0;
      BoardRenderer.updateTimer(0);
      state.timerInterval = setInterval(() => {
        state.elapsedSeconds++;
        BoardRenderer.updateTimer(state.elapsedSeconds);
      }, 1000);

      dbg('Mines generated:', [...state.mineLocations]);
    }

    // Hit a mine → game over
    if (cell.isMine) {
      cell.isRevealed = true;
      state.gameStatus = 'lost';
      clearInterval(state.timerInterval);
      BoardRenderer.showGameOver(
        state.board,
        state.difficulty.rows,
        state.difficulty.cols,
        row, col
      );
      return;
    }

    // Safe reveal: flood-fill if empty, else reveal single cell
    const revealed = GameLogic.floodFill(
      state.board, row, col,
      state.difficulty.rows,
      state.difficulty.cols
    );
    state.revealedCount += revealed.length;

    for (const [r, c] of revealed) {
      BoardRenderer.updateCell(state.board, r, c);
    }

    // Win check
    if (GameLogic.checkWin(
      state.revealedCount,
      state.difficulty.rows,
      state.difficulty.cols,
      state.difficulty.mines
    )) {
      state.gameStatus = 'won';
      clearInterval(state.timerInterval);
      BoardRenderer.showWin(state.elapsedSeconds);
    }
  },

  handleRightClick(row, col, event) {
    event.preventDefault();
    const state = GameState;
    if (state.gameStatus === 'won' || state.gameStatus === 'lost') return;

    const cell = state.board[row][col];
    if (cell.isRevealed) return;

    if (cell.isFlagged) {
      cell.isFlagged = false;
      state.flagCount--;
    } else {
      // Enforce flag limit (can't place more flags than total mines)
      if (state.flagCount >= state.difficulty.mines) return;
      cell.isFlagged = true;
      state.flagCount++;
    }

    BoardRenderer.updateCell(state.board, row, col);
    BoardRenderer.updateMineCounter(state.difficulty.mines - state.flagCount);
  },

  handleNewGame() {
    const state = GameState;

    // Stop any running timer
    clearInterval(state.timerInterval);
    state.timerInterval = null;

    // Reset state
    state.board = GameLogic.buildEmptyBoard(
      state.difficulty.rows,
      state.difficulty.cols
    );
    state.mineLocations = new Set();
    state.gameStatus = 'idle';
    state.elapsedSeconds = 0;
    state.flagCount = 0;
    state.revealedCount = 0;
    state.firstClick = true;

    // Reset UI
    BoardRenderer.hideOverlays();
    BoardRenderer.renderBoard(
      state.board,
      state.difficulty.rows,
      state.difficulty.cols
    );
    BoardRenderer.updateTimer(0);
    BoardRenderer.updateMineCounter(state.difficulty.mines);

    // Attach cell event listeners
    EventHandlers.attachCellListeners();
  },

  handleDifficultyChange(level) {
    GameState.difficulty = DIFFICULTIES[level] || DIFFICULTIES.medium;
    EventHandlers.handleNewGame();
  },

  attachCellListeners() {
    const boardEl = BoardRenderer.boardEl;

    // Use event delegation on the board element
    boardEl.onclick = (e) => {
      const div = e.target.closest('.cell');
      if (!div) return;
      const row = parseInt(div.dataset.row, 10);
      const col = parseInt(div.dataset.col, 10);
      EventHandlers.handleLeftClick(row, col);
    };

    boardEl.oncontextmenu = (e) => {
      const div = e.target.closest('.cell');
      if (!div) return;
      const row = parseInt(div.dataset.row, 10);
      const col = parseInt(div.dataset.col, 10);
      EventHandlers.handleRightClick(row, col, e);
    };
  },
};

// ---------------------------------------------------------
// INIT — wire everything up on DOM ready
// ---------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  BoardRenderer.init();

  // Difficulty selector
  const diffSelect = document.getElementById('difficulty');
  diffSelect.addEventListener('change', () => {
    EventHandlers.handleDifficultyChange(diffSelect.value);
  });

  // New game button
  document.getElementById('new-game-btn').addEventListener('click', () => {
    EventHandlers.handleNewGame();
  });

  // Play-again buttons inside overlays
  document.querySelectorAll('.play-again-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      EventHandlers.handleNewGame();
    });
  });

  // Start first game with default difficulty (medium)
  GameState.difficulty = DIFFICULTIES[diffSelect.value] || DIFFICULTIES.medium;
  EventHandlers.handleNewGame();
});
