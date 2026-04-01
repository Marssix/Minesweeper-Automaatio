import styles from './Header.module.css';

interface Props {
  minesRemaining: number;
  elapsed: number;
  onRestart: () => void;
}

function pad(n: number, digits = 3): string {
  const s = Math.abs(Math.min(n, 999)).toString().padStart(digits, '0');
  return n < 0 ? `-${s}` : s;
}

export default function Header({ minesRemaining, elapsed, onRestart }: Props) {
  return (
    <div className={styles.header}>
      <span className={styles.display} aria-label="Mines remaining">
        {pad(minesRemaining)}
      </span>
      <button className={styles.restart} onClick={onRestart} aria-label="New game">
        🙂
      </button>
      <span className={styles.display} aria-label="Elapsed seconds">
        {pad(Math.min(elapsed, 999))}
      </span>
    </div>
  );
}
