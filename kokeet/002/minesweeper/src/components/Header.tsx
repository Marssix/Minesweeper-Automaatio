import type { GameStatus } from '../types/game';
import styles from './Header.module.css';

interface HeaderProps {
  mineCount: number;
  elapsedSeconds: number;
  status: GameStatus;
  onReset: () => void;
}

function padDisplay(value: number): string {
  const clamped = Math.max(-99, Math.min(999, value));
  if (clamped < 0) {
    return '-' + String(Math.abs(clamped)).padStart(2, '0');
  }
  return String(clamped).padStart(3, '0');
}

function getResetEmoji(status: GameStatus): string {
  if (status === 'won') return '\uD83D\uDE0E'; // 😎
  if (status === 'lost') return '\uD83D\uDE35'; // 😵
  return '\uD83D\uDE42'; // 🙂
}

export default function Header({ mineCount, elapsedSeconds, status, onReset }: HeaderProps) {
  return (
    <div className={styles.header}>
      <div className={styles.lcd} aria-label={`Mine counter: ${mineCount}`}>
        {padDisplay(mineCount)}
      </div>
      <button
        className={styles.resetButton}
        onClick={onReset}
        aria-label="New game"
        title="New game"
      >
        {getResetEmoji(status)}
      </button>
      <div className={styles.lcd} aria-label={`Timer: ${elapsedSeconds} seconds`}>
        {padDisplay(Math.min(elapsedSeconds, 999))}
      </div>
    </div>
  );
}
