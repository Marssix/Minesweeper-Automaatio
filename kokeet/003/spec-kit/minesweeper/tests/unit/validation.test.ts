import { describe, it, expect } from 'vitest';
import { validateConfig } from '../../src/game/validation.ts';

describe('validateConfig', () => {
  it('accepts valid Easy preset', () => {
    const r = validateConfig({ cols: 9, rows: 9, mineCount: 10 });
    expect(r.valid).toBe(true);
    expect(r.errors).toHaveLength(0);
  });

  it('accepts valid Medium preset', () => {
    const r = validateConfig({ cols: 16, rows: 16, mineCount: 40 });
    expect(r.valid).toBe(true);
  });

  it('accepts valid Hard preset', () => {
    const r = validateConfig({ cols: 30, rows: 16, mineCount: 99 });
    expect(r.valid).toBe(true);
  });

  it('accepts minimum valid grid (5×5, 1 mine)', () => {
    const r = validateConfig({ cols: 5, rows: 5, mineCount: 1 });
    expect(r.valid).toBe(true);
  });

  it('accepts maximum mines (cols*rows − 1)', () => {
    const r = validateConfig({ cols: 5, rows: 5, mineCount: 24 });
    expect(r.valid).toBe(true);
  });

  it('rejects cols < 5', () => {
    const r = validateConfig({ cols: 4, rows: 9, mineCount: 5 });
    expect(r.valid).toBe(false);
    expect(r.errors.some((e) => e.toLowerCase().includes('column'))).toBe(true);
  });

  it('rejects cols > 30', () => {
    const r = validateConfig({ cols: 31, rows: 9, mineCount: 5 });
    expect(r.valid).toBe(false);
  });

  it('rejects rows < 5', () => {
    const r = validateConfig({ cols: 9, rows: 4, mineCount: 5 });
    expect(r.valid).toBe(false);
    expect(r.errors.some((e) => e.toLowerCase().includes('row'))).toBe(true);
  });

  it('rejects rows > 24', () => {
    const r = validateConfig({ cols: 9, rows: 25, mineCount: 5 });
    expect(r.valid).toBe(false);
  });

  it('rejects mineCount = 0', () => {
    const r = validateConfig({ cols: 9, rows: 9, mineCount: 0 });
    expect(r.valid).toBe(false);
  });

  it('rejects mineCount equal to total cells', () => {
    // 9*9 = 81; max = 80
    const r = validateConfig({ cols: 9, rows: 9, mineCount: 81 });
    expect(r.valid).toBe(false);
  });

  it('rejects mineCount exceeding total cells', () => {
    const r = validateConfig({ cols: 9, rows: 9, mineCount: 100 });
    expect(r.valid).toBe(false);
  });

  it('returns multiple errors when both cols and rows are invalid', () => {
    const r = validateConfig({ cols: 2, rows: 2, mineCount: 1 });
    expect(r.valid).toBe(false);
    expect(r.errors.length).toBeGreaterThanOrEqual(2);
  });
});
