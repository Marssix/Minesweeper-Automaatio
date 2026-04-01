import { useState } from 'react';
import type { DifficultyConfig } from '../types/game';
import { PRESETS } from '../types/game';
import styles from './DifficultySelector.module.css';

interface DifficultySelectorProps {
  current: DifficultyConfig;
  onChange: (config: DifficultyConfig) => void;
}

interface CustomValues {
  rows: string;
  cols: string;
  mineCount: string;
}

function validateCustom(
  rows: string,
  cols: string,
  mineCount: string,
): string | null {
  const r = parseInt(rows, 10);
  const c = parseInt(cols, 10);
  const m = parseInt(mineCount, 10);
  if (isNaN(r) || r < 1 || r > 30) return 'Rows must be between 1 and 30';
  if (isNaN(c) || c < 1 || c > 50) return 'Columns must be between 1 and 50';
  if (isNaN(m) || m < 1) return 'Mine count must be at least 1';
  if (m >= r * c) return 'Mine count must be less than total cells';
  return null;
}

export default function DifficultySelector({ current, onChange }: DifficultySelectorProps) {
  const [customValues, setCustomValues] = useState<CustomValues>({
    rows: String(current.preset === 'custom' ? current.rows : 9),
    cols: String(current.preset === 'custom' ? current.cols : 9),
    mineCount: String(current.preset === 'custom' ? current.mineCount : 10),
  });

  const customError = validateCustom(customValues.rows, customValues.cols, customValues.mineCount);

  function handlePresetChange(preset: 'beginner' | 'intermediate' | 'expert'): void {
    onChange(PRESETS[preset]);
  }

  function handleCustomSelect(): void {
    if (!customError) {
      onChange({
        preset: 'custom',
        rows: parseInt(customValues.rows, 10),
        cols: parseInt(customValues.cols, 10),
        mineCount: parseInt(customValues.mineCount, 10),
      });
    }
  }

  function handleCustomInputChange(field: keyof CustomValues, value: string): void {
    const updated = { ...customValues, [field]: value };
    setCustomValues(updated);

    const error = validateCustom(updated.rows, updated.cols, updated.mineCount);
    if (!error) {
      onChange({
        preset: 'custom',
        rows: parseInt(updated.rows, 10),
        cols: parseInt(updated.cols, 10),
        mineCount: parseInt(updated.mineCount, 10),
      });
    }
  }

  return (
    <div className={styles.selector}>
      <div className={styles.title}>Difficulty</div>
      <div className={styles.optionGroup}>
        {(['beginner', 'intermediate', 'expert'] as const).map((preset) => (
          <label key={preset} className={styles.option}>
            <input
              type="radio"
              name="difficulty"
              value={preset}
              checked={current.preset === preset}
              onChange={() => handlePresetChange(preset)}
            />
            {preset.charAt(0).toUpperCase() + preset.slice(1)}
          </label>
        ))}
        <label className={styles.option}>
          <input
            type="radio"
            name="difficulty"
            value="custom"
            checked={current.preset === 'custom'}
            onChange={handleCustomSelect}
          />
          Custom
        </label>
      </div>

      {current.preset === 'custom' && (
        <div className={styles.customInputs}>
          <div className={styles.inputGroup}>
            <label htmlFor="custom-rows">Rows (1-30)</label>
            <input
              id="custom-rows"
              type="number"
              min={1}
              max={30}
              value={customValues.rows}
              onChange={(e) => handleCustomInputChange('rows', e.target.value)}
            />
          </div>
          <div className={styles.inputGroup}>
            <label htmlFor="custom-cols">Cols (1-50)</label>
            <input
              id="custom-cols"
              type="number"
              min={1}
              max={50}
              value={customValues.cols}
              onChange={(e) => handleCustomInputChange('cols', e.target.value)}
            />
          </div>
          <div className={styles.inputGroup}>
            <label htmlFor="custom-mines">Mines</label>
            <input
              id="custom-mines"
              type="number"
              min={1}
              value={customValues.mineCount}
              onChange={(e) => handleCustomInputChange('mineCount', e.target.value)}
            />
          </div>
          {customError && (
            <div className={styles.error} role="alert">
              {customError}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
