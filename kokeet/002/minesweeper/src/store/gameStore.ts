import { create } from 'zustand';
import type { Cell, GameStatus, DifficultyConfig } from '../types/game';
import { PRESETS } from '../types/game';
import { createEmptyBoard, placeMines, computeAdjacency, getIndex } from '../logic/board';
import { revealFrom, chordReveal } from '../logic/reveal';
import { checkWin, revealAllMines } from '../logic/gameStatus';

interface GameStore {
  cells: Cell[];
  rows: number;
  cols: number;
  mineCount: number;
  status: GameStatus;
  elapsedSeconds: number;
  difficulty: DifficultyConfig;
  flagCount: number;

  newGame: (config?: DifficultyConfig) => void;
  leftClick: (row: number, col: number) => void;
  rightClick: (row: number, col: number) => void;
  setDifficulty: (config: DifficultyConfig) => void;
  _tick: () => void;
}

const DEFAULT_DIFFICULTY = PRESETS.beginner;

function startTimer(store: () => GameStore, set: (fn: (s: GameStore) => Partial<GameStore>) => void): ReturnType<typeof setInterval> {
  return setInterval(() => {
    const state = store();
    if (state.status === 'playing') {
      set((s) => ({ elapsedSeconds: s.elapsedSeconds + 1 }));
    }
  }, 1000);
}

// Store timer ID outside Zustand state to avoid serialisation issues
let timerId: ReturnType<typeof setInterval> | null = null;

function stopTimer(): void {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

export const useGameStore = create<GameStore>((set, get) => ({
  cells: createEmptyBoard(DEFAULT_DIFFICULTY.rows, DEFAULT_DIFFICULTY.cols),
  rows: DEFAULT_DIFFICULTY.rows,
  cols: DEFAULT_DIFFICULTY.cols,
  mineCount: DEFAULT_DIFFICULTY.mineCount,
  status: 'idle',
  elapsedSeconds: 0,
  difficulty: DEFAULT_DIFFICULTY,
  flagCount: 0,

  _tick: () => {
    set((s) => ({ elapsedSeconds: s.elapsedSeconds + 1 }));
  },

  newGame: (config?: DifficultyConfig) => {
    stopTimer();
    const cfg = config ?? get().difficulty;
    set({
      cells: createEmptyBoard(cfg.rows, cfg.cols),
      rows: cfg.rows,
      cols: cfg.cols,
      mineCount: cfg.mineCount,
      status: 'idle',
      elapsedSeconds: 0,
      difficulty: cfg,
      flagCount: 0,
    });
  },

  leftClick: (row: number, col: number) => {
    const state = get();
    const { status, cells, rows, cols, mineCount } = state;

    // No interaction after game ends
    if (status === 'won' || status === 'lost') return;

    const idx = getIndex(row, col, cols);
    const cell = cells[idx];

    // Flagged cells cannot be directly left-clicked
    if (cell.state === 'flagged') return;

    if (status === 'idle') {
      // First click: place mines, compute adjacency, then reveal
      stopTimer();
      let newCells = placeMines(cells, rows, cols, mineCount, row, col);
      newCells = computeAdjacency(newCells, rows, cols);
      newCells = revealFrom(newCells, rows, cols, row, col);

      const won = checkWin(newCells);
      const newStatus: GameStatus = won ? 'won' : 'playing';

      set({ cells: newCells, status: newStatus, elapsedSeconds: 0 });

      if (newStatus === 'playing') {
        timerId = startTimer(get, set);
      } else {
        stopTimer();
      }
      return;
    }

    // status === 'playing'
    if (cell.state === 'revealed') {
      // Chord click on numbered revealed cell
      if (cell.adjacentMines > 0) {
        const newCells = chordReveal(cells, rows, cols, row, col);
        if (newCells === cells) return; // No-op

        // Check if any mine was revealed by chord
        const mineTouched = newCells.find(
          (c, i) => c.isMine && c.state === 'revealed' && cells[i].state !== 'revealed',
        );

        if (mineTouched) {
          const detonatedIdx = newCells.findIndex(
            (c, i) => c.isMine && c.state === 'revealed' && cells[i].state !== 'revealed',
          );
          const lostCells = revealAllMines(newCells, detonatedIdx);
          stopTimer();
          set({ cells: lostCells, status: 'lost' });
        } else if (checkWin(newCells)) {
          stopTimer();
          set({ cells: newCells, status: 'won' });
        } else {
          set({ cells: newCells });
        }
      }
      return;
    }

    // Unrevealed cell click
    if (cell.isMine) {
      const lostCells = revealAllMines(cells, idx);
      stopTimer();
      set({ cells: lostCells, status: 'lost' });
      return;
    }

    const newCells = revealFrom(cells, rows, cols, row, col);
    if (checkWin(newCells)) {
      stopTimer();
      set({ cells: newCells, status: 'won' });
    } else {
      set({ cells: newCells });
    }
  },

  rightClick: (row: number, col: number) => {
    const { status, cells, cols } = get();

    // Only allow flagging while playing
    if (status !== 'playing' && status !== 'idle') return;

    const idx = getIndex(row, col, cols);
    const cell = cells[idx];

    // Can only flag unrevealed or flagged cells
    if (cell.state === 'revealed') return;

    const newCells = cells.map((c, i) => {
      if (i !== idx) return c;
      if (c.state === 'unrevealed') return { ...c, state: 'flagged' as const };
      if (c.state === 'flagged') return { ...c, state: 'unrevealed' as const };
      return c;
    });

    const flagCount = newCells.filter((c) => c.state === 'flagged').length;
    set({ cells: newCells, flagCount });
  },

  setDifficulty: (config: DifficultyConfig) => {
    get().newGame(config);
  },
}));
