import type { Cell } from '../types/game';
import styles from './Cell.module.css';

interface CellProps {
  cell: Cell;
  onLeftClick: () => void;
  onRightClick: () => void;
}

function getCellClass(cell: Cell, stylesMap: Record<string, string>): string {
  if (cell.isDetonated) return stylesMap.detonated ?? '';
  if (cell.isWrongFlag) return stylesMap.wrongFlag ?? '';
  if (cell.state === 'revealed' && cell.isMine) return stylesMap.mine ?? '';
  if (cell.state === 'revealed') return stylesMap.revealed ?? '';
  if (cell.state === 'flagged') return stylesMap.flagged ?? '';
  return stylesMap.unrevealed ?? '';
}

function getNumberClass(cell: Cell, stylesMap: Record<string, string>): string {
  if (cell.state !== 'revealed' || cell.isMine || cell.adjacentMines === 0) return '';
  return stylesMap[`n${cell.adjacentMines}`] ?? '';
}

function getStateDescription(cell: Cell): string {
  if (cell.isDetonated) return 'mine detonated';
  if (cell.isWrongFlag) return 'wrong flag';
  if (cell.state === 'flagged') return 'flagged';
  if (cell.state === 'revealed' && cell.isMine) return 'mine';
  if (cell.state === 'revealed' && cell.adjacentMines > 0) return `${cell.adjacentMines} adjacent mines`;
  if (cell.state === 'revealed') return 'empty';
  return 'unrevealed';
}

function getCellContent(cell: Cell): string {
  if (cell.isWrongFlag) return '\u274C'; // X mark for wrong flag
  if (cell.state === 'flagged') return '\uD83D\uDEA9'; // 🚩
  if (cell.state === 'revealed' && cell.isMine) return '\uD83D\uDCA3'; // 💣
  if (cell.state === 'revealed' && cell.adjacentMines > 0) return String(cell.adjacentMines);
  return '';
}

export default function CellComponent({ cell, onLeftClick, onRightClick }: CellProps) {
  const baseClass = styles.cell ?? '';
  const stateClass = getCellClass(cell, styles as Record<string, string>);
  const numberClass = getNumberClass(cell, styles as Record<string, string>);
  const className = [baseClass, stateClass, numberClass].filter(Boolean).join(' ');

  const ariaLabel = `Row ${cell.row + 1} Column ${cell.col + 1}: ${getStateDescription(cell)}`;

  return (
    <div
      role="gridcell"
      className={className}
      aria-label={ariaLabel}
      tabIndex={0}
      onClick={onLeftClick}
      onContextMenu={(e) => {
        e.preventDefault();
        onRightClick();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onLeftClick();
        }
        if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          onRightClick();
        }
      }}
    >
      {getCellContent(cell)}
    </div>
  );
}
