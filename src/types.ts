export type CellState = 'hidden' | 'revealed' | 'flagged' | 'question';

export interface Cell {
  isMine: boolean;
  adjacentMines: number;
  state: CellState;
}

export type Board = Cell[][];

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';
