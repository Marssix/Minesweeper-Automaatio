import type { Cell, GameConfig, GameState, GameStatus } from './types';

const MAX_MINE_RATIO = 0.8;

function createEmptyBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col): Cell => ({
      row,
      col,
      isMine: false,
      state: 'hidden',
      adjacentMines: 0,
    }))
  );
}

function getNeighbors(board: Cell[][], row: number, col: number): Cell[] {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const neighbors: Cell[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        const cell = board[nr]?.[nc];
        if (cell) neighbors.push(cell);
      }
    }
  }
  return neighbors;
}

function placeMines(board: Cell[][], mines: number, safeRow: number, safeCol: number): void {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const totalCells = rows * cols;
  const safeCells = new Set<string>();

  // Safe zone: clicked cell and its neighbors
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = safeRow + dr;
      const nc = safeCol + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        safeCells.add(`${nr},${nc}`);
      }
    }
  }

  const candidates: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!safeCells.has(`${r},${c}`)) {
        candidates.push([r, c]);
      }
    }
  }

  // Cap mines
  const cappedMines = Math.min(mines, Math.floor(totalCells * MAX_MINE_RATIO), candidates.length);

  // Fisher-Yates shuffle to pick mine positions
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j]!, candidates[i]!];
  }

  for (let i = 0; i < cappedMines; i++) {
    const pos = candidates[i];
    if (pos) {
      const [r, c] = pos;
      const cell = board[r]?.[c];
      if (cell) cell.isMine = true;
    }
  }

  // Calculate adjacent mine counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r]?.[c];
      if (cell && !cell.isMine) {
        cell.adjacentMines = getNeighbors(board, r, c).filter((n) => n.isMine).length;
      }
    }
  }
}

function floodReveal(board: Cell[][], row: number, col: number): void {
  const cell = board[row]?.[col];
  if (!cell || cell.state !== 'hidden' || cell.isMine) return;

  cell.state = 'revealed';

  if (cell.adjacentMines === 0) {
    for (const neighbor of getNeighbors(board, row, col)) {
      if (neighbor.state === 'hidden') {
        floodReveal(board, neighbor.row, neighbor.col);
      }
    }
  }
}

function checkWin(board: Cell[][]): boolean {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine && cell.state !== 'revealed') return false;
    }
  }
  return true;
}

function revealAllMines(board: Cell[][]): void {
  for (const row of board) {
    for (const cell of row) {
      if (cell.isMine) cell.state = 'revealed';
    }
  }
}

function flagAllMines(board: Cell[][]): void {
  for (const row of board) {
    for (const cell of row) {
      if (cell.isMine && cell.state === 'hidden') cell.state = 'flagged';
    }
  }
}

export function createGame(config: GameConfig): GameState {
  const cappedMines = Math.min(config.mines, Math.floor(config.rows * config.cols * MAX_MINE_RATIO));
  return {
    board: createEmptyBoard(config.rows, config.cols),
    status: 'idle',
    minesRemaining: cappedMines,
    elapsedSeconds: 0,
    config: { ...config, mines: cappedMines },
  };
}

export function revealCell(state: GameState, row: number, col: number): GameState {
  if (state.status === 'won' || state.status === 'lost') return state;

  const cell = state.board[row]?.[col];
  if (!cell || cell.state !== 'hidden') return state;

  // Deep-copy board
  const board = state.board.map((r) => r.map((c) => ({ ...c })));
  let status: GameStatus = state.status;

  // First click: place mines and start game
  if (status === 'idle') {
    placeMines(board, state.config.mines, row, col);
    status = 'playing';
  }

  const target = board[row]?.[col];
  if (!target) return state;

  if (target.isMine) {
    target.state = 'revealed';
    revealAllMines(board);
    return { ...state, board, status: 'lost' };
  }

  floodReveal(board, row, col);

  if (checkWin(board)) {
    flagAllMines(board);
    return { ...state, board, status: 'won', minesRemaining: 0 };
  }

  return { ...state, board, status };
}

export function toggleFlag(state: GameState, row: number, col: number): GameState {
  if (state.status === 'won' || state.status === 'lost') return state;

  const cell = state.board[row]?.[col];
  if (!cell || cell.state === 'revealed') return state;

  const board = state.board.map((r) => r.map((c) => ({ ...c })));
  const target = board[row]?.[col];
  if (!target) return state;

  if (target.state === 'hidden') {
    target.state = 'flagged';
    return { ...state, board, minesRemaining: state.minesRemaining - 1 };
  } else {
    target.state = 'hidden';
    return { ...state, board, minesRemaining: state.minesRemaining + 1 };
  }
}

export function tickTimer(state: GameState): GameState {
  if (state.status !== 'playing') return state;
  return { ...state, elapsedSeconds: state.elapsedSeconds + 1 };
}
