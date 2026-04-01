import type { GameConfig, ValidationResult } from './types.ts';

export function validateConfig(config: GameConfig): ValidationResult {
  const errors: string[] = [];

  if (!Number.isInteger(config.cols) || config.cols < 5 || config.cols > 30) {
    errors.push(`Columns must be between 5 and 30 (got ${config.cols}).`);
  }
  if (!Number.isInteger(config.rows) || config.rows < 5 || config.rows > 24) {
    errors.push(`Rows must be between 5 and 24 (got ${config.rows}).`);
  }

  // Only validate mineCount if dimensions are valid
  const validDims =
    Number.isInteger(config.cols) && config.cols >= 5 && config.cols <= 30 &&
    Number.isInteger(config.rows) && config.rows >= 5 && config.rows <= 24;

  if (validDims) {
    const maxMines = config.cols * config.rows - 1;
    if (!Number.isInteger(config.mineCount) || config.mineCount < 1 || config.mineCount > maxMines) {
      errors.push(`Mine count must be between 1 and ${maxMines} (got ${config.mineCount}).`);
    }
  }

  return { valid: errors.length === 0, errors };
}
