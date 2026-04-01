import type { GamePhase, Difficulty } from '../types';
import type { BestTimes } from '../storage/bestTimes';
import styles from './GameOverlay.module.css';

interface Props {
  phase: GamePhase;
  elapsed: number;
  difficulty: Difficulty;
  bestTimes: BestTimes;
  onRestart: () => void;
}

export default function GameOverlay({ phase, elapsed, difficulty, bestTimes, onRestart }: Props) {
  if (phase !== 'won' && phase !== 'lost') return null;

  const isWin = phase === 'won';
  const best = bestTimes[difficulty];
  const isNewBest = isWin && best !== null && elapsed <= best;

  return (
    <div className={`${styles.overlay} ${isWin ? styles.win : styles.lose}`}>
      <div className={styles.content}>
        <div className={styles.emoji}>{isWin ? '🎉' : '💣'}</div>
        <div className={styles.message}>{isWin ? 'You won!' : 'Game over'}</div>
        {isWin && (
          <div className={styles.time}>
            {elapsed}s
            {isNewBest && <span className={styles.newBest}> · New best!</span>}
          </div>
        )}
        <button className={styles.btn} onClick={onRestart}>
          Play Again
        </button>
      </div>
    </div>
  );
}
