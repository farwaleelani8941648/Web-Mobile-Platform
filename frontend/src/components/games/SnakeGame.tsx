import { useState, useEffect, useCallback } from 'react';

interface SnakeGameProps {
  onComplete: (xpEarned: number, score?: number) => void;
  onSkip: () => void;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

interface Position {
  x: number;
  y: number;
}

export default function SnakeGame({ onComplete, onSkip }: SnakeGameProps) {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const GRID_SIZE = 15;
  const CELL_SIZE = windowWidth < 640 ? 18 : windowWidth < 768 ? 22 : 25;
  const INITIAL_SPEED = 150;
  const XP_PER_APPLE = 1;

  const [snake, setSnake] = useState<Position[]>([{ x: 7, y: 7 }]);
  const [apple, setApple] = useState<Position>({ x: 10, y: 10 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);

  const generateApple = useCallback((snakeBody: Position[]) => {
    let newApple: Position;
    do {
      newApple = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snakeBody.some(segment => segment.x === newApple.x && segment.y === newApple.y));
    return newApple;
  }, [GRID_SIZE]);

  const checkCollision = useCallback((head: Position, body: Position[]) => {
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true;
    }
    return body.some(segment => segment.x === head.x && segment.y === head.y);
  }, [GRID_SIZE]);

  const moveSnake = useCallback(() => {
    if (!gameStarted || gameOver) return;

    setSnake(prevSnake => {
      const head = { ...prevSnake[0] };

      switch (direction) {
        case 'UP':
          head.y -= 1;
          break;
        case 'DOWN':
          head.y += 1;
          break;
        case 'LEFT':
          head.x -= 1;
          break;
        case 'RIGHT':
          head.x += 1;
          break;
      }

      if (checkCollision(head, prevSnake)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [head, ...prevSnake];

      if (head.x === apple.x && head.y === apple.y) {
        setScore(s => s + 1);
        const earnedXp = XP_PER_APPLE;
        setXpEarned(xp => xp + earnedXp);
        setApple(generateApple(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, gameStarted, gameOver, apple, checkCollision, generateApple]);

  const handleDirectionChange = (newDirection: Direction) => {
    if (!gameStarted) {
      setGameStarted(true);
    }

    setDirection(prev => {
      if (newDirection === 'UP' && prev !== 'DOWN') return 'UP';
      if (newDirection === 'DOWN' && prev !== 'UP') return 'DOWN';
      if (newDirection === 'LEFT' && prev !== 'RIGHT') return 'LEFT';
      if (newDirection === 'RIGHT' && prev !== 'LEFT') return 'RIGHT';
      return prev;
    });
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!gameStarted) {
        setGameStarted(true);
      }

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          handleDirectionChange('UP');
          break;
        case 'ArrowDown':
          e.preventDefault();
          handleDirectionChange('DOWN');
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handleDirectionChange('LEFT');
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleDirectionChange('RIGHT');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameStarted]);

  useEffect(() => {
    const gameLoop = setInterval(moveSnake, INITIAL_SPEED);
    return () => clearInterval(gameLoop);
  }, [moveSnake]);

  useEffect(() => {
    if (gameOver && !hasCompleted) {
      setHasCompleted(true);
      onComplete(xpEarned, score);
    }
  }, [gameOver, xpEarned, score, hasCompleted, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] sm:min-h-[500px] p-3 sm:p-6">
      <h2 className="text-lg sm:text-2xl font-bold mb-3 sm:mb-4 text-center">Snake - Eat the apples!</h2>

      <div className="mb-3 sm:mb-4 flex gap-3 sm:gap-6 text-sm sm:text-lg">
        <span>Score: {score}</span>
        <span className="text-green-600 font-bold">XP: {xpEarned}</span>
      </div>

      {!gameStarted && !gameOver && (
        <div className="mb-3 sm:mb-4 text-center text-gray-600 text-sm sm:text-base">
          <p className="hidden sm:block">Use keyboard arrows to play</p>
          <p className="sm:hidden">Use the buttons to play</p>
          <p className="text-xs sm:text-sm hidden sm:block">Press an arrow to start!</p>
          <p className="text-xs sm:text-sm sm:hidden">Press a button to start!</p>
        </div>
      )}

      <div
        className="relative bg-green-100 border-4 border-green-600 rounded-lg"
        style={{
          width: GRID_SIZE * CELL_SIZE,
          height: GRID_SIZE * CELL_SIZE
        }}
      >
        {snake.map((segment, index) => (
          <div
            key={index}
            className={`absolute rounded ${index === 0 ? 'bg-green-700' : 'bg-green-500'}`}
            style={{
              left: segment.x * CELL_SIZE,
              top: segment.y * CELL_SIZE,
              width: CELL_SIZE - 2,
              height: CELL_SIZE - 2,
            }}
          />
        ))}

        <div
          className="absolute text-2xl flex items-center justify-center"
          style={{
            left: apple.x * CELL_SIZE,
            top: apple.y * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE,
          }}
        >
          🍎
        </div>
      </div>

      {gameOver && (
        <div className="mt-3 sm:mt-4 text-center">
          <p className="text-lg sm:text-xl font-bold text-red-600 mb-2">Game Over!</p>
          <p className="text-sm sm:text-lg">Final score: {score}</p>
          <p className="text-green-600 font-bold text-sm sm:text-base">Total XP: {xpEarned}</p>
        </div>
      )}

      {/* Contrôles tactiles pour mobile */}
      <div className="mt-4 sm:hidden">
        <div className="flex flex-col items-center gap-1">
          <button
            onClick={() => handleDirectionChange('UP')}
            className="w-14 h-14 bg-blue-500 text-white rounded-lg flex items-center justify-center active:bg-blue-600 shadow-md"
            disabled={gameOver}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <div className="flex gap-1">
            <button
              onClick={() => handleDirectionChange('LEFT')}
              className="w-14 h-14 bg-blue-500 text-white rounded-lg flex items-center justify-center active:bg-blue-600 shadow-md"
              disabled={gameOver}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => handleDirectionChange('DOWN')}
              className="w-14 h-14 bg-blue-500 text-white rounded-lg flex items-center justify-center active:bg-blue-600 shadow-md"
              disabled={gameOver}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <button
              onClick={() => handleDirectionChange('RIGHT')}
              className="w-14 h-14 bg-blue-500 text-white rounded-lg flex items-center justify-center active:bg-blue-600 shadow-md"
              disabled={gameOver}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto px-4 sm:px-0">
        {gameOver && (
          <button
            onClick={() => {
              setSnake([{ x: 7, y: 7 }]);
              setApple({ x: 10, y: 10 });
              setDirection('RIGHT');
              setGameOver(false);
              setGameStarted(false);
              setScore(0);
              setXpEarned(0);
              setHasCompleted(false);
            }}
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
