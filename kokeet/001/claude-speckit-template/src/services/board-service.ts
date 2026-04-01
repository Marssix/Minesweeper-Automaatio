import type { Board } from "../models/board.js";
import type { Cell } from "../models/cell.js";

// ── Seeded PRNG (mulberry32) ──────────────────────────────────────────────────

function mulberry32(seed: number): () => number {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── createBoard ───────────────────────────────────────────────────────────────

export function createBoard(width: number, height: number, mineCount: number): Board {
  const cells: Cell[][] = [];
  for (let row = 0; row < height; row++) {
    const rowArr: Cell[] = [];
    for (let col = 0; col < width; col++) {
      rowArr.push({ col, row, isMine: false, isRevealed: false, isFlagged: false, adjacentMines: 0 });
    }
    cells.push(rowArr);
  }
  return { width, height, mineCount, cells };
}

// ── placeMines ────────────────────────────────────────────────────────────────

export function placeMines(
  board: Board,
  safeCells: Array<{ col: number; row: number }>,
  seed?: number
): void {
  const rand = mulberry32(seed ?? Date.now());
  const safeSet = new Set(safeCells.map(({ col, row }) => `${col},${row}`));

  // Collect eligible cell positions
  const pool: Array<{ col: number; row: number }> = [];
  for (let row = 0; row < board.height; row++) {
    for (let col = 0; col < board.width; col++) {
      if (!safeSet.has(`${col},${row}`)) pool.push({ col, row });
    }
  }

  // Fisher-Yates shuffle, pick first mineCount
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = tmp;
  }

  for (let i = 0; i < board.mineCount; i++) {
    const pos = pool[i]!;
    (board.cells[pos.row]![pos.col] as { isMine: boolean }).isMine = true;
  }
}

// ── calculateAdjacency ────────────────────────────────────────────────────────

export function calculateAdjacency(board: Board): void {
  for (let row = 0; row < board.height; row++) {
    for (let col = 0; col < board.width; col++) {
      const cell = board.cells[row]![col]!;
      if (cell.isMine) continue;
      let count = 0;
      for (const [dr, dc] of neighbourOffsets) {
        const nr = row + dr;
        const nc = col + dc;
        if (nr >= 0 && nr < board.height && nc >= 0 && nc < board.width) {
          if (board.cells[nr]![nc]!.isMine) count++;
        }
      }
      (cell as { adjacentMines: number }).adjacentMines = count;
    }
  }
}

const neighbourOffsets: [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

// ── revealCell ────────────────────────────────────────────────────────────────

export function revealCell(board: Board, col: number, row: number): Cell[] {
  const start = board.cells[row]![col]!;
  if (start.isRevealed || start.isFlagged) return [];

  const revealed: Cell[] = [];
  const queue: Cell[] = [start];
  const visited = new Set<string>();
  visited.add(`${col},${row}`);

  while (queue.length > 0) {
    const cell = queue.shift()!;
    cell.isRevealed = true;
    revealed.push(cell);

    if (cell.adjacentMines === 0 && !cell.isMine) {
      for (const [dr, dc] of neighbourOffsets) {
        const nr = cell.row + dr;
        const nc = cell.col + dc;
        if (nr < 0 || nr >= board.height || nc < 0 || nc >= board.width) continue;
        const key = `${nc},${nr}`;
        if (visited.has(key)) continue;
        visited.add(key);
        const neighbour = board.cells[nr]![nc]!;
        if (!neighbour.isRevealed && !neighbour.isFlagged && !neighbour.isMine) {
          queue.push(neighbour);
        }
      }
    }
  }

  return revealed;
}

// ── toggleFlag ────────────────────────────────────────────────────────────────

export function toggleFlag(board: Board, col: number, row: number): void {
  const cell = board.cells[row]![col]!;
  if (cell.isRevealed) return;
  cell.isFlagged = !cell.isFlagged;
}

// ── chordReveal ───────────────────────────────────────────────────────────────

export function chordReveal(board: Board, col: number, row: number): Cell[] {
  const cell = board.cells[row]![col]!;
  if (!cell.isRevealed || cell.isMine) return [];

  // Count adjacent flags
  let adjacentFlags = 0;
  const neighbours: Cell[] = [];
  for (const [dr, dc] of neighbourOffsets) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr < 0 || nr >= board.height || nc < 0 || nc >= board.width) continue;
    const n = board.cells[nr]![nc]!;
    neighbours.push(n);
    if (n.isFlagged) adjacentFlags++;
  }

  if (adjacentFlags !== cell.adjacentMines) return [];

  const revealed: Cell[] = [];
  for (const n of neighbours) {
    if (!n.isRevealed && !n.isFlagged) {
      revealed.push(...revealCell(board, n.col, n.row));
    }
  }
  return revealed;
}

// ── isWon ─────────────────────────────────────────────────────────────────────

export function isWon(board: Board): boolean {
  return board.cells.flat().every(c => c.isMine || c.isRevealed);
}
