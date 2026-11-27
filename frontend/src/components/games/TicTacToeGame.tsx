import { useState, useEffect } from 'react';

interface TicTacToeGameProps {
  onComplete: (xpEarned?: number, score?: number) => void;
  onSkip: () => void;
  gameXP?: number | null;
}

type Player = 'X' | 'O' | null;

export default function TicTacToeGame({ onComplete, onSkip, gameXP }: TicTacToeGameProps) {
  const XP_ON_WIN = gameXP ?? 5;

  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [winner, setWinner] = useState<Player | 'draw' | null>(null);
  const [hasCompleted, setHasCompleted] = useState(false);

  useEffect(() => {
    if (!isPlayerTurn && !winner) {
      const timer = setTimeout(() => {
        makeAIMove();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, winner]);

  useEffect(() => {
    if (winner === 'X' && !hasCompleted) {
      setHasCompleted(true);
      onComplete(XP_ON_WIN, 1); // Score: 1 pour victoire
    } else if ((winner === 'O' || winner === 'draw') && !hasCompleted) {
      setHasCompleted(true);
      onComplete(0, 0); // Score: 0 pour défaite ou match nul
    }
  }, [winner, hasCompleted, onComplete, XP_ON_WIN]);

  const checkWinner = (squares: Player[]): Player | 'draw' | null => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    for (const [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }

    if (squares.every(square => square !== null)) {
      return 'draw';
    }

    return null;
  };

  const handleCellClick = (index: number) => {
    if (board[index] || winner || !isPlayerTurn) return;

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);

    const gameWinner = checkWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
    } else {
      setIsPlayerTurn(false);
    }
  };

  const makeAIMove = () => {
    const newBoard = [...board];
    const emptyIndices = newBoard.map((cell, i) => (cell === null ? i : null)).filter(i => i !== null) as number[];

    if (emptyIndices.length === 0) return;

    const aiWinMove = findWinningMove(newBoard, 'O');
    const blockMove = findWinningMove(newBoard, 'X');
    const centerMove = newBoard[4] === null ? 4 : null;

    const move =
      aiWinMove !== null
        ? aiWinMove
        : blockMove !== null
        ? blockMove
        : centerMove !== null
        ? centerMove
        : emptyIndices[Math.floor(Math.random() * emptyIndices.length)];

    newBoard[move] = 'O';
    setBoard(newBoard);

    const gameWinner = checkWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
    } else {
      setIsPlayerTurn(true);
    }
  };

  const findWinningMove = (squares: Player[], player: Player): number | null => {
    for (let i = 0; i < 9; i++) {
      if (squares[i] === null) {
        const testBoard = [...squares];
        testBoard[i] = player;
        if (checkWinner(testBoard) === player) {
          return i;
        }
      }
    }
    return null;
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setWinner(null);
    setHasCompleted(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-3 sm:p-6">
      <h2 className="text-lg sm:text-2xl font-bold mb-3 sm:mb-4 text-center">Tic-Tac-Toe - Beat the computer!</h2>
      <div className="mb-3 sm:mb-4 text-sm sm:text-lg text-center">
        {winner ? (
          winner === 'X' ? (
            <span className="text-green-600 font-bold">Victory! +{XP_ON_WIN} XP</span>
          ) : winner === 'O' ? (
            <span className="text-red-600 font-bold">Computer won...</span>
          ) : (
            <span className="text-gray-600 font-bold">Draw!</span>
          )
        ) : (
          <span>{isPlayerTurn ? 'Your turn (X)' : 'Computer\'s turn (O)'}</span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 bg-gray-800 p-2 sm:p-4 rounded-lg">
        {board.map((cell, index) => (
          <button
            key={index}
            onClick={() => handleCellClick(index)}
            className={`
              w-16 h-16 sm:w-20 sm:h-20 text-2xl sm:text-4xl font-bold rounded transition-all
              ${cell === 'X' ? 'bg-blue-500 text-white' : cell === 'O' ? 'bg-red-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}
              ${!cell && isPlayerTurn && !winner ? 'cursor-pointer' : 'cursor-not-allowed'}
            `}
            disabled={!!cell || !!winner || !isPlayerTurn}
          >
            {cell}
          </button>
        ))}
      </div>

      <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto px-4 sm:px-0">
        {winner && (
          <button
            onClick={resetGame}
            className="px-4 sm:px-6 py-2 bg-blue-600 text-white text-sm sm:text-base rounded-lg hover:bg-blue-700 transition-colors"
          >
            Replay
          </button>
        )}
        <button
          onClick={onSkip}
          className="px-4 sm:px-6 py-2 bg-gray-400 text-white text-sm sm:text-base rounded-lg hover:bg-gray-500 transition-colors"
        >
          Skip (0 XP)
        </button>
      </div>
    </div>
  );
}
