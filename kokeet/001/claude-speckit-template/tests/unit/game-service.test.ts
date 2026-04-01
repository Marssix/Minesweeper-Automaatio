import { describe, it, expect } from "vitest";
import { newGame, handleFirstClick, handleReveal, handleFlag, handleChord, tick } from "../../src/services/game-service.js";
import { DIFFICULTY_PRESETS } from "../../src/models/preset.js";
import type { CustomGridConfig } from "../../src/models/game.js";

const beginner = DIFFICULTY_PRESETS[0]!;

// ── newGame ───────────────────────────────────────────────────────────────────

describe("newGame", () => {
  it("creates a game in idle state", () => {
    const g = newGame(beginner);
    expect(g.state).toBe("idle");
  });

  it("sets correct board dimensions", () => {
    const g = newGame(beginner);
    expect(g.board.width).toBe(9);
    expect(g.board.height).toBe(9);
    expect(g.board.mineCount).toBe(10);
  });

  it("starts with zero flags and elapsed time", () => {
    const g = newGame(beginner);
    expect(g.flagCount).toBe(0);
    expect(g.elapsedMs).toBe(0);
    expect(g.startTime).toBeNull();
  });

  it("stores preset name for named presets", () => {
    const g = newGame(beginner);
    expect(g.presetName).toBe("Beginner");
  });

  it("stores null preset name for custom config", () => {
    const custom: CustomGridConfig = { width: 5, height: 5, mineCount: 5 };
    const g = newGame(custom);
    expect(g.presetName).toBeNull();
  });

  it("throws when mine count >= width*height", () => {
    const bad: CustomGridConfig = { width: 3, height: 3, mineCount: 9 };
    expect(() => newGame(bad)).toThrow();
  });

  it("throws when width is below minimum", () => {
    const bad: CustomGridConfig = { width: 1, height: 5, mineCount: 1 };
    expect(() => newGame(bad)).toThrow();
  });
});

// ── handleFirstClick ──────────────────────────────────────────────────────────

describe("handleFirstClick", () => {
  it("transitions game from idle to active", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);
    expect(g.state).toBe("active");
  });

  it("first-clicked cell is never a mine", () => {
    for (let seed = 0; seed < 20; seed++) {
      const g = newGame(beginner);
      handleFirstClick(g, 4, 4, seed);
      expect(g.board.cells[4]![4]!.isMine).toBe(false);
    }
  });

  it("sets startTime on first click", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 0, 0, 1);
    expect(g.startTime).not.toBeNull();
  });

  it("reveals the first-clicked cell", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);
    expect(g.board.cells[4]![4]!.isRevealed).toBe(true);
  });

  it("does nothing if game is not idle", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);
    const stateAfterFirst = g.state;
    handleFirstClick(g, 0, 0, 42); // second call should be no-op
    expect(g.state).toBe(stateAfterFirst);
  });
});

// ── handleReveal ──────────────────────────────────────────────────────────────

describe("handleReveal", () => {
  it("reveals a cell in active game", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);
    // Find an unrevealed safe cell
    const safeCell = g.board.cells.flat().find(c => !c.isMine && !c.isRevealed);
    if (safeCell) {
      handleReveal(g, safeCell.col, safeCell.row);
      expect(safeCell.isRevealed).toBe(true);
    }
  });

  it("transitions to lost when a mine is revealed", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);
    const mine = g.board.cells.flat().find(c => c.isMine);
    if (mine) {
      handleReveal(g, mine.col, mine.row);
      expect(g.state).toBe("lost");
    }
  });

  it("transitions to won when all safe cells are revealed", () => {
    // Use a tiny custom board for determinism
    const custom: CustomGridConfig = { width: 2, height: 2, mineCount: 1 };
    const g = newGame(custom);
    handleFirstClick(g, 0, 0, 42);
    // Reveal all safe cells
    g.board.cells.flat()
      .filter(c => !c.isMine && !c.isRevealed)
      .forEach(c => handleReveal(g, c.col, c.row));
    expect(g.state).toBe("won");
  });

  it("does nothing if game is not active", () => {
    const g = newGame(beginner);
    expect(g.state).toBe("idle");
    handleReveal(g, 0, 0);
    expect(g.state).toBe("idle");
  });
});

// ── handleFlag ────────────────────────────────────────────────────────────────

describe("handleFlag", () => {
  it("places a flag on an unrevealed cell", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);
    const cell = g.board.cells.flat().find(c => !c.isRevealed && !c.isFlagged);
    if (cell) {
      handleFlag(g, cell.col, cell.row);
      expect(cell.isFlagged).toBe(true);
      expect(g.flagCount).toBe(1);
    }
  });

  it("removes a flag on a flagged cell", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);
    const cell = g.board.cells.flat().find(c => !c.isRevealed);
    if (cell) {
      handleFlag(g, cell.col, cell.row);
      handleFlag(g, cell.col, cell.row);
      expect(cell.isFlagged).toBe(false);
      expect(g.flagCount).toBe(0);
    }
  });

  it("does nothing if game is not active", () => {
    const g = newGame(beginner);
    handleFlag(g, 0, 0);
    expect(g.flagCount).toBe(0);
  });
});

// ── handleChord ───────────────────────────────────────────────────────────────

describe("handleChord", () => {
  it("does nothing on an unrevealed cell", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);
    const stateSnapshot = g.state;
    handleChord(g, 0, 0); // unrevealed
    expect(g.state).toBe(stateSnapshot);
  });

  it("does nothing if game is not active", () => {
    const g = newGame(beginner);
    handleChord(g, 4, 4);
    expect(g.state).toBe("idle");
  });
});

// ── tick ──────────────────────────────────────────────────────────────────────

describe("tick", () => {
  it("updates elapsedMs when game is active", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);
    const before = g.elapsedMs;
    g.startTime = Date.now() - 500;
    tick(g);
    expect(g.elapsedMs).toBeGreaterThan(before);
  });

  it("does not update elapsedMs when game is idle", () => {
    const g = newGame(beginner);
    tick(g);
    expect(g.elapsedMs).toBe(0);
  });

  it("does not update elapsedMs when game is won", () => {
    const custom: CustomGridConfig = { width: 2, height: 2, mineCount: 1 };
    const g = newGame(custom);
    handleFirstClick(g, 0, 0, 42);
    g.board.cells.flat()
      .filter(c => !c.isMine && !c.isRevealed)
      .forEach(c => handleReveal(g, c.col, c.row));
    const frozen = g.elapsedMs;
    g.startTime = Date.now() - 1000;
    tick(g);
    expect(g.elapsedMs).toBe(frozen);
  });
});
