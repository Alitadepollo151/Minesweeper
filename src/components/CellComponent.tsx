import React from 'react';
import { Cell } from '../types';

interface Props {
  cell: Cell;
  onLeftClick: () => void;
  onRightClick: (e: React.MouseEvent) => void;
  gameOver: boolean;
}

const NUMBER_COLORS: Record<number, string> = {
  1: 'text-blue-600',
  2: 'text-green-600',
  3: 'text-red-600',
  4: 'text-purple-800',
  5: 'text-red-800',
  6: 'text-teal-600',
  7: 'text-black',
  8: 'text-gray-600',
};

export const CellComponent: React.FC<Props> = ({ cell, onLeftClick, onRightClick, gameOver }) => {
  const base = 'w-9 h-9 flex items-center justify-center text-sm font-bold border select-none cursor-pointer';

  if (cell.state === 'revealed') {
    if (cell.isMine) {
      return (
        <div className={`${base} bg-red-400 border-gray-400`}>💣</div>
      );
    }
    return (
      <div className={`${base} bg-gray-200 border-gray-400 ${cell.adjacentMines ? NUMBER_COLORS[cell.adjacentMines] : ''}`}>
        {cell.adjacentMines > 0 ? cell.adjacentMines : ''}
      </div>
    );
  }

  const hiddenBase = `${base} bg-gray-400 border-t-gray-200 border-l-gray-200 border-b-gray-600 border-r-gray-600 hover:bg-gray-350 active:bg-gray-300`;

  if (cell.state === 'flagged') {
    return (
      <div className={hiddenBase} onClick={gameOver ? undefined : onLeftClick} onContextMenu={gameOver ? undefined : onRightClick}>
        🚩
      </div>
    );
  }

  if (cell.state === 'question') {
    return (
      <div className={hiddenBase} onClick={gameOver ? undefined : onLeftClick} onContextMenu={gameOver ? undefined : onRightClick}>
        ❓
      </div>
    );
  }

  return (
    <div className={hiddenBase} onClick={gameOver ? undefined : onLeftClick} onContextMenu={gameOver ? undefined : onRightClick} />
  );
};
