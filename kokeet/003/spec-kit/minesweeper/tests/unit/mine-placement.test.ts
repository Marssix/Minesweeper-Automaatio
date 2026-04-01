import { describe, it, expect } from 'vitest';
import { placeMines } from '../../src/game/mine-placement.ts';

const EASY = { cols: 9, rows: 9, mineCount: 10 };

describe('placeMines', () => {
  it('places the correct number of mines', () => {
    const mines = placeMines(EASY, 4, 4);
    expect(mines.size).toBe(10);
  });

  it('never places a mine on the excluded cell', () => {
    for (let trial = 0; trial < 50; trial++) {
      const mines = placeMines(EASY, 4, 4);
      expect(mines.has('4,4')).toBe(false);
    }
  });

  it('only produces valid cell coordinates', () => {
    const mines = placeMines(EASY, 0, 0);
    for (const key of mines) {
      const [r, c] = key.split(',').map(Number);
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r!).toBeLessThan(EASY.rows);
      expect(c).toBeGreaterThanOrEqual(0);
      expect(c!).toBeLessThan(EASY.cols);
    }
  });

  it('produces unique mine positions (no duplicates)', () => {
    const mines = placeMines(EASY, 0, 0);
    // Set by definition has no duplicates; just verify size matches mineCount
    expect(mines.size).toBe(EASY.mineCount);
  });

  it('works on a minimum grid (5×5, 1 mine)', () => {
    const mines = placeMines({ cols: 5, rows: 5, mineCount: 1 }, 2, 2);
    expect(mines.size).toBe(1);
    expect(mines.has('2,2')).toBe(false);
  });

  it('fills almost the entire grid (max mines)', () => {
    // 5×5 = 25 cells; exclude (0,0); max mines = 24
    const mines = placeMines({ cols: 5, rows: 5, mineCount: 24 }, 0, 0);
    expect(mines.size).toBe(24);
    expect(mines.has('0,0')).toBe(false);
  });

  it('distributes mines across the grid (statistical sanity check)', () => {
    // Run 100 trials; each quadrant of a 10×10 grid should get some mines
    const config = { cols: 10, rows: 10, mineCount: 20 };
    const quadrantCounts = [0, 0, 0, 0]; // TL, TR, BL, BR

    for (let t = 0; t < 100; t++) {
      const mines = placeMines(config, 5, 5);
      for (const key of mines) {
        const [r, c] = key.split(',').map(Number);
        const q = (r! < 5 ? 0 : 2) + (c! < 5 ? 0 : 1);
        quadrantCounts[q]!++;
      }
    }

    // Each quadrant should have been hit at least once across 100 trials
    for (const count of quadrantCounts) {
      expect(count).toBeGreaterThan(0);
    }
  });
});
