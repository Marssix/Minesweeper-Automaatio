'use strict';

// ============================================================
// Constants — Difficulty configurations (Requirement 1.1)
// ============================================================
const DIFFICULTIES = {
  beginner:     { rows: 9,  cols: 9,  mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert:       { rows: 16, cols: 30, mines: 99 }
};

// ============================================================
// GameState — Model
// Tasks 2.1, 2.2, 2.3, 2.4, 2.5
// ============================================================
class GameState {
  constructor() {
    this._difficulty = { ...DIFFICULTIES.beginner };
    this._board = [];
    this._phase = 'ready';
    this._minesPlaced = false;
    this._flagCount = 0;
    this._elapsedSeconds = 0;
    this._intervalId = null;
    this._initBoard();
  }

  // Task 2.1 — Board data structure
  _initBoard() {
    const { rows, cols } = this._difficulty;
    this._board = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => ({
        row: r,
        col: c,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        isDetonated: false,
        adjacentMines: 0
      }))
    );
    this._minesPlaced = false;
    this._flagCount = 0;
    this._phase = 'ready';
    this.resetTimer();
  }

  setDifficulty(level) {
    this._difficulty = { ...DIFFICULTIES[level] };
    this._initBoard();
  }

  resetBoard() {
    this._initBoard();
  }

  // Accessors
  get phase() { return this._phase; }
  setPhase(phase) { this._phase = phase; }
  get difficulty() { return this._difficulty; }
  isMinesPlaced() { return this._minesPlaced; }

  // Task 2.1 — getBoard returns CellView 2D array
  getBoard() {
    return this._board.map(row => row.map(cell => this._toCellView(cell)));
  }

  getCell(row, col) {
    return this._board[row][col];
  }

  // Task 2.2 — Deferred mine placement with first-click exclusion zone
  placeMines(excludeRow, excludeCol) {
    if (this._minesPlaced) return;
    const { rows, cols, mines } = this._difficulty;

    // Build set of excluded indices (clicked cell + up to 8 neighbours)
    const excluded = new Set();
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const r = excludeRow + dr;
        const c = excludeCol + dc;
        if (r >= 0 && r < rows && c >= 0 && c < cols) {
          excluded.add(r * cols + c);
        }
      }
    }

    // Collect eligible cell indices
    const eligible = [];
    for (let i = 0; i < rows * cols; i++) {
      if (!excluded.has(i)) eligible.push(i);
    }

    // Fisher-Yates shuffle, take first `mines` entries
    for (let i = eligible.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [eligible[i], eligible[j]] = [eligible[j], eligible[i]];
    }

    const mineIndices = new Set(eligible.slice(0, mines));
    mineIndices.forEach(idx => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      this._board[r][c].isMine = true;
    });

    // Compute adjacentMines for every non-mine cell
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!this._board[r][c].isMine) {
          this._board[r][c].adjacentMines = this._countAdjacentMines(r, c);
        }
      }
    }

    this._minesPlaced = true;
  }

  _countAdjacentMines(row, col) {
    let count = 0;
    for (const n of this.getNeighbours(row, col)) {
      if (n.isMine) count++;
    }
    return count;
  }

  // Task 2.3 — Cell state mutations
  revealCell(row, col) {
    const cell = this._board[row][col];
    cell.isRevealed = true;
    return this._toCellView(cell);
  }

  toggleFlag(row, col) {
    const cell = this._board[row][col];
    if (cell.isRevealed) return null;
    cell.isFlagged = !cell.isFlagged;
    this._flagCount += cell.isFlagged ? 1 : -1;
    return this._toCellView(cell);
  }

  getMineCount() {
    return this._difficulty.mines - this._flagCount;
  }

  // Task 2.4 — Timer management
  startTimer(onTick) {
    if (this._intervalId) clearInterval(this._intervalId);
    this._intervalId = setInterval(() => {
      this._elapsedSeconds++;
      onTick(this._elapsedSeconds);
    }, 1000);
  }

  stopTimer() {
    if (this._intervalId) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }
  }

  resetTimer() {
    this.stopTimer();
    this._elapsedSeconds = 0;
  }

  // Task 2.5 — Win / loss helpers
  isWin() {
    const { rows, cols } = this._difficulty;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = this._board[r][c];
        if (!cell.isMine && !cell.isRevealed) return false;
      }
    }
    return true;
  }

  revealAllMines(detonatedRow, detonatedCol) {
    const { rows, cols } = this._difficulty;
    const views = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = this._board[r][c];
        if (cell.isMine) {
          cell.isRevealed = true;
          if (r === detonatedRow && c === detonatedCol) {
            cell.isDetonated = true;
          }
          views.push(this._toCellViewFull(cell));
        }
      }
    }
    return views;
  }

  flagAllMines() {
    const { rows, cols } = this._difficulty;
    const views = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = this._board[r][c];
        if (cell.isMine && !cell.isFlagged) {
          cell.isFlagged = true;
          this._flagCount++;
          views.push(this._toCellView(cell));
        }
      }
    }
    return views;
  }

  // Returns all valid neighbours of a cell
  getNeighbours(row, col) {
    const { rows, cols } = this._difficulty;
    const neighbours = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const r = row + dr;
        const c = col + dc;
        if (r >= 0 && r < rows && c >= 0 && c < cols) {
          neighbours.push(this._board[r][c]);
        }
      }
    }
    return neighbours;
  }

  // During active play isMine is hidden; revealed on game end
  _toCellView(cell) {
    const exposemine = this._phase === 'won' || this._phase === 'lost';
    return {
      row: cell.row,
      col: cell.col,
      isRevealed: cell.isRevealed,
      isFlagged: cell.isFlagged,
      adjacentMines: cell.adjacentMines,
      isDetonated: cell.isDetonated,
      isMine: exposemine ? cell.isMine : false
    };
  }

  // Full view used when game ends (always exposes isMine)
  _toCellViewFull(cell) {
    return {
      row: cell.row,
      col: cell.col,
      isRevealed: cell.isRevealed,
      isFlagged: cell.isFlagged,
      adjacentMines: cell.adjacentMines,
      isDetonated: cell.isDetonated,
      isMine: cell.isMine
    };
  }
}

// ============================================================
// BoardRenderer — View (Grid)
// Tasks 4.1, 4.2
// ============================================================
class BoardRenderer {
  constructor(boardElement, onCellClick, onCellRightClick) {
    this._boardEl = boardElement;
    this._onCellClick = onCellClick;
    this._onCellRightClick = onCellRightClick;
    this._tdMap = new Map(); // "r,c" → <td>
  }

  // Task 4.1 — Full board re-render
  renderBoard(cellViews) {
    this._boardEl.innerHTML = '';
    this._tdMap.clear();

    const table = document.createElement('table');

    cellViews.forEach(rowViews => {
      const tr = document.createElement('tr');
      rowViews.forEach(view => {
        const td = document.createElement('td');
        td.className = 'cell';
        td.dataset.row = view.row;
        td.dataset.col = view.col;
        td.addEventListener('click', () => this._onCellClick(view.row, view.col));
        td.addEventListener('contextmenu', e => {
          e.preventDefault();
          this._onCellRightClick(view.row, view.col);
        });
        this._tdMap.set(`${view.row},${view.col}`, td);
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });

    this._boardEl.appendChild(table);
  }

  // Task 4.2 — Partial cell update
  renderCells(cells) {
    cells.forEach(view => {
      const td = this._tdMap.get(`${view.row},${view.col}`);
      if (td) this._applyCell(td, view);
    });
  }

  _applyCell(td, view) {
    td.className = 'cell';
    td.textContent = '';

    if (view.isDetonated) {
      td.classList.add('detonated');
      td.textContent = '\uD83D\uDCA3'; // 💣
      return;
    }
    if (view.isRevealed && view.isMine) {
      td.classList.add('revealed', 'mine');
      td.textContent = '\uD83D\uDCA3'; // 💣
      return;
    }
    if (view.isFlagged) {
      td.classList.add('flagged');
      td.textContent = '\uD83D\uDEA9'; // 🚩
      return;
    }
    if (view.isRevealed) {
      td.classList.add('revealed');
      if (view.adjacentMines > 0) {
        td.classList.add(`count-${view.adjacentMines}`);
        td.textContent = view.adjacentMines;
      }
    }
  }
}

// ============================================================
// UIController — View (HUD)
// Tasks 5.1, 5.2
// ============================================================
class UIController {
  constructor(elements, onReset, onDifficultyChange) {
    this._el = elements;
    elements.resetBtn.addEventListener('click', () => onReset());
    elements.difficultySelect.addEventListener('change', e => onDifficultyChange(e.target.value));
  }

  // Task 5.2 — HUD update methods
  updateMineCounter(count) {
    this._el.mineCounter.textContent = '\uD83D\uDCA3 ' + String(count).padStart(3, '0');
  }

  updateTimer(seconds) {
    this._el.timer.textContent = '\u23F1 ' + String(Math.min(seconds, 999)).padStart(3, '0');
  }

  showWinMessage() {
    this._el.message.textContent = '\uD83C\uDF89 You Win!';
    this._el.message.className = 'message win';
  }

  showLossMessage() {
    this._el.message.textContent = '\uD83D\uDCA5 Game Over!';
    this._el.message.className = 'message loss';
  }

  hideMessage() {
    this._el.message.textContent = '';
    this._el.message.className = 'message';
  }
}

// ============================================================
// GameController — Controller
// Tasks 3.1, 3.2, 3.3, 3.4, 3.5
// ============================================================
class GameController {
  constructor(gameState, boardRenderer, uiController) {
    this._state = gameState;
    this._renderer = boardRenderer;
    this._ui = uiController;
  }

  // Task 3.1 — Difficulty change and reset
  setDifficulty(level) {
    this._state.stopTimer();
    this._state.setDifficulty(level);
    this._finishReset();
  }

  resetGame() {
    this._state.stopTimer();
    this._state.resetBoard();
    this._finishReset();
  }

  _finishReset() {
    this._ui.updateMineCounter(this._state.getMineCount());
    this._ui.updateTimer(0);
    this._ui.hideMessage();
    this._renderer.renderBoard(this._state.getBoard());
  }

  // Task 3.2 — Reveal action with first-click mine placement
  handleCellClick(row, col) {
    const phase = this._state.phase;
    if (phase !== 'ready' && phase !== 'playing') return;

    const cell = this._state.getCell(row, col);
    if (cell.isRevealed || cell.isFlagged) return;

    // First click — place mines and start timer
    if (phase === 'ready') {
      this._state.placeMines(row, col);
      this._state.startTimer(s => this._ui.updateTimer(s));
      this._state.setPhase('playing');
    }

    const revealedView = this._state.revealCell(row, col);
    const cellData = this._state.getCell(row, col);

    // Mine hit — trigger loss
    if (cellData.isMine) {
      this._triggerLoss(row, col);
      return;
    }

    // Task 3.3 — Flood-fill BFS for zero-count cells
    const allRevealed = [revealedView];
    if (cellData.adjacentMines === 0) {
      const queue = [cellData];
      const visited = new Set([`${row},${col}`]);

      while (queue.length > 0) {
        const current = queue.shift();
        const neighbours = this._state.getNeighbours(current.row, current.col);
        for (const n of neighbours) {
          const key = `${n.row},${n.col}`;
          if (visited.has(key) || n.isRevealed || n.isFlagged) continue;
          visited.add(key);
          const view = this._state.revealCell(n.row, n.col);
          allRevealed.push(view);
          if (n.adjacentMines === 0) queue.push(n);
        }
      }
    }

    this._renderer.renderCells(allRevealed);

    if (this._state.isWin()) {
      this._triggerWin();
    }
  }

  // Task 3.5 — Flag toggle
  handleCellRightClick(row, col) {
    const phase = this._state.phase;
    if (phase !== 'ready' && phase !== 'playing') return;

    const cell = this._state.getCell(row, col);
    if (cell.isRevealed) return;

    const view = this._state.toggleFlag(row, col);
    if (view) {
      this._renderer.renderCells([view]);
      this._ui.updateMineCounter(this._state.getMineCount());
    }
  }

  // Task 3.4 — Loss sequence
  _triggerLoss(row, col) {
    this._state.stopTimer();
    this._state.setPhase('lost');
    const mineViews = this._state.revealAllMines(row, col);
    this._renderer.renderCells(mineViews);
    this._ui.showLossMessage();
  }

  // Task 3.4 — Win sequence
  _triggerWin() {
    this._state.stopTimer();
    this._state.setPhase('won');
    const flagged = this._state.flagAllMines();
    this._renderer.renderCells(flagged);
    this._ui.updateMineCounter(0);
    this._ui.showWinMessage();
  }
}

// ============================================================
// Bootstrap — Task 6.1
// Wire all modules and start the game on DOMContentLoaded
// ============================================================
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const state = new GameState();

    // BoardRenderer is constructed before GameController;
    // callbacks are closures that reference `controller` (declared below).
    const renderer = new BoardRenderer(
      document.getElementById('board'),
      (r, c) => controller.handleCellClick(r, c),
      (r, c) => controller.handleCellRightClick(r, c)
    );

    const ui = new UIController(
      {
        difficultySelect: document.getElementById('difficulty-select'),
        mineCounter:      document.getElementById('mine-counter'),
        timer:            document.getElementById('timer'),
        resetBtn:         document.getElementById('reset-btn'),
        message:          document.getElementById('message')
      },
      () => controller.resetGame(),
      level => controller.setDifficulty(level)
    );

    // `controller` is referenced by renderer/ui closures above — var hoisting is safe here.
    var controller = new GameController(state, renderer, ui); // eslint-disable-line no-var
    controller.resetGame();
  });
}
