/**
 * game.js - Browser Minesweeper (vanilla ES2020+, no external deps)
 *
 * Section index:
 *   1. Constants and state           (F001, F007)
 *   2. Board initialisation          (F001, F002)
 *   3. Mine placement                (F002)
 *   4. Cell reveal and flood-fill    (F003)
 *   5. Flag toggling and counter     (F004)
 *   6. Win and lose detection        (F005)
 *   7. Timer                         (F006)
 *   8. Difficulty presets and reset  (F007)
 *   9. DOM rendering                 (F001)
 *  10. Event handling bootstrap      (F001, F004, F007)
 */

"use strict";

// ============================================================
// Section 1 - Constants and state  (F001, F007)
// ============================================================

/** @type {Readonly<Record<string, {rows:number, cols:number, mines:number}>>} */
const DIFFICULTIES = Object.freeze({
  beginner:     { rows: 9,  cols: 9,  mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert:       { rows: 16, cols: 30, mines: 99 },
});

/**
 * All mutable runtime state lives here (TD-04).
 * Resetting via Object.assign is used in initBoard().
 *
 * @typedef {{
 *   board:          Array<Array<Cell>>,
 *   rows:           number,
 *   cols:           number,
 *   totalMines:     number,
 *   flaggedCount:   number,
 *   revealedCount:  number,
 *   timerInterval:  ReturnType<typeof setInterval>|null,
 *   elapsedSeconds: number,
 *   gameOver:       boolean,
 *   firstClick:     boolean
 * }} GameState
 *
 * @typedef {{
 *   mine:          boolean,
 *   revealed:      boolean,
 *   flagged:       boolean,
 *   adjacentMines: number
 * }} Cell
 */

/** @type {GameState} */
const gameState = {
  board:             [],
  rows:              9,
  cols:              9,
  totalMines:        10,
  flaggedCount:      0,
  revealedCount:     0,
  timerInterval:     null,
  elapsedSeconds:    0,
  gameOver:          false,
  firstClick:        true,
  currentDifficulty: "beginner",
};

// ============================================================
// Section 2 - Board initialisation  (F001, F002)
// ============================================================

/**
 * Initialise a fresh game at the given difficulty.
 * Tears down any running timer, resets state, rebuilds DOM.
 *
 * @param {string} difficulty - Key of DIFFICULTIES
 */
function initBoard(difficulty) {
  const preset = DIFFICULTIES[difficulty];
  if (!preset) {
    throw new Error("Unknown difficulty: " + difficulty);
  }

  // Stop any running interval before mutating state (F006, F007)
  stopTimer();

  // Reset all mutable state fields in one place
  Object.assign(gameState, {
    board:             buildEmptyBoard(preset.rows, preset.cols),
    rows:              preset.rows,
    cols:              preset.cols,
    totalMines:        preset.mines,
    flaggedCount:      0,
    revealedCount:     0,
    timerInterval:     null,
    elapsedSeconds:    0,
    gameOver:          false,
    firstClick:        true,
    currentDifficulty: difficulty,
  });

  renderBoard();
}

/**
 * Build a 2-D array of empty Cell objects (no mines placed yet).
 * Pure function - no side effects, safe to unit-test without DOM.
 *
 * @param {number} rows
 * @param {number} cols
 * @returns {Array<Array<Cell>>}
 */
function buildEmptyBoard(rows, cols) {
  const board = [];
  for (let r = 0; r < rows; r++) {
    board[r] = [];
    for (let c = 0; c < cols; c++) {
      board[r][c] = {
        mine:          false,
        revealed:      false,
        flagged:       false,
        adjacentMines: 0,
      };
    }
  }
  return board;
}

// ============================================================
// Section 3 - Mine placement  (F002)
// ============================================================

/**
 * Randomly place mines after the first click (TD-02).
 * Guarantees the safe cell never receives a mine.
 * Mutates board in place; then computes adjacent counts.
 *
 * Accepts two call signatures:
 *   placeMines(board, mineCount, safeRow, safeCol)          — derives rows/cols from board
 *   placeMines(board, rows, cols, mineCount, safeRow, safeCol) — explicit dimensions (legacy)
 *
 * @param {Array<Array<Cell>>} board
 * @param {number} rowsOrMineCount
 * @param {number} colsOrSafeRow
 * @param {number} mineCountOrSafeCol
 * @param {number} [safeRow]
 * @param {number} [safeCol]
 */
function placeMines(board, rowsOrMineCount, colsOrSafeRow, mineCountOrSafeCol, safeRow, safeCol) {
  let rows, cols, mineCount, sr, sc;

  if (safeRow === undefined) {
    // Short signature: placeMines(board, mineCount, safeRow, safeCol)
    rows      = board.length;
    cols      = board[0].length;
    mineCount = rowsOrMineCount;
    sr        = colsOrSafeRow;
    sc        = mineCountOrSafeCol;
  } else {
    // Long signature: placeMines(board, rows, cols, mineCount, safeRow, safeCol)
    rows      = rowsOrMineCount;
    cols      = colsOrSafeRow;
    mineCount = mineCountOrSafeCol;
    sr        = safeRow;
    sc        = safeCol;
  }

  // Collect all candidate positions excluding the safe cell
  const candidates = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r !== sr || c !== sc) {
        candidates.push([r, c]);
      }
    }
  }

  // Fisher-Yates partial shuffle: pick mineCount unique positions
  for (let i = 0; i < mineCount; i++) {
    const j = i + Math.floor(Math.random() * (candidates.length - i));
    // Swap
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
    const [r, c] = candidates[i];
    board[r][c].mine = true;
  }

  computeAdjacentCounts(board, rows, cols);
}

/**
 * Compute the adjacentMines value for every non-mine cell.
 * Pure logic layer - no DOM interaction.
 *
 * Accepts two call signatures:
 *   computeAdjacentCounts(board)             — derives rows/cols from board
 *   computeAdjacentCounts(board, rows, cols) — explicit dimensions (legacy)
 *
 * @param {Array<Array<Cell>>} board
 * @param {number} [rows]
 * @param {number} [cols]
 */
function computeAdjacentCounts(board, rows, cols) {
  const r_len = rows  !== undefined ? rows  : board.length;
  const c_len = cols  !== undefined ? cols  : board[0].length;

  for (let r = 0; r < r_len; r++) {
    for (let c = 0; c < c_len; c++) {
      if (board[r][c].mine) {
        board[r][c].adjacentMines = 0;
        continue;
      }
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < r_len && nc >= 0 && nc < c_len) {
            if (board[nr][nc].mine) count++;
          }
        }
      }
      board[r][c].adjacentMines = count;
    }
  }
}

/**
 * Pure factory: build, populate with mines, and compute counts.
 * Does NOT read or write gameState. Safe to call in unit tests.
 *
 * @param {number} rows
 * @param {number} cols
 * @param {number} mineCount
 * @param {number} safeRow
 * @param {number} safeCol
 * @returns {Array<Array<Cell>>}
 */
function initBoardPure(rows, cols, mineCount, safeRow, safeCol) {
  const board = buildEmptyBoard(rows, cols);
  placeMines(board, mineCount, safeRow, safeCol);
  return board;
}

// ============================================================
// Section 4 - Cell reveal and flood-fill  (F003)
// ============================================================

/**
 * Reveal a single cell and trigger flood-fill or lose as needed.
 *
 * @param {number} row
 * @param {number} col
 */
function revealCell(row, col) {
  const cell = gameState.board[row][col];
  if (gameState.gameOver || cell.revealed || cell.flagged) return;

  if (cell.mine) {
    triggerLose(row, col);
    return;
  }

  cell.revealed = true;
  gameState.revealedCount++;

  if (cell.adjacentMines === 0) {
    floodFill(row, col);
  } else {
    updateCellDOM(row, col);
  }

  checkWin();
}

/**
 * Iterative BFS flood-fill (TD-01) - avoids call-stack overflow on Expert board.
 * Starts from a cell already marked revealed; expands outward.
 *
 * @param {number} startRow
 * @param {number} startCol
 */
function floodFill(startRow, startCol) {
  // The starting cell is already revealed - update its DOM then expand neighbours
  updateCellDOM(startRow, startCol);

  const queue = [];
  // Enqueue all 8 neighbours of the starting cell
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      queue.push({ r: startRow + dr, c: startCol + dc });
    }
  }

  const { rows, cols, board } = gameState;

  while (queue.length > 0) {
    const { r, c } = queue.shift();
    if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
    const cell = board[r][c];
    if (cell.revealed || cell.flagged || cell.mine) continue;

    cell.revealed = true;
    gameState.revealedCount++;
    updateCellDOM(r, c);

    // Continue expanding only through empty cells
    if (cell.adjacentMines === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          queue.push({ r: r + dr, c: c + dc });
        }
      }
    }
  }
}

// ============================================================
// Section 5 - Flag toggling and mine counter  (F004)
// ============================================================

/**
 * Toggle the flag on an unrevealed cell and update the mine counter.
 *
 * @param {number} row
 * @param {number} col
 */
function toggleFlag(row, col) {
  const cell = gameState.board[row][col];
  if (gameState.gameOver || cell.revealed) return;

  cell.flagged = !cell.flagged;
  gameState.flaggedCount += cell.flagged ? 1 : -1;
  updateCellDOM(row, col);
  updateMineCounter();
}

/**
 * Render the current mine counter value (totalMines - flaggedCount) into the DOM.
 * Value can be negative (allowed per FR-07).
 */
function updateMineCounter() {
  if (typeof document === "undefined") return;
  const value = gameState.totalMines - gameState.flaggedCount;
  const el = document.getElementById("mine-counter");
  if (el) {
    el.textContent = formatDisplay(value);
  }
}

// ============================================================
// Section 6 - Win and lose detection  (F005)
// ============================================================

/**
 * Check whether all safe cells are revealed; trigger win if so.
 */
function checkWin() {
  const safeCells = gameState.rows * gameState.cols - gameState.totalMines;
  if (gameState.revealedCount === safeCells) {
    triggerWin();
  }
}

/**
 * Handle winning the game.
 */
function triggerWin() {
  gameState.gameOver = true;
  stopTimer();

  // Auto-flag any unflagged mine cells
  const { board, rows, cols } = gameState;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].mine && !board[r][c].flagged) {
        board[r][c].flagged = true;
        gameState.flaggedCount++;
        updateCellDOM(r, c);
      }
    }
  }
  updateMineCounter();
  showEndMessage("win", gameState.elapsedSeconds);
}

/**
 * Handle losing the game.
 *
 * @param {number} triggerRow - Row of the mine that was clicked
 * @param {number} triggerCol - Col of the mine that was clicked
 */
function triggerLose(triggerRow, triggerCol) {
  gameState.gameOver = true;
  stopTimer();

  // Reveal all mine cells
  const { board, rows, cols } = gameState;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].mine) {
        board[r][c].revealed = true;
        updateCellDOM(r, c);
      }
    }
  }

  // Mark the exploded cell (needs extra class - done in updateCellDOM with flag)
  const boardEl = typeof document !== "undefined" ? document.getElementById("board") : null;
  if (boardEl) {
    const explodedEl = boardEl.querySelector(
      `[data-row="${triggerRow}"][data-col="${triggerCol}"]`
    );
    if (explodedEl) {
      explodedEl.classList.add("cell--exploded");
    }
  }

  showEndMessage("lose", gameState.elapsedSeconds);
}

/**
 * Display a full-viewport overlay over the board with the end-state message.
 *
 * @param {"win"|"lose"} type
 * @param {number} seconds
 */
function showEndMessage(type, seconds) {
  if (typeof document === "undefined") return;
  const container = document.getElementById("game-container");
  if (!container) return;

  // Remove any existing overlay
  const existing = container.querySelector(".end-overlay");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.className = "end-overlay";

  const title = document.createElement("div");
  title.className = "end-overlay__title";
  title.textContent = type === "win" ? "You Win!" : "Game Over";

  const timeEl = document.createElement("div");
  timeEl.className = "end-overlay__time";
  timeEl.textContent = "Time: " + seconds + "s";

  const hint = document.createElement("div");
  hint.className = "end-overlay__hint";
  hint.textContent = "Press New Game to play again";

  overlay.appendChild(title);
  overlay.appendChild(timeEl);
  overlay.appendChild(hint);
  container.appendChild(overlay);
}

// ============================================================
// Section 7 - Timer  (F006)
// ============================================================

/**
 * Start the setInterval timer. No-op if already running.
 */
function startTimer() {
  if (gameState.timerInterval !== null) return;
  gameState.timerInterval = setInterval(tickTimer, 1000);
}

/**
 * Increment the elapsed seconds counter and update the display.
 */
function tickTimer() {
  gameState.elapsedSeconds = Math.min(gameState.elapsedSeconds + 1, 999);
  if (typeof document !== "undefined") {
    const el = document.getElementById("timer-display");
    if (el) {
      el.textContent = formatDisplay(gameState.elapsedSeconds);
    }
  }
  if (gameState.elapsedSeconds >= 999) {
    stopTimer();
  }
}

/**
 * Clear the running interval.
 */
function stopTimer() {
  if (gameState.timerInterval !== null) {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
  }
}

/**
 * Reset the timer display to a given value (default 0).
 *
 * @param {number} [value=0]
 */
function resetTimerDisplay(value = 0) {
  if (typeof document === "undefined") return;
  const el = document.getElementById("timer-display");
  if (el) {
    el.textContent = formatDisplay(value);
  }
}

// ============================================================
// Section 8 - Difficulty presets and reset  (F007)
// ============================================================

/**
 * Full reset: stop timer, clear board DOM, rebuild board, reset mine counter,
 * reset timer display, set gameOver=false, set currentDifficulty.
 * Public entry-point for "New Game" and difficulty-change events.
 *
 * @param {string} difficulty - Key of DIFFICULTIES
 */
function startNewGame(difficulty) {
  if (!DIFFICULTIES[difficulty]) {
    throw new Error("Unknown difficulty: " + difficulty);
  }
  initBoard(difficulty);
}

/**
 * Switch to a named difficulty and start a fresh game.
 *
 * @param {string} name - Key of DIFFICULTIES
 */
function setDifficulty(name) {
  if (!DIFFICULTIES[name]) {
    throw new Error("Unknown difficulty: " + name);
  }
  startNewGame(name);
}

/**
 * Start a new game at the currently selected difficulty (persists across resets).
 */
function newGame() {
  startNewGame(gameState.currentDifficulty);
}

// ============================================================
// Section 9 - DOM rendering  (F001)
// ============================================================

/**
 * Build or rebuild the board grid in the DOM (TD-03).
 * Removes any prior #board and .end-overlay, then creates fresh elements.
 * Attaches delegated click/contextmenu listeners (TD-06).
 */
function renderBoard() {
  if (typeof document === "undefined") return;
  const container = document.getElementById("game-container");
  if (!container) return;

  // Remove old board and overlay (TD-03)
  const oldBoard = document.getElementById("board");
  if (oldBoard) oldBoard.remove();

  const oldOverlay = container.querySelector(".end-overlay");
  if (oldOverlay) oldOverlay.remove();

  const { rows, cols } = gameState;

  // Create board element with CSS custom properties for the grid
  const boardEl = document.createElement("div");
  boardEl.id = "board";
  boardEl.style.setProperty("--rows", rows);
  boardEl.style.setProperty("--cols", cols);

  // Create cell elements (NFR-06: use createElement, no innerHTML with user data)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement("div");
      cell.className = "cell cell--unrevealed";
      cell.dataset.row = r;
      cell.dataset.col = c;
      boardEl.appendChild(cell);
    }
  }

  // Delegated listeners on the board container (TD-06)
  boardEl.addEventListener("click", handleCellClick);
  boardEl.addEventListener("contextmenu", handleCellRightClick);

  container.appendChild(boardEl);

  // Sync header displays
  updateMineCounter();
  resetTimerDisplay(0);
}

/**
 * Sync a single cell element's className and textContent to the current cell state.
 *
 * @param {number} row
 * @param {number} col
 */
function updateCellDOM(row, col) {
  if (typeof document === "undefined") return;
  const boardEl = document.getElementById("board");
  if (!boardEl) return;

  const el = boardEl.querySelector(`[data-row="${row}"][data-col="${col}"]`);
  if (!el) return;

  const cell = gameState.board[row][col];
  let className = "cell";
  let text = "";

  if (!cell.revealed) {
    // Unrevealed: may or may not be flagged
    className += " cell--unrevealed";
    if (cell.flagged) {
      className += " cell--flagged";
    }
  } else {
    // Revealed
    className += " cell--revealed";
    if (cell.mine) {
      className += " cell--mine";
      // cell--exploded is added separately in triggerLose
    } else if (cell.adjacentMines > 0) {
      className += " cell--" + cell.adjacentMines;
      text = String(cell.adjacentMines);
    } else {
      className += " cell--empty";
    }
  }

  el.className = className;
  el.textContent = text;
}

// ============================================================
// Section 10 - Event handling bootstrap  (F001, F004, F007)
// ============================================================

/**
 * Handle left-click on a board cell.
 * Resolves target via closest() to handle clicks on child nodes.
 *
 * @param {MouseEvent} event
 */
function handleCellClick(event) {
  const target = event.target.closest("[data-row]");
  if (!target) return;

  const row = parseInt(target.dataset.row, 10);
  const col = parseInt(target.dataset.col, 10);

  // First click: place mines (safe) and start timer (F002, F006)
  if (gameState.firstClick) {
    placeMines(
      gameState.board,
      gameState.rows,
      gameState.cols,
      gameState.totalMines,
      row,
      col
    );
    startTimer();
    gameState.firstClick = false;
  }

  revealCell(row, col);
}

/**
 * Handle right-click on a board cell (suppress native context menu).
 *
 * @param {MouseEvent} event
 */
function handleCellRightClick(event) {
  event.preventDefault(); // FR-08: suppress native context menu

  const target = event.target.closest("[data-row]");
  if (!target) return;

  const row = parseInt(target.dataset.row, 10);
  const col = parseInt(target.dataset.col, 10);
  toggleFlag(row, col);
}

/**
 * Handle click on the New Game button.
 */
function handleNewGame() {
  newGame();
}

/**
 * Handle change on a difficulty radio button.
 *
 * @param {Event} event
 */
function handleDifficultyChange(event) {
  startNewGame(event.target.value);
}

// ============================================================
// Utility helpers
// ============================================================

/**
 * Format a number as a zero-padded three-character string.
 * Negative values are rendered as e.g. "-01".
 *
 * @param {number} value
 * @returns {string}
 */
function formatDisplay(value) {
  if (value < 0) {
    return "-" + String(Math.abs(value)).padStart(2, "0");
  }
  return String(value).padStart(3, "0");
}

// ============================================================
// DOMContentLoaded bootstrap
// ============================================================

// Guard for Node.js test environment (no DOM available)
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    // Start with Beginner difficulty
    startNewGame("beginner");

    // Bind New Game button
    const newGameBtn = document.getElementById("new-game-btn");
    if (newGameBtn) {
      newGameBtn.addEventListener("click", handleNewGame);
    }

    // Bind difficulty radio buttons (event delegation on the group)
    const difficultyControls = document.getElementById("difficulty-controls");
    if (difficultyControls) {
      difficultyControls.addEventListener("change", handleDifficultyChange);
    }
  });
}

// ============================================================
// Exports for test harness (tree-shaken in browser, used by Node runner)
// ============================================================

export {
  DIFFICULTIES,
  gameState,
  buildEmptyBoard,
  placeMines,
  computeAdjacentCounts,
  initBoard,
  initBoardPure,
  revealCell,
  floodFill,
  toggleFlag,
  updateMineCounter,
  checkWin,
  triggerWin,
  triggerLose,
  showEndMessage,
  startTimer,
  stopTimer,
  tickTimer,
  resetTimerDisplay,
  startNewGame,
  setDifficulty,
  newGame,
  renderBoard,
  updateCellDOM,
  formatDisplay,
};
