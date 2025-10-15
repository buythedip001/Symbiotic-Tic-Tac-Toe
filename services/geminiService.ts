
import { GoogleGenAI, Type } from "@google/genai";
import { BoardState, Player } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIMove = async (board: BoardState, aiPlayer: Player): Promise<number> => {
    const humanPlayer = aiPlayer === 'X' ? 'O' : 'X';
    const boardString = board.map(cell => cell === null ? '-' : cell).join('');

    const prompt = `
You are a Tic-Tac-Toe AI expert. Your goal is to win the game if possible, or block the human player from winning. If neither is possible, make a strategic move.
The board is represented as a 9-character string, indexed 0-8.
'${humanPlayer}' is the human player.
'${aiPlayer}' is you.
'-' represents an empty cell.

Current board state: "${boardString}"

It is your turn to play as '${aiPlayer}'. The available moves are the indices of the '-' characters.
Determine the single best move (index 0-8) and return it.
Your move must be on an empty cell.
Think step-by-step:
1. Is there a move for you ('${aiPlayer}') to win immediately? If so, take it.
2. Is there a move for the human ('${humanPlayer}') to win on their next turn? If so, block it.
3. Can you create a fork (two ways to win)?
4. Can you block a human's fork?
5. Take the center square (index 4) if it's available.
6. Take a corner square (0, 2, 6, 8) if available.
7. Take a side square (1, 3, 5, 7) if available.

Return your chosen move as a JSON object.
`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        move: {
                            type: Type.INTEGER,
                            description: "The board index (0-8) for your next move."
                        }
                    },
                    required: ["move"]
                },
                temperature: 0.2
            }
        });

        const jsonString = response.text;
        const result = JSON.parse(jsonString);
        
        if (typeof result.move === 'number' && result.move >= 0 && result.move <= 8) {
            if (board[result.move] === null) {
                return result.move;
            } else {
                console.error("symbiotic suggested an invalid move (cell already taken):", result.move);
                // Fallback for invalid move
                const availableMoves = board.map((cell, index) => cell === null ? index : null).filter(val => val !== null);
                return availableMoves[0] as number;
            }
        } else {
            throw new Error("Invalid move format from symbiotic API");
        }
    } catch (error) {
        console.error("Error fetching AI move from Gemini:", error);
        // Fallback strategy: return the first available move
        const availableMoves = board.map((cell, index) => cell === null ? index : null).filter(val => val !== null);
        if (availableMoves.length > 0) {
            return availableMoves[0] as number;
        }
        // Should not happen in a real game scenario unless the board is full
        return -1;
    }
};
