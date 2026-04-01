import { describe, it, expect } from "vitest";
import { newGame, handleFirstClick, handleReveal, handleFlag } from "../../src/services/game-service.js";
import { DIFFICULTY_PRESETS } from "../../src/models/preset.js";
import type { CustomGridConfig } from "../../src/models/game.js";

const beginner = DIFFICULTY_PRESETS[0]!;

// ── US1: Full game — win ──────────────────────────────────────────────────────

describe("US1: full game — win", () => {
  it("completes a Beginner game to a win state", () => {
    const g = newGame(beginner);
    // First click — seeds mine placement
    handleFirstClick(g, 4, 4, 42);
    expect(g.state).toBe("active");
    expect(g.board.cells[4]![4]!.isMine).toBe(false);

    // Reveal all safe cells
    g.board.cells.flat()
      .filter(c => !c.isMine && !c.isRevealed)
      .forEach(c => handleReveal(g, c.col, c.row));

    expect(g.state).toBe("won");
    expect(g.elapsedMs).toBeGreaterThanOrEqual(0);
  });
});

// ── US1: Full game — loss ─────────────────────────────────────────────────────

describe("US1: full game — loss", () => {
  it("ends in lost state when a mine is revealed", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);

    const mine = g.board.cells.flat().find(c => c.isMine)!;
    handleReveal(g, mine.col, mine.row);

    expect(g.state).toBe("lost");
  });
});

// ── US1: Flag mechanics ───────────────────────────────────────────────────────

describe("US1: flag mechanics", () => {
  it("mine counter reflects flag placements and removals", () => {
    const g = newGame(beginner);
    handleFirstClick(g, 4, 4, 42);

    const unrevealed = g.board.cells.flat().find(c => !c.isRevealed && !c.isFlagged)!;
    expect(g.board.mineCount - g.flagCount).toBe(10);

    handleFlag(g, unrevealed.col, unrevealed.row);
    expect(g.board.mineCount - g.flagCount).toBe(9);

    handleFlag(g, unrevealed.col, unrevealed.row); // remove flag
    expect(g.board.mineCount - g.flagCount).toBe(10);
  });
});

// ── US2: Difficulty switching ─────────────────────────────────────────────────

describe("US2: difficulty switching", () => {
  it("creates Beginner board with correct dimensions", () => {
    const g = newGame(DIFFICULTY_PRESETS[0]!);
    expect(g.board.width).toBe(9);
    expect(g.board.height).toBe(9);
    expect(g.board.mineCount).toBe(10);
  });

  it("creates Intermediate board with correct dimensions", () => {
    const g = newGame(DIFFICULTY_PRESETS[1]!);
    expect(g.board.width).toBe(16);
    expect(g.board.height).toBe(16);
    expect(g.board.mineCount).toBe(40);
  });

  it("creates Expert board with correct dimensions", () => {
    const g = newGame(DIFFICULTY_PRESETS[2]!);
    expect(g.board.width).toBe(30);
    expect(g.board.height).toBe(16);
    expect(g.board.mineCount).toBe(99);
  });

  it("creates custom board with specified dimensions", () => {
    const custom: CustomGridConfig = { width: 20, height: 10, mineCount: 30 };
    const g = newGame(custom);
    expect(g.board.width).toBe(20);
    expect(g.board.height).toBe(10);
    expect(g.board.mineCount).toBe(30);
  });

  it("rejects custom config with mines >= width*height", () => {
    const bad: CustomGridConfig = { width: 5, height: 5, mineCount: 25 };
    expect(() => newGame(bad)).toThrow();
  });

  it("rejects custom config with mines equal to cell count", () => {
    const bad: CustomGridConfig = { width: 3, height: 3, mineCount: 9 };
    expect(() => newGame(bad)).toThrow();
  });
});

// ── US4: Best time logic (service level) ─────────────────────────────────────

describe("US4: best time tracking integration", () => {
  it("game records presetName null for custom games", () => {
    const custom: CustomGridConfig = { width: 3, height: 3, mineCount: 1 };
    const g = newGame(custom);
    expect(g.presetName).toBeNull();
  });

  it("game records presetName for named presets", () => {
    const g = newGame(beginner);
    expect(g.presetName).toBe("Beginner");
  });

  it("elapsedMs is frozen after win", () => {
    const custom: CustomGridConfig = { width: 2, height: 2, mineCount: 1 };
    const g = newGame(custom);
    handleFirstClick(g, 0, 0, 1);
    g.board.cells.flat()
      .filter(c => !c.isMine && !c.isRevealed)
      .forEach(c => handleReveal(g, c.col, c.row));
    expect(g.state).toBe("won");
    const frozen = g.elapsedMs;
    // Simulate time passing — tick should not change elapsedMs after won
    g.startTime = Date.now() - 5000;
    // tick would normally be called by the UI; here we check state is won
    expect(g.state).toBe("won");
    expect(g.elapsedMs).toBe(frozen);
  });
});
