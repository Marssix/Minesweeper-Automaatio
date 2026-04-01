/**
 * Minesweeper Game Engine
 * Pure logic — no DOM dependencies.
 * All functions are immutable: they return new state objects.
 */

const DIFFICULTIES = {
  beginner:     { rows: 9,  cols: 9,  mineCount: 10 },
  intermediate: { rows: 16, cols: 16, mineCount: 40 },
  expert:       { rows: 16, cols: 30, mineCount: 99 },
};

// ─── Factory helpers ────────────────────────────────────────────────────────

function makeCell(row, col) {
  return { row, col, isMine: false, adjacentMines: 0, state: 'covered' };
}

function makeGrid(rows, cols, mineCount) {
  const cells = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => makeCell(r, c))
  );
  return { rows, cols, mineCount, cells };
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Create a new idle game session.
 * @param {'beginner'|'intermediate'|'expert'} difficulty
 */
export function createGame(difficulty) {
  if (!DIFFICULTIES[difficulty]) {
    throw new Error(`Unknown difficulty: "${difficulty}". Valid: ${Object.keys(DIFFICULTIES).join(', ')}`);
  }
  const { rows, cols, mineCount } = DIFFICULTIES[difficulty];
  return {
    difficulty,
    status: 'idle',
    firstClickDone: false,
    flagsPlaced: 0,
    elapsedSeconds: 0,
    grid: makeGrid(rows, cols, mineCount),
  };
}

/**
 * Reveal the cell at (row, col).
 * On first click, mines are placed (safe zone around clicked cell).
 */
export function revealCell(game, row, col) {
  const { grid } = game;
  if (row < 0 || row >= grid.rows || col < 0 || col >= grid.cols) {
    throw new RangeError(`Cell (${row}, ${col}) is out of bounds for grid ${grid.rows}x${grid.cols}`);
  }
  if (game.status !== 'idle' && game.status !== 'active') return game;

  let next = game;

  // First click: place mines then activate
  if (!game.firstClickDone) {
    next = { ...next, firstClickDone: true, status: 'active', grid: placeMines(grid, row, col) };
  }

  const cell = next.grid.cells[row][col];
  if (cell.state !== 'covered') return next;

  if (cell.isMine) {
    // Game over — reveal all mines
    return { ...next, status: 'lost', grid: revealAllMines(next.grid) };
  }

  // Reveal cell(s)
  const newGrid = cell.adjacentMines === 0
    ? floodFill(next.grid, row, col)
    : setCell(next.grid, row, col, { state: 'revealed' });

  const updated = { ...next, grid: newGrid };
  return checkWin(updated);
}

/**
 * Toggle a flag on the cell at (row, col).
 */
export function toggleFlag(game, row, col) {
  if (game.status !== 'active') return game;
  const cell = game.grid.cells[row][col];
  if (cell.state === 'revealed') return game;

  if (cell.state === 'covered') {
    return {
      ...game,
      flagsPlaced: game.flagsPlaced + 1,
      grid: setCell(game.grid, row, col, { state: 'flagged' }),
    };
  }
  // state === 'flagged'
  return {
    ...game,
    flagsPlaced: game.flagsPlaced - 1,
    grid: setCell(game.grid, row, col, { state: 'covered' }),
  };
}

/**
 * Restart the game with the same difficulty.
 */
export function restartGame(game) {
  return createGame(game.difficulty);
}

/**
 * Increment elapsed time by 1 second (only when active, capped at 999).
 */
export function tickTimer(game) {
  if (game.status !== 'active') return game;
  return { ...game, elapsedSeconds: Math.min(999, game.elapsedSeconds + 1) };
}

// ─── Private helpers ────────────────────────────────────────────────────────

/**
 * Place mines randomly, excluding the safe cell at (safeRow, safeCol).
 * Uses Fisher-Yates shuffle on candidate indices.
 */
function placeMines(grid, safeRow, safeCol) {
  const { rows, cols, mineCount } = grid;
  const safeIndex = safeRow * cols + safeCol;

  // Build candidate list excluding the safe cell
  const candidates = [];
  for (let i = 0; i < rows * cols; i++) {
    if (i !== safeIndex) candidates.push(i);
  }

  // Fisher-Yates partial shuffle — pick first mineCount elements
  for (let i = 0; i < mineCount; i++) {
    const j = i + Math.floor(Math.random() * (candidates.length - i));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const mineIndices = new Set(candidates.slice(0, mineCount));

  // Rebuild cells with mines
  const cells = grid.cells.map(row =>
    row.map(cell => {
      const idx = cell.row * cols + cell.col;
      return { ...cell, isMine: mineIndices.has(idx) };
    })
  );

  // Compute adjacent mine counts
  const counted = cells.map(row =>
    row.map(cell => {
      if (cell.isMine) return cell;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = cell.row + dr, nc = cell.col + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && cells[nr][nc].isMine) {
            count++;
          }
        }
      }
      return { ...cell, adjacentMines: count };
    })
  );

  return { ...grid, cells: counted };
}

/**
 * Reveal all mine cells (called on game over).
 */
function revealAllMines(grid) {
  const cells = grid.cells.map(row =>
    row.map(cell => (cell.isMine ? { ...cell, state: 'revealed' } : cell))
  );
  return { ...grid, cells };
}

/**
 * BFS flood-fill: reveal all connected blank cells and their numbered borders.
 */
function floodFill(grid, startRow, startCol) {
  const { rows, cols } = grid;
  const cells = grid.cells.map(row => row.map(cell => ({ ...cell })));
  const queue = [[startRow, startCol]];
  cells[startRow][startCol].state = 'revealed';

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    if (cells[r][c].adjacentMines !== 0) continue; // numbered — don't expand further

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (cells[nr][nc].state !== 'covered') continue;
        cells[nr][nc].state = 'revealed';
        if (cells[nr][nc].adjacentMines === 0) queue.push([nr, nc]);
      }
    }
  }

  return { ...grid, cells };
}

/**
 * Return a new grid with one cell mutated (shallow-immutable helper).
 */
function setCell(grid, row, col, updates) {
  const cells = grid.cells.map((r, ri) =>
    ri !== row ? r : r.map((c, ci) => (ci !== col ? c : { ...c, ...updates }))
  );
  return { ...grid, cells };
}

/**
 * Check if all safe cells are revealed; if so, set status to 'won'.
 */
function checkWin(game) {
  const { grid } = game;
  const total = grid.rows * grid.cols - grid.mineCount;
  const revealed = grid.cells.flat().filter(c => !c.isMine && c.state === 'revealed').length;
  return revealed === total ? { ...game, status: 'won' } : game;
}
