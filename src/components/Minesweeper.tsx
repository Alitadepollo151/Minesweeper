import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Board, GameStatus } from '../types';
import {
  createBoard, revealCell, revealAllMines,
  cycleRightClick, checkWin, countFlags, MINES
} from '../gameLogic';
import { CellComponent } from './CellComponent';

export const Minesweeper: React.FC = () => {
  const [board, setBoard] = useState<Board>(createBoard);
  const [status, setStatus] = useState<GameStatus>('idle');
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    if (status === 'playing') {
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    } else {
      stopTimer();
    }
    return stopTimer;
  }, [status, stopTimer]);

  const restart = () => {
    stopTimer();
    setBoard(createBoard());
    setStatus('idle');
    setSeconds(0);
  };

  const handleLeftClick = (r: number, c: number) => {
    const cell = board[r][c];
    if (cell.state === 'flagged' || cell.state === 'question') return;
    if (status === 'idle') setStatus('playing');
    if (status === 'lost' || status === 'won') return;

    if (cell.isMine) {
      setBoard(revealAllMines(board));
      setStatus('lost');
      return;
    }

    const next = revealCell(board, r, c);
    setBoard(next);
    if (checkWin(next)) setStatus('won');
  };

  const handleRightClick = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (status === 'lost' || status === 'won') return;
    if (board[r][c].state === 'revealed') return;
    if (status === 'idle') setStatus('playing');
    setBoard(cycleRightClick(board, r, c));
  };

  const remainingMines = MINES - countFlags(board);
  const gameOver = status === 'lost' || status === 'won';

  const statusEmoji =
    status === 'won' ? '😎' :
    status === 'lost' ? '😵' :
    status === 'playing' ? '🙂' : '😊';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-300">
      <div className="bg-gray-300 border-4 border-t-white border-l-white border-b-gray-600 border-r-gray-600 p-4 inline-block">
        {/* Header */}
        <div className="flex items-center justify-between mb-3 bg-gray-400 border-2 border-t-gray-600 border-l-gray-600 border-b-white border-r-white p-2">
          {/* Mine counter */}
          <div className="bg-black text-red-500 font-mono text-xl font-bold px-2 py-1 min-w-[3rem] text-center">
            {String(remainingMines).padStart(3, '0')}
          </div>

          {/* Restart button */}
          <button
            onClick={restart}
            className="text-xl w-10 h-10 bg-gray-300 border-2 border-t-white border-l-white border-b-gray-600 border-r-gray-600 active:border-t-gray-600 active:border-l-gray-600 active:border-b-white active:border-r-white flex items-center justify-center"
          >
            {statusEmoji}
          </button>

          {/* Timer */}
          <div className="bg-black text-red-500 font-mono text-xl font-bold px-2 py-1 min-w-[3rem] text-center">
            {String(Math.min(seconds, 999)).padStart(3, '0')}
          </div>
        </div>

        {/* Board */}
        <div
          className="border-2 border-t-gray-600 border-l-gray-600 border-b-white border-r-white inline-block"
          onContextMenu={e => e.preventDefault()}
        >
          {board.map((row, r) => (
            <div key={r} className="flex">
              {row.map((cell, c) => (
                <CellComponent
                  key={c}
                  cell={cell}
                  gameOver={gameOver}
                  onLeftClick={() => handleLeftClick(r, c)}
                  onRightClick={(e) => handleRightClick(e, r, c)}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Win/Loss message */}
        {status === 'won' && (
          <div className="mt-3 text-center text-green-700 font-bold text-lg">
            🎉 You won! Congratulations!
          </div>
        )}
        {status === 'lost' && (
          <div className="mt-3 text-center text-red-700 font-bold text-lg">
            💥 Game over! Better luck next time.
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-4 text-gray-600 text-sm text-center space-y-1">
        <p>Left click to reveal · Right click to flag 🚩 / question ❓ / unmark</p>
        <p>9×9 board · 15 mines</p>
      </div>
    </div>
  );
};
