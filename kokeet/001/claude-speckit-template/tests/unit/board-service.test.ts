import { describe, it, expect } from "vitest";
import { createBoard, placeMines, calculateAdjacency, revealCell, isWon, chordReveal } from "../../src/services/board-service.js";

// ── createBoard ──────────────────────────────────────────────────────────────

describe("createBoard", () => {
  it("creates correct dimensions", () => {
    const b = createBoard(9, 9, 10);
    expect(b.width).toBe(9);
    expect(b.height).toBe(9);
    expect(b.mineCount).toBe(10);
  });

  it("creates correct number of cells", () => {
    const b = createBoard(9, 9, 10);
    expect(b.cells.length).toBe(9);
    b.cells.forEach(row => expect(row.length).toBe(9));
  });

  it("all cells start unrevealed and unflagged", () => {
    const b = createBoard(5, 5, 5);
    b.cells.flat().forEach(c => {
      expect(c.isRevealed).toBe(false);
      expect(c.isFlagged).toBe(false);
      expect(c.isMine).toBe(false);
    });
  });

  it("cell coordinates match position", () => {
    const b = createBoard(3, 3, 1);
    expect(b.cells[0]![0]!.col).toBe(0);
    expect(b.cells[0]![0]!.row).toBe(0);
    expect(b.cells[2]![2]!.col).toBe(2);
    expect(b.cells[2]![2]!.row).toBe(2);
  });
});

// ── placeMines ───────────────────────────────────────────────────────────────

describe("placeMines", () => {
  it("places exactly mineCount mines", () => {
    const b = createBoard(9, 9, 10);
    placeMines(b, [{ col: 4, row: 4 }], 42);
    const count = b.cells.flat().filter(c => c.isMine).length;
    expect(count).toBe(10);
  });

  it("does not place a mine on the safe cell", () => {
    const b = createBoard(9, 9, 10);
    placeMines(b, [{ col: 4, row: 4 }], 42);
    expect(b.cells[4]![4]!.isMine).toBe(false);
  });

  it("does not place mines on any of multiple safe cells", () => {
    const b = createBoard(9, 9, 5);
    const safe = [{ col: 0, row: 0 }, { col: 1, row: 0 }, { col: 0, row: 1 }];
    placeMines(b, safe, 99);
    safe.forEach(({ col, row }) => expect(b.cells[row]![col]!.isMine).toBe(false));
  });

  it("produces the same layout with the same seed", () => {
    const b1 = createBoard(9, 9, 10);
    const b2 = createBoard(9, 9, 10);
    placeMines(b1, [{ col: 0, row: 0 }], 123);
    placeMines(b2, [{ col: 0, row: 0 }], 123);
    b1.cells.flat().forEach((c, i) => {
      expect(c.isMine).toBe(b2.cells.flat()[i]!.isMine);
    });
  });

  it("produces different layouts with different seeds", () => {
    const b1 = createBoard(9, 9, 10);
    const b2 = createBoard(9, 9, 10);
    placeMines(b1, [{ col: 0, row: 0 }], 1);
    placeMines(b2, [{ col: 0, row: 0 }], 9999);
    const same = b1.cells.flat().every((c, i) => c.isMine === b2.cells.flat()[i]!.isMine);
    expect(same).toBe(false);
  });
});

// ── calculateAdjacency ────────────────────────────────────────────────────────

describe("calculateAdjacency", () => {
  it("counts correct adjacency for a known layout", () => {
    // 3x3: mine at (0,0), rest safe
    const b = createBoard(3, 3, 1);
    (b.cells[0]![0] as { isMine: boolean }).isMine = true;
    calculateAdjacency(b);
    // (1,0) and (0,1) and (1,1) are neighbours of the mine
    expect(b.cells[0]![1]!.adjacentMines).toBe(1);
    expect(b.cells[1]![0]!.adjacentMines).toBe(1);
    expect(b.cells[1]![1]!.adjacentMines).toBe(1);
    // (2,2) is not adjacent
    expect(b.cells[2]![2]!.adjacentMines).toBe(0);
  });

  it("mine cell always has adjacentMines 0", () => {
    const b = createBoard(3, 3, 1);
    (b.cells[1]![1] as { isMine: boolean }).isMine = true;
    calculateAdjacency(b);
    expect(b.cells[1]![1]!.adjacentMines).toBe(0);
  });

  it("corner cell counts only valid neighbours", () => {
    const b = createBoard(3, 3, 0);
    (b.cells[0]![1] as { isMine: boolean }).isMine = true;
    (b.cells[1]![0] as { isMine: boolean }).isMine = true;
    calculateAdjacency(b);
    expect(b.cells[0]![0]!.adjacentMines).toBe(2);
  });
});

// ── revealCell ───────────────────────────────────────────────────────────────

describe("revealCell", () => {
  it("reveals a single non-zero cell", () => {
    const b = createBoard(3, 3, 0);
    (b.cells[0]![1] as { isMine: boolean }).isMine = true;
    calculateAdjacency(b);
    const revealed = revealCell(b, 0, 0);
    expect(revealed.length).toBe(1);
    expect(b.cells[0]![0]!.isRevealed).toBe(true);
  });

  it("flood-fills when adjacentMines is 0", () => {
    // 5x1 board, mine at col 4 — cols 0-3 should all flood-fill from col 0
    const b = createBoard(5, 1, 0);
    (b.cells[0]![4] as { isMine: boolean }).isMine = true;
    calculateAdjacency(b);
    const revealed = revealCell(b, 0, 0);
    // col 0,1,2 are zero; col 3 has adjacentMines=1 — still revealed
    expect(revealed.length).toBe(4);
    expect(b.cells[0]![0]!.isRevealed).toBe(true);
    expect(b.cells[0]![3]!.isRevealed).toBe(true);
    expect(b.cells[0]![4]!.isRevealed).toBe(false);
  });

  it("does not reveal a flagged cell", () => {
    const b = createBoard(3, 3, 0);
    calculateAdjacency(b);
    b.cells[0]![1]!.isFlagged = true;
    const revealed = revealCell(b, 0, 0);
    expect(b.cells[0]![1]!.isRevealed).toBe(false);
    expect(revealed.every(c => c.col !== 1 || c.row !== 0)).toBe(true);
  });

  it("does not re-reveal an already-revealed cell", () => {
    const b = createBoard(3, 3, 0);
    calculateAdjacency(b);
    b.cells[1]![1]!.isRevealed = true;
    const revealed = revealCell(b, 0, 0);
    expect(revealed.every(c => c.col !== 1 || c.row !== 1)).toBe(true);
  });
});

// ── isWon ────────────────────────────────────────────────────────────────────

describe("isWon", () => {
  it("returns false when some safe cells are unrevealed", () => {
    const b = createBoard(3, 3, 1);
    (b.cells[0]![0] as { isMine: boolean }).isMine = true;
    calculateAdjacency(b);
    expect(isWon(b)).toBe(false);
  });

  it("returns true when all safe cells are revealed", () => {
    const b = createBoard(2, 2, 1);
    (b.cells[0]![0] as { isMine: boolean }).isMine = true;
    calculateAdjacency(b);
    // Reveal the 3 safe cells
    b.cells[0]![1]!.isRevealed = true;
    b.cells[1]![0]!.isRevealed = true;
    b.cells[1]![1]!.isRevealed = true;
    expect(isWon(b)).toBe(true);
  });
});

// ── chordReveal ───────────────────────────────────────────────────────────────

describe("chordReveal", () => {
  it("returns empty when adjacent flag count < cell number", () => {
    const b = createBoard(3, 3, 0);
    (b.cells[0]![0] as { isMine: boolean }).isMine = true;
    calculateAdjacency(b);
    b.cells[1]![1]!.isRevealed = true; // adjacentMines = 1
    // No flags placed
    const revealed = chordReveal(b, 1, 1);
    expect(revealed.length).toBe(0);
  });

  it("reveals unflagged neighbours when flag count equals cell number", () => {
    const b = createBoard(3, 3, 0);
    (b.cells[0]![0] as { isMine: boolean }).isMine = true;
    calculateAdjacency(b);
    b.cells[1]![1]!.isRevealed = true; // number "1"
    b.cells[0]![0]!.isFlagged = true;  // 1 flag = matches adjacentMines
    const revealed = chordReveal(b, 1, 1);
    // All non-flagged, non-revealed neighbours should be revealed
    expect(revealed.length).toBeGreaterThan(0);
    revealed.forEach(c => {
      expect(c.isRevealed).toBe(true);
      expect(c.isFlagged).toBe(false);
    });
  });

  it("returns empty when called on an unrevealed cell", () => {
    const b = createBoard(3, 3, 1);
    (b.cells[0]![0] as { isMine: boolean }).isMine = true;
    calculateAdjacency(b);
    const revealed = chordReveal(b, 1, 1);
    expect(revealed.length).toBe(0);
  });
});
