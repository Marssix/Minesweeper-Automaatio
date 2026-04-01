import type { Game, CustomGridConfig } from "../models/game.js";
import type { DifficultyPreset } from "../models/preset.js";
import { createBoard, placeMines, calculateAdjacency, revealCell, toggleFlag, chordReveal, isWon } from "./board-service.js";

// ── Validation ────────────────────────────────────────────────────────────────

function validateCustomConfig(config: CustomGridConfig): void {
  if (config.width < 2 || config.width > 50) {
    throw new Error(`Width must be 2–50, got ${config.width}`);
  }
  if (config.height < 2 || config.height > 30) {
    throw new Error(`Height must be 2–30, got ${config.height}`);
  }
  if (config.mineCount < 1) {
    throw new Error("Mine count must be at least 1");
  }
  if (config.mineCount >= config.width * config.height) {
    throw new Error(
      `Mine count (${config.mineCount}) must be less than total cells (${config.width * config.height})`
    );
  }
}

function isPreset(config: DifficultyPreset | CustomGridConfig): config is DifficultyPreset {
  return "name" in config;
}

// ── newGame ───────────────────────────────────────────────────────────────────

export function newGame(config: DifficultyPreset | CustomGridConfig): Game {
  if (!isPreset(config)) {
    validateCustomConfig(config);
  }
  const board = createBoard(config.width, config.height, config.mineCount);
  return {
    board,
    state: "idle",
    flagCount: 0,
    startTime: null,
    elapsedMs: 0,
    presetName: isPreset(config) ? config.name : null,
  };
}

// ── handleFirstClick ──────────────────────────────────────────────────────────

export function handleFirstClick(game: Game, col: number, row: number, seed?: number): void {
  if (game.state !== "idle") return;
  placeMines(game.board, [{ col, row }], seed);
  calculateAdjacency(game.board);
  game.state = "active";
  game.startTime = Date.now();
  // Reveal the first cell
  handleReveal(game, col, row);
}

// ── handleReveal ──────────────────────────────────────────────────────────────

export function handleReveal(game: Game, col: number, row: number): void {
  if (game.state !== "active") return;
  const cell = game.board.cells[row]![col]!;
  if (cell.isFlagged || cell.isRevealed) return;

  if (cell.isMine) {
    cell.isRevealed = true;
    game.state = "lost";
    return;
  }

  revealCell(game.board, col, row);

  if (isWon(game.board)) {
    game.state = "won";
    game.elapsedMs = Date.now() - (game.startTime ?? Date.now());
  }
}

// ── handleFlag ────────────────────────────────────────────────────────────────

export function handleFlag(game: Game, col: number, row: number): void {
  if (game.state !== "active") return;
  const cell = game.board.cells[row]![col]!;
  if (cell.isRevealed) return;
  toggleFlag(game.board, col, row);
  game.flagCount += cell.isFlagged ? 1 : -1;
}

// ── handleChord ───────────────────────────────────────────────────────────────

export function handleChord(game: Game, col: number, row: number): void {
  if (game.state !== "active") return;
  const revealed = chordReveal(game.board, col, row);
  if (revealed.length === 0) return;

  // Check if a mine was revealed
  if (revealed.some(c => c.isMine)) {
    game.state = "lost";
    return;
  }

  if (isWon(game.board)) {
    game.state = "won";
    game.elapsedMs = Date.now() - (game.startTime ?? Date.now());
  }
}

// ── tick ──────────────────────────────────────────────────────────────────────

export function tick(game: Game): void {
  if (game.state !== "active" || game.startTime === null) return;
  game.elapsedMs = Date.now() - game.startTime;
}
