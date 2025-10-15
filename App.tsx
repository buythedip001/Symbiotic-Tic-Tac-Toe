
import React, { useState, useEffect, useCallback } from 'react';
import { BoardState, GameStatus, Player } from './types';
import { PLAYER_X, PLAYER_O, WINNING_COMBINATIONS } from './constants';
import { getAIMove } from './services/geminiService';
import Board from './components/Board';
import Logo from './components/Logo';

const App: React.FC = () => {
    const initialBoard: BoardState = Array(9).fill(null);
    const [board, setBoard] = useState<BoardState>(initialBoard);
    const [currentPlayer, setCurrentPlayer] = useState<Player>(PLAYER_X);
    const [gameStatus, setGameStatus] = useState<GameStatus>('playing');
    const [isAITurn, setIsAITurn] = useState<boolean>(false);
    const [winningLine, setWinningLine] = useState<number[] | null>(null);

    const calculateWinner = useCallback((currentBoard: BoardState): { winner: GameStatus; line: number[] | null } => {
        for (const line of WINNING_COMBINATIONS) {
            const [a, b, c] = line;
            if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
                return { winner: currentBoard[a] as GameStatus, line };
            }
        }
        if (currentBoard.every(cell => cell !== null)) {
            return { winner: 'draw', line: null };
        }
        return { winner: 'playing', line: null };
    }, []);

    const handlePlayerMove = (index: number) => {
        if (board[index] || gameStatus !== 'playing' || isAITurn) {
            return;
        }

        const newBoard = [...board];
        newBoard[index] = currentPlayer;
        setBoard(newBoard);

        const { winner, line } = calculateWinner(newBoard);
        if (winner !== 'playing') {
            setGameStatus(winner);
            setWinningLine(line);
        } else {
            setCurrentPlayer(PLAYER_O);
            setIsAITurn(true);
        }
    };

    const handleReset = () => {
        setBoard(initialBoard);
        setCurrentPlayer(PLAYER_X);
        setGameStatus('playing');
        setIsAITurn(false);
        setWinningLine(null);
    };

    useEffect(() => {
        const performAIMove = async () => {
            if (isAITurn && gameStatus === 'playing') {
                try {
                    const aiMoveIndex = await getAIMove(board, PLAYER_O);
                    if (aiMoveIndex !== -1 && board[aiMoveIndex] === null) {
                        const newBoard = [...board];
                        newBoard[aiMoveIndex] = PLAYER_O;
                        
                        // Add a slight delay for better UX
                        setTimeout(() => {
                            setBoard(newBoard);
                            const { winner, line } = calculateWinner(newBoard);
                            if (winner !== 'playing') {
                                setGameStatus(winner);
                                setWinningLine(line);
                            } else {
                                setCurrentPlayer(PLAYER_X);
                            }
                            setIsAITurn(false);
                        }, 500);

                    } else if (aiMoveIndex !== -1) {
                         console.error("symbiotic tried to move on a taken cell:", aiMoveIndex);
                         setIsAITurn(false); 
                         setCurrentPlayer(PLAYER_X);
                    }
                } catch (error) {
                    console.error("Failed to get Symbiotic move:", error);
                    // Handle error, maybe let the user play again
                    setIsAITurn(false);
                    setCurrentPlayer(PLAYER_X);
                }
            }
        };
        performAIMove();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAITurn, board, gameStatus, calculateWinner]);

    const getStatusMessage = (): string => {
        if (gameStatus === 'playing') {
            if (isAITurn) return 'Symbiotic is thinking...';
            return `Your turn (X)`;
        }
        if (gameStatus === 'draw') return "It's a draw!";
        if (gameStatus === 'X') return 'Congratulations, you win!';
        if (gameStatus === 'O') return 'Symbiotic wins!';
        return '';
    };

    return (
        <main className="bg-brand-lime min-h-screen flex flex-col items-center justify-center p-4 font-sans text-brand-dark">
            <div className="flex flex-col items-center space-y-4 w-full max-w-md">
                <div className="flex items-center space-x-4">
                    <Logo />
                    <h1 className="text-3xl sm:text-3xl font-black tracking-tighter w-full">
                     Symbiotic Tic-Tac-Toe
                    </h1>
                </div>

                <div className="w-full bg-white/30 backdrop-blur-md p-4 sm:p-6 rounded-2xl shadow-xl text-center">
                    <h2 className="text-xl sm:text-2xl font-bold mb-4 h-8">
                        {getStatusMessage()}
                    </h2>
                    <Board
                        board={board}
                        onCellClick={handlePlayerMove}
                        winningLine={winningLine}
                        isDisabled={gameStatus !== 'playing' || isAITurn}
                    />
                </div>

                <button
                    onClick={handleReset}
                    className="px-8 py-3 bg-brand-dark text-white font-bold rounded-full shadow-lg hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-brand-dark/50"
                >
                    {gameStatus !== 'playing' ? 'Play Again' : 'Reset Game'}
                </button>
            </div>
            <footer className="absolute bottom-1 text-center text-brand-dark/60 text-sm">
                <p className='text-black'>Built by Buythedip with 💚.</p>
            </footer>
        </main>
    );
};

export default App;
