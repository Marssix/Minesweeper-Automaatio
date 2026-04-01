import type { Game } from "../models/game.js";
import type { DifficultyPreset } from "../models/preset.js";
import { DIFFICULTY_PRESETS } from "../models/preset.js";
import type { CustomGridConfig } from "../models/game.js";
import { handleFirstClick, handleReveal, handleFlag, handleChord, newGame } from "../services/game-service.js";
import { saveBestTimeIfBetter, getAllBestTimes } from "../services/storage-service.js";
import { renderBoard, renderHeader, renderOverlay, renderDifficultySelector, renderCustomError, renderBestTimes } from "./renderer.js";

let game: Game = newGame(DIFFICULTY_PRESETS[0]!);
let timerInterval: ReturnType<typeof setInterval> | null = null;

function render(): void {
  renderBoard(game);
  renderHeader(game);
  renderOverlay(game);
}

function stopTimer(): void {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function startTimer(): void {
  stopTimer();
  timerInterval = setInterval(() => {
    if (game.state === "active") {
      game.elapsedMs = Date.now() - (game.startTime ?? Date.now());
      renderHeader(game);
    } else {
      stopTimer();
    }
  }, 100);
}

function startNewGame(config: DifficultyPreset | CustomGridConfig): void {
  stopTimer();
  game = newGame(config);
  const presetName = "name" in config ? config.name : null;
  renderDifficultySelector(presetName);
  render();
}

export function bindEvents(): void {
  // Board events
  const boardEl = document.getElementById("board")!;

  boardEl.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const target = (e.target as HTMLElement).closest(".cell") as HTMLElement | null;
    if (!target) return;
    const col = Number(target.dataset["col"]);
    const row = Number(target.dataset["row"]);
    if (game.state === "idle") return;
    handleFlag(game, col, row);
    render();
  });

  boardEl.addEventListener("click", (e) => {
    const target = (e.target as HTMLElement).closest(".cell") as HTMLElement | null;
    if (!target) return;
    const col = Number(target.dataset["col"]);
    const row = Number(target.dataset["row"]);

    if (game.state === "idle") {
      handleFirstClick(game, col, row);
      startTimer();
    } else if (game.state === "active") {
      handleReveal(game, col, row);
    }

    // Re-read state after mutation (handleReveal/handleFirstClick may change it)
    const postState = game.state as string;
    if (postState === "won") {
      stopTimer();
      saveBestTimeIfBetter(game.presetName, game.elapsedMs);
      renderBestTimes(getAllBestTimes());
    } else if (postState === "lost") {
      stopTimer();
    }

    render();
  });

  // Middle-click chord
  boardEl.addEventListener("auxclick", (e) => {
    const me = e as MouseEvent;
    if (me.button !== 1) return;
    const target = (e.target as HTMLElement).closest(".cell") as HTMLElement | null;
    if (!target) return;
    const col = Number(target.dataset["col"]);
    const row = Number(target.dataset["row"]);
    if (game.state !== "active") return;
    handleChord(game, col, row);

    const chordState = game.state as string;
    if (chordState === "won") {
      stopTimer();
      saveBestTimeIfBetter(game.presetName, game.elapsedMs);
      renderBestTimes(getAllBestTimes());
    } else if (chordState === "lost") {
      stopTimer();
    }
    render();
  });

  // Prevent context menu on middle-click
  boardEl.addEventListener("mousedown", (e) => {
    if (e.button === 1) e.preventDefault();
  });

  // Restart buttons
  function restart(): void {
    const activeBtn = document.querySelector(".preset-btn.active") as HTMLElement | null;
    const presetName = activeBtn?.dataset["preset"] as string | undefined;
    const preset = DIFFICULTY_PRESETS.find(p => p.name === presetName) ?? DIFFICULTY_PRESETS[0]!;
    startNewGame(preset);
  }

  document.getElementById("restart-btn")!.addEventListener("click", restart);
  document.getElementById("overlay-restart-btn")!.addEventListener("click", restart);

  // Difficulty presets
  document.querySelectorAll(".preset-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const name = (btn as HTMLElement).dataset["preset"];
      const preset = DIFFICULTY_PRESETS.find(p => p.name === name);
      if (preset) {
        document.getElementById("custom-form")!.hidden = true;
        startNewGame(preset);
      }
    });
  });

  // Custom game toggle
  document.getElementById("custom-toggle-btn")!.addEventListener("click", () => {
    const form = document.getElementById("custom-form")!;
    form.hidden = !form.hidden;
  });

  // Custom game submit
  document.getElementById("custom-form")!.addEventListener("submit", (e) => {
    e.preventDefault();
    const w = Number((document.getElementById("custom-width") as HTMLInputElement).value);
    const h = Number((document.getElementById("custom-height") as HTMLInputElement).value);
    const m = Number((document.getElementById("custom-mines") as HTMLInputElement).value);
    const config: CustomGridConfig = { width: w, height: h, mineCount: m };
    try {
      startNewGame(config);
      document.getElementById("custom-form")!.hidden = true;
      renderCustomError(null);
    } catch (err) {
      renderCustomError(err instanceof Error ? err.message : "Invalid configuration");
    }
  });
}

export function getInitialGame(): Game {
  return game;
}
