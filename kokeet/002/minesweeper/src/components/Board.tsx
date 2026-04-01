import type { Cell } from '../types/game';
import CellComponent from './Cell';
import styles from './Board.module.css';

interface BoardProps {
  cells: Cell[];
  rows: number;
  cols: number;
  onLeftClick: (row: number, col: number) => void;
  onRightClick: (row: number, col: number) => void;
}

export default function Board({ cells, rows: _rows, cols, onLeftClick, onRightClick }: BoardProps) {
  return (
    <div
      role="grid"
      className={styles.board}
      style={{ gridTemplateColumns: `repeat(${cols}, 30px)` }}
      aria-label="Minesweeper board"
    >
      {cells.map((cell) => (
        <CellComponent
          key={`${cell.row}-${cell.col}`}
          cell={cell}
          onLeftClick={() => onLeftClick(cell.row, cell.col)}
          onRightClick={() => onRightClick(cell.row, cell.col)}
        />
      ))}
    </div>
  );
}
