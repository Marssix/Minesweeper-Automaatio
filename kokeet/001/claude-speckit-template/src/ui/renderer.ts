import type { Game } from "../models/game.js";
import type { BestTime } from "../models/best-time.js";
import { getCellState } from "../models/cell.js";

function pad(n: number, digits = 3): string {
  return String(Math.min(n, 999)).padStart(digits, "0");
}

function formatTime(ms: number): string {
  return pad(Math.floor(ms / 1000));
}

export function renderBoard(game: Game): void {
  const boardEl = document.getElementById("board")!;
  boardEl.style.gridTemplateColumns = `repeat(${game.board.width}, 28px)`;
  boardEl.innerHTML = "";

  for (let row = 0; row < game.board.height; row++) {
    for (let col = 0; col < game.board.width; col++) {
      const cell = game.board.cells[row]![col]!;
      const el = document.createElement("div");
      el.className = "cell";
      el.dataset["col"] = String(col);
      el.dataset["row"] = String(row);
      el.setAttribute("role", "gridcell");

      const state = getCellState(cell);

      if (state === "unrevealed") {
        el.classList.add("unrevealed");
      } else if (state === "flagged") {
        el.classList.add("flagged");
        el.setAttribute("aria-label", "Flagged");
      } else if (state === "revealed-mine") {
        el.classList.add("mine-revealed");
        el.setAttribute("aria-label", "Mine");
      } else {
        el.classList.add("revealed");
        if (cell.adjacentMines > 0) {
          el.textContent = String(cell.adjacentMines);
          el.dataset["n"] = String(cell.adjacentMines);
        }
        el.setAttribute("aria-label", String(cell.adjacentMines));
      }

      boardEl.appendChild(el);
    }
  }
}

export function renderHeader(game: Game): void {
  const mineCounter = document.getElementById("mine-counter")!;
  const timerEl = document.getElementById("timer")!;
  const restartBtn = document.getElementById("restart-btn")!;

  const remaining = game.board.mineCount - game.flagCount;
  mineCounter.textContent = pad(Math.max(-99, remaining));
  timerEl.textContent = formatTime(game.elapsedMs);

  if (game.state === "won") restartBtn.textContent = "😎";
  else if (game.state === "lost") restartBtn.textContent = "😵";
  else restartBtn.textContent = "🙂";
}

export function renderOverlay(game: Game): void {
  const overlay = document.getElementById("overlay")!;
  const msg = document.getElementById("overlay-message")!;
  const timeEl = document.getElementById("overlay-time")!;

  if (game.state === "won" || game.state === "lost") {
    msg.textContent = game.state === "won" ? "You Win! 🎉" : "Game Over 💥";
    timeEl.textContent = `Time: ${(game.elapsedMs / 1000).toFixed(1)}s`;
    overlay.hidden = false;
  } else {
    overlay.hidden = true;
  }
}

export function renderDifficultySelector(activePresetName: string | null): void {
  document.querySelectorAll(".preset-btn").forEach(btn => {
    btn.classList.toggle("active", (btn as HTMLElement).dataset["preset"] === activePresetName);
  });
}

export function renderCustomError(message: string | null): void {
  const el = document.getElementById("custom-error")!;
  if (message) {
    el.textContent = message;
    el.hidden = false;
  } else {
    el.hidden = true;
  }
}

export function renderBestTimes(times: Record<string, BestTime | null>): void {
  const presets = ["Beginner", "Intermediate", "Expert"] as const;
  for (const name of presets) {
    const el = document.getElementById(`best-${name}`);
    if (el) {
      const t = times[name];
      el.textContent = t ? `${(t.elapsedMs / 1000).toFixed(1)}s` : "—";
    }
  }
}
