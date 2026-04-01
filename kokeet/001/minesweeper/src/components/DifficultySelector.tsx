import type { Difficulty } from '../types';
import type { BestTimes } from '../storage/bestTimes';
import { DIFFICULTY_CONFIG } from '../config';
import styles from './DifficultySelector.module.css';

interface Props {
  current: Difficulty;
  bestTimes: BestTimes;
  onSelect: (d: Difficulty) => void;
  onResetBestTimes: () => void;
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'expert'];

export default function DifficultySelector({ current, bestTimes, onSelect, onResetBestTimes }: Props) {
  const handleSelect = (d: Difficulty) => {
    if (d === current) return;
    onSelect(d);
  };

  const handleReset = () => {
    if (window.confirm('Clear all best times?')) {
      onResetBestTimes();
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.buttons}>
        {DIFFICULTIES.map(d => {
          const { label, mines, rows, cols } = DIFFICULTY_CONFIG[d];
          const best = bestTimes[d];
          return (
            <button
              key={d}
              className={`${styles.btn} ${d === current ? styles.active : ''}`}
              onClick={() => handleSelect(d)}
              aria-pressed={d === current}
            >
              <span className={styles.label}>{label}</span>
              <span className={styles.info}>{rows}×{cols} · {mines} mines</span>
              {best !== null && (
                <span className={styles.best}>Best: {best}s</span>
              )}
            </button>
          );
        })}
      </div>
      <button className={styles.reset} onClick={handleReset}>
        Reset records
      </button>
    </div>
  );
}
