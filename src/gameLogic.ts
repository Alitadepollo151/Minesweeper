import { Board, Cell } from './types';

export const ROWS = 9;
export const COLS = 9;
export const MINES = 15;

const neighbors = (r: number, c: number): [number, number][] =>
  [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]
    .map(([dr, dc]) => [r + dr, c + dc] as [number, number])
    .filter(([nr, nc]) => nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS);

export function createBoard(): Board {
  const cells: Cell[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ isMine: false, adjacentMines: 0, state: 'hidden' }))
  );

  // Place mines randomly
  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    if (!cells[r][c].isMine) {
      cells[r][c].isMine = true;
      placed++;
    }
  }

  // Calculate adjacent mine counts
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!cells[r][c].isMine) {
        cells[r][c].adjacentMines = neighbors(r, c).filter(([nr, nc]) => cells[nr][nc].isMine).length;
      }
    }
  }

  return cells;
}

export function revealCell(board: Board, r: number, c: number): Board {
  const next = board.map(row => row.map(cell => ({ ...cell })));

  function flood(r: number, c: number) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
    const cell = next[r][c];
    if (cell.state !== 'hidden') return;
    cell.state = 'revealed';
    if (cell.adjacentMines === 0 && !cell.isMine) {
      neighbors(r, c).forEach(([nr, nc]) => flood(nr, nc));
    }
  }

  flood(r, c);
  return next;
}

export function revealAllMines(board: Board): Board {
  return board.map(row =>
    row.map(cell => cell.isMine ? { ...cell, state: 'revealed' } : { ...cell })
  );
}

export function cycleRightClick(board: Board, r: number, c: number): Board {
  const next = board.map(row => row.map(cell => ({ ...cell })));
  const cell = next[r][c];
  if (cell.state === 'hidden') cell.state = 'flagged';
  else if (cell.state === 'flagged') cell.state = 'question';
  else if (cell.state === 'question') cell.state = 'hidden';
  return next;
}

export function checkWin(board: Board): boolean {
  return board.every(row =>
    row.every(cell => cell.isMine ? cell.state !== 'revealed' : cell.state === 'revealed')
  );
}

export function countFlags(board: Board): number {
  return board.flat().filter(c => c.state === 'flagged').length;
}
