
import React from 'react';
import { Player } from '../types';

interface CellProps {
  value: Player;
  onClick: () => void;
  isWinning: boolean;
  isDisabled: boolean;
}

const Cell: React.FC<CellProps> = ({ value, onClick, isWinning, isDisabled }) => {
  const baseClasses = "w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center rounded-lg shadow-lg transition-transform duration-200 ease-in-out";
  const stateClasses = isDisabled ? "cursor-not-allowed" : "cursor-pointer hover:scale-105";
  const contentClasses = `font-black text-6xl sm:text-7xl ${value === 'X' ? 'text-brand-dark' : 'text-gray-800'}`;
  const backgroundClasses = isWinning ? 'bg-yellow-400' : 'bg-white/50 backdrop-blur-sm';

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={`${baseClasses} ${stateClasses} ${backgroundClasses}`}
      aria-label={`Cell with value ${value || 'empty'}`}
    >
      <span className={contentClasses}>{value}</span>
    </button>
  );
};

export default Cell;
