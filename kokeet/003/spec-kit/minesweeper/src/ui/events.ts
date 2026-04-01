import type { Game, GameConfig } from '../game/types.ts';
import { createGame, revealCell, toggleFlag, restartGame } from '../game/engine.ts';
import { validateConfig } from '../game/validation.ts';
import { renderGame } from './render.ts';
import { showConfig, showGame } from './screens.ts';
import { startTimer, stopTimer } from './timer.ts';

const PRESETS: Record<string, GameConfig> = {
  easy:   { cols: 9,  rows: 9,  mineCount: 10 },
  medium: { cols: 16, rows: 16, mineCount: 40 },
  hard:   { cols: 30, rows: 16, mineCount: 99 },
};

// Module-level game state (single mutable reference)
let game: Game | null = null;

function setGame(next: Game): void {
  game = next;
}

// ── Config screen ──────────────────────────────────────────────────────────

function getConfigInputs(): GameConfig {
  const cols   = parseInt((document.getElementById('input-cols')   as HTMLInputElement).value, 10);
  const rows   = parseInt((document.getElementById('input-rows')   as HTMLInputElement).value, 10);
  const mineCount = parseInt((document.getElementById('input-mines') as HTMLInputElement).value, 10);
  return { cols, rows, mineCount };
}

function prefillInputs(config: GameConfig): void {
  (document.getElementById('input-cols')   as HTMLInputElement).value = String(config.cols);
  (document.getElementById('input-rows')   as HTMLInputElement).value = String(config.rows);
  (document.getElementById('input-mines')  as HTMLInputElement).value = String(config.mineCount);
}

// ── Wire everything ────────────────────────────────────────────────────────

export function wireEvents(): void {
  // Difficulty preset buttons
  document.querySelectorAll<HTMLButtonElement>('[data-difficulty]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = PRESETS[btn.dataset['difficulty']!];
      if (preset) prefillInputs(preset);
    });
  });

  // Start game
  document.getElementById('btn-start')!.addEventListener('click', () => {
    const config = getConfigInputs();
    const validation = validateConfig(config);
    const errorEl = document.getElementById('config-error')!;

    if (!validation.valid) {
      errorEl.textContent = validation.errors.join(' ');
      return;
    }

    errorEl.textContent = '';
    stopTimer();
    setGame(createGame(config));
    showGame();
    renderGame(game!);
  });

  // Grid: left-click → reveal
  document.getElementById('grid')!.addEventListener('click', (e) => {
    if (!game) return;
    const cell = (e.target as HTMLElement).closest<HTMLElement>('.cell');
    if (!cell) return;

    const row = parseInt(cell.dataset['row']!, 10);
    const col = parseInt(cell.dataset['col']!, 10);

    const wasNotStarted = game.status === 'notStarted';
    setGame(revealCell(game, row, col));

    if (wasNotStarted && game!.status === 'inProgress') {
      startTimer(() => renderGame(game!));
    }

    if (game!.status === 'won' || game!.status === 'lost') {
      stopTimer();
    }

    renderGame(game!);
  });

  // Grid: right-click → toggle flag
  document.getElementById('grid')!.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (!game) return;
    const cell = (e.target as HTMLElement).closest<HTMLElement>('.cell');
    if (!cell) return;

    const row = parseInt(cell.dataset['row']!, 10);
    const col = parseInt(cell.dataset['col']!, 10);

    setGame(toggleFlag(game, row, col));
    renderGame(game!);
  });

  // Restart (same config, new mines)
  document.getElementById('btn-restart')!.addEventListener('click', () => {
    if (!game) return;
    stopTimer();
    setGame(restartGame(game));
    renderGame(game!);
  });

  // New Game → back to config screen
  document.getElementById('btn-new-game')!.addEventListener('click', () => {
    stopTimer();
    game = null;
    showConfig();
  });
}
