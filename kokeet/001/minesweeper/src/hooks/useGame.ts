import { useReducer, useEffect, useRef, useState } from 'react';
import type { GameState, Difficulty, Cell } from '../types';
import { DIFFICULTY_CONFIG } from '../config';
import {
  createEmptyBoard,
  placeMines,
  revealCell,
  toggleFlag as engineToggleFlag,
  chordReveal,
  checkWin,
  flagAllMines,
  revealAllMines,
} from '../engine/gameEngine';
import {
  loadBestTimes,
  saveBestTime,
  clearBestTimes,
  type BestTimes,
} from '../storage/bestTimes';

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

type Action =
  | { type: 'INIT'; difficulty: Difficulty }
  | { type: 'REVEAL'; row: number; col: number }
  | { type: 'TOGGLE_FLAG'; row: number; col: number }
  | { type: 'TICK' }
  | { type: 'RESTART' };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildInitialState(difficulty: Difficulty): GameState {
  const { rows, cols, mines } = DIFFICULTY_CONFIG[difficulty];
  return {
    phase: 'waiting',
    difficulty,
    board: createEmptyBoard(rows, cols),
    elapsed: 0,
    minesRemaining: mines,
  };
}

function countFlags(board: Cell[][]): number {
  let n = 0;
  for (const row of board) for (const cell of row) if (cell.state === 'flagged') n++;
  return n;
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'INIT':
      return buildInitialState(action.difficulty);

    case 'RESTART':
      return buildInitialState(state.difficulty);

    case 'TICK':
      if (state.phase !== 'playing') return state;
      return { ...state, elapsed: state.elapsed + 1 };

    case 'TOGGLE_FLAG': {
      if (state.phase !== 'waiting' && state.phase !== 'playing') return state;
      const { row, col } = action;
      const cell = state.board[row]?.[col];
      if (!cell || cell.state === 'revealed') return state;

      const newBoard = engineToggleFlag(state.board, row, col);
      const { mines } = DIFFICULTY_CONFIG[state.difficulty];
      return {
        ...state,
        board: newBoard,
        minesRemaining: mines - countFlags(newBoard),
      };
    }

    case 'REVEAL': {
      if (state.phase !== 'waiting' && state.phase !== 'playing') return state;
      const { row, col } = action;
      const cell = state.board[row]?.[col];
      if (!cell) return state;

      // --- First click: place mines then reveal ---
      if (state.phase === 'waiting') {
        const { cols, mines } = DIFFICULTY_CONFIG[state.difficulty];
        const safeIndex = row * cols + col;
        const boardWithMines = placeMines(state.board, safeIndex, mines);
        const boardRevealed = revealCell(boardWithMines, row, col);
        return {
          ...state,
          phase: 'playing',
          board: boardRevealed,
        };
      }

      // --- Chord reveal: click on already-revealed numbered cell ---
      if (cell.state === 'revealed' && cell.adjacentMines > 0) {
        let boardAfter = chordReveal(state.board, row, col);

        // Check if chord triggered a mine
        const hitMine = boardAfter.flat().some(
          c => c.isMine && c.state === 'revealed'
        );
        if (hitMine) {
          // Find which mine was triggered (first revealed mine that wasn't before)
          let tr = row, tc = col;
          outer: for (const r of boardAfter) {
            for (const c of r) {
              if (c.isMine && c.state === 'revealed' &&
                  state.board[c.row][c.col].state !== 'revealed') {
                tr = c.row; tc = c.col; break outer;
              }
            }
          }
          return {
            ...state,
            phase: 'lost',
            board: revealAllMines(boardAfter, tr, tc),
          };
        }

        if (checkWin(boardAfter)) {
          return {
            ...state,
            phase: 'won',
            board: flagAllMines(boardAfter),
          };
        }
        return { ...state, board: boardAfter };
      }

      // --- Normal reveal ---
      if (cell.state !== 'hidden' && cell.state !== 'question') return state;

      const boardRevealed = revealCell(state.board, row, col);
      const revealedCell = boardRevealed[row][col];

      if (revealedCell.isMine) {
        return {
          ...state,
          phase: 'lost',
          board: revealAllMines(boardRevealed, row, col),
        };
      }

      if (checkWin(boardRevealed)) {
        return {
          ...state,
          phase: 'won',
          board: flagAllMines(boardRevealed),
        };
      }

      return { ...state, board: boardRevealed };
    }

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useGame(initialDifficulty: Difficulty = 'easy') {
  const [state, dispatch] = useReducer(reducer, initialDifficulty, buildInitialState);
  const [bestTimes, setBestTimes] = useState<BestTimes>(() => loadBestTimes());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Timer management
  useEffect(() => {
    if (state.phase === 'playing') {
      timerRef.current = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    } else {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current !== null) clearInterval(timerRef.current);
    };
  }, [state.phase]);

  // Save best time on win
  useEffect(() => {
    if (state.phase === 'won') {
      saveBestTime(state.difficulty, state.elapsed);
      setBestTimes(loadBestTimes());
    }
  }, [state.phase, state.difficulty, state.elapsed]);

  const reveal = (row: number, col: number) => dispatch({ type: 'REVEAL', row, col });
  const toggleFlagCell = (row: number, col: number) => dispatch({ type: 'TOGGLE_FLAG', row, col });
  const restart = () => dispatch({ type: 'RESTART' });
  const setDifficulty = (d: Difficulty) => dispatch({ type: 'INIT', difficulty: d });
  const resetBestTimesHandler = () => {
    clearBestTimes();
    setBestTimes(loadBestTimes());
  };

  return {
    state,
    bestTimes,
    reveal,
    toggleFlag: toggleFlagCell,
    restart,
    setDifficulty,
    resetBestTimes: resetBestTimesHandler,
  };
}
