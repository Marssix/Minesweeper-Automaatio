import type { Cell as CellType } from '../types';
import styles from './Cell.module.css';

interface Props {
  cell: CellType;
  disabled: boolean;
  onReveal: (row: number, col: number) => void;
  onFlag: (row: number, col: number) => void;
}

const DIGIT_COLORS: Record<number, string> = {
  1: '#0000ff',
  2: '#007b00',
  3: '#ff0000',
  4: '#00007b',
  5: '#7b0000',
  6: '#007b7b',
  7: '#000000',
  8: '#7b7b7b',
};

export default function Cell({ cell, disabled, onReveal, onFlag }: Props) {
  const handleClick = () => {
    if (!disabled) onReveal(cell.row, cell.col);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!disabled) onFlag(cell.row, cell.col);
  };

  const getContent = (): React.ReactNode => {
    switch (cell.state) {
      case 'flagged':   return '🚩';
      case 'question':  return '❓';
      case 'revealed':
        if (cell.isMine) return cell.triggeredMine ? '💥' : '💣';
        if (cell.adjacentMines > 0) return cell.adjacentMines;
        return '';
      default:
        return '';
    }
  };

  const classList = [
    styles.cell,
    cell.state === 'revealed' ? styles.revealed : styles.hidden,
    cell.state === 'revealed' && cell.isMine ? styles.mine : '',
    cell.triggeredMine ? styles.triggered : '',
  ].filter(Boolean).join(' ');

  const digitColor =
    cell.state === 'revealed' && !cell.isMine && cell.adjacentMines > 0
      ? DIGIT_COLORS[cell.adjacentMines]
      : undefined;

  return (
    <button
      className={classList}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      style={digitColor ? { color: digitColor } : undefined}
      aria-label={getAriaLabel(cell)}
      disabled={disabled && cell.state !== 'revealed'}
    >
      {getContent()}
    </button>
  );
}

function getAriaLabel(cell: CellType): string {
  if (cell.state === 'flagged') return `Row ${cell.row + 1} col ${cell.col + 1} flagged`;
  if (cell.state === 'question') return `Row ${cell.row + 1} col ${cell.col + 1} uncertain`;
  if (cell.state === 'revealed') {
    if (cell.isMine) return 'Mine';
    if (cell.adjacentMines > 0) return `${cell.adjacentMines} adjacent mines`;
    return 'Empty';
  }
  return `Row ${cell.row + 1} col ${cell.col + 1}`;
}
