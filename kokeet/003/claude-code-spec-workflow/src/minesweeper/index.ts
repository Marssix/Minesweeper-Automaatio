import { createGame, revealCell, tickTimer, toggleFlag } from './game';
import { Renderer } from './renderer';
import { DIFFICULTIES } from './types';
import type { GameState } from './types';

const boardEl = document.getElementById('board') as HTMLElement;
const mineCountEl = document.getElementById('mine-count') as HTMLElement;
const timerEl = document.getElementById('timer') as HTMLElement;
const statusEl = document.getElementById('status') as HTMLElement;
const resetBtn = document.getElementById('reset-btn') as HTMLButtonElement;
const difficultySelect = document.getElementById('difficulty') as HTMLSelectElement;

let state: GameState;
let timerInterval: ReturnType<typeof setInterval> | null = null;

const renderer = new Renderer(
  boardEl,
  mineCountEl,
  timerEl,
  statusEl,
  (row, col) => handleReveal(row, col),
  (row, col) => handleFlag(row, col)
);

function startNewGame(): void {
  stopTimer();
  const difficulty = difficultySelect.value;
  const config = DIFFICULTIES[difficulty] ?? DIFFICULTIES['beginner']!;
  state = createGame(config);
  resetBtn.textContent = '🙂';
  renderer.render(state);
}

function stopTimer(): void {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function startTimer(): void {
  if (timerInterval !== null) return;
  timerInterval = setInterval(() => {
    state = tickTimer(state);
    timerEl.textContent = String(state.elapsedSeconds).padStart(3, '0');
  }, 1000);
}

function handleReveal(row: number, col: number): void {
  const wasIdle = state.status === 'idle';
  state = revealCell(state, row, col);

  if (wasIdle && state.status === 'playing') {
    startTimer();
  }

  if (state.status === 'won') {
    stopTimer();
    resetBtn.textContent = '😎';
  } else if (state.status === 'lost') {
    stopTimer();
    resetBtn.textContent = '😵';
  }

  renderer.render(state);
}

function handleFlag(row: number, col: number): void {
  state = toggleFlag(state, row, col);
  renderer.render(state);
}

resetBtn.addEventListener('click', startNewGame);
difficultySelect.addEventListener('change', startNewGame);

// Start initial game
startNewGame();
