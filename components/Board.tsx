import React from 'react';
import { BoardState } from '../types';
import Cell from './Cell';

interface BoardProps {
  board: BoardState;
  onCellClick: (index: number) => void;
  winningLine: number[] | null;
  isDisabled: boolean;
}

const Board: React.FC<BoardProps> = ({ board, onCellClick, winningLine, isDisabled }) => {
  return (
    <div className="grid grid-cols-3 gap-3 p-3 bg-black/20 rounded-xl shadow-2xl">
      {board.map((cellValue, index) => {
        const isWinning = winningLine ? winningLine.includes(index) : false;
        return (
          <Cell
            key={index}
            value={cellValue}
            onClick={() => onCellClick(index)}
            isWinning={isWinning}
            isDisabled={isDisabled || cellValue !== null}
          />
        );
      })}
    </div>
  );
};

export default Board;
