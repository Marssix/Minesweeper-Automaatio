import type { Cell, Game, GameConfig } from './types.ts';
import { validateConfig } from './validation.ts';
import { placeMines } from './mine-placement.ts';
import { computeAdjacency } from './adjacency.ts';
import { floodReveal } from './flood-fill.ts';

// ── Helpers ────────────────────────────────────────────────────────────────

function buildEmptyGrid(config: GameConfig): Cell[][] {
  return Array.from({ length: config.rows }, (_, r) =>
    Array.from({ length: config.cols }, (_, c): Cell => ({
      row: r,
      col: c,
      isMine: false,
      adjacentMineCount: 0,
      state: 'covered',
    })),
  );
}

function buildMinedGrid(game: Game, excludeRow: number, excludeCol: number): Cell[][] {
  const mineSet = placeMines(game.config, excludeRow, excludeCol);

  const withMines: Cell[][] = (game.grid as Cell[][]).map((row) =>
    row.map((cell) => ({ ...cell, isMine: mineSet.has(`${cell.row},${cell.col}`) })),
  );

  return computeAdjacency(withMines, mineSet);
}

function countRevealedSafe(grid: ReadonlyArray<ReadonlyArray<Cell>>): number {
  let count = 0;
  for (const row of grid) {
    for (const cell of row) {
      if (!cell.isMine && cell.state === 'revealed') count++;
    }
  }
  return count;
}

// ── Public API ─────────────────────────────────────────────────────────────

export function createGame(config: GameConfig): Game {
  const result = validateConfig(config);
  if (!result.valid) {
    throw new Error(`Invalid config: ${result.errors.join(' ')}`);
  }
  return {
    config,
    grid: buildEmptyGrid(config),
    status: 'notStarted',
    startTime: null,
    endTime: null,
    flagCount: 0,
  };
}

export function revealCell(game: Game, row: number, col: number): Game {
  if (game.status === 'won' || game.status === 'lost') return game;

  const cell = (game.grid as Cell[][])[row]?.[col];
  if (cell === undefined) throw new RangeError(`Cell (${row}, ${col}) is out of bounds.`);
  if (cell.state !== 'covered') return game; // flagged or already revealed → no-op

  let grid: Cell[][];
  let startTime = game.startTime;

  if (game.status === 'notStarted') {
    grid = buildMinedGrid(game, row, col);
    startTime = Date.now();
  } else {
    grid = (game.grid as Cell[][]).map((r) => [...r]);
  }

  const clickedCell = grid[row]![col]!;

  if (clickedCell.isMine) {
    // Reveal all mines → loss
    const lostGrid: Cell[][] = grid.map((r) =>
      r.map((c) => (c.isMine ? { ...c, state: 'revealed' as const } : c)),
    );
    return { ...game, grid: lostGrid, status: 'lost', startTime, endTime: Date.now() };
  }

  // Flood-fill reveal
  const revealedGrid = floodReveal(grid, row, col);

  const totalSafe = game.config.cols * game.config.rows - game.config.mineCount;
  const won = countRevealedSafe(revealedGrid) === totalSafe;

  return {
    ...game,
    grid: revealedGrid,
    status: won ? 'won' : 'inProgress',
    startTime,
    endTime: won ? Date.now() : null,
  };
}

export function toggleFlag(game: Game, row: number, col: number): Game {
  if (game.status === 'won' || game.status === 'lost') return game;

  const cell = (game.grid as Cell[][])[row]?.[col];
  if (cell === undefined) throw new RangeError(`Cell (${row}, ${col}) is out of bounds.`);
  if (cell.state === 'revealed') return game;

  const newState = cell.state === 'covered' ? ('flagged' as const) : ('covered' as const);
  const flagDelta = newState === 'flagged' ? 1 : -1;

  const newGrid = (game.grid as Cell[][]).map((r, ri) =>
    r.map((c, ci) => (ri === row && ci === col ? { ...c, state: newState } : c)),
  );

  return { ...game, grid: newGrid, flagCount: game.flagCount + flagDelta };
}

export function restartGame(game: Game): Game {
  return createGame(game.config);
}

// ── Derived helpers ────────────────────────────────────────────────────────

export function remainingMines(game: Game): number {
  return game.config.mineCount - game.flagCount;
}

export function elapsedSeconds(game: Game, now: number = Date.now()): number {
  if (game.startTime === null) return 0;
  const end = game.endTime ?? now;
  return Math.floor((end - game.startTime) / 1000);
}

export function getCell(game: Game, row: number, col: number): Cell {
  const cell = (game.grid as Cell[][])[row]?.[col];
  if (cell === undefined) throw new RangeError(`Cell (${row}, ${col}) is out of bounds.`);
  return cell;
}
