import type { Cell as CellType, GamePhase } from '../types';
import Cell from './Cell';
import styles from './Board.module.css';

interface Props {
  board: CellType[][];
  phase: GamePhase;
  onReveal: (row: number, col: number) => void;
  onFlag: (row: number, col: number) => void;
}

export default function Board({ board, phase, onReveal, onFlag }: Props) {
  const disabled = phase === 'won' || phase === 'lost';
  const cols = board[0]?.length ?? 0;

  return (
    <div className={styles.wrapper}>
      <div
        className={styles.board}
        style={{ gridTemplateColumns: `repeat(${cols}, var(--cell-size))` }}
      >
        {board.flat().map(cell => (
          <Cell
            key={`${cell.row}-${cell.col}`}
            cell={cell}
            disabled={disabled}
            onReveal={onReveal}
            onFlag={onFlag}
          />
        ))}
      </div>
    </div>
  );
}
