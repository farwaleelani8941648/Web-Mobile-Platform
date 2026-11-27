import { useState, useEffect } from 'react';

interface MemoryGameProps {
  onComplete: (xpEarned?: number, score?: number) => void;
  onSkip: () => void;
  gameXP?: number | null;
}

interface Card {
  id: number;
  symbol: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export default function MemoryGame({ onComplete, onSkip, gameXP }: MemoryGameProps) {
  const BASE_XP = gameXP ?? 10;
  const BONUS_XP_PER_MOVE_SAVED = 1;

  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  const symbols = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];
  const totalPairs = 8;

  useEffect(() => {
    initializeGame();
  }, []);

  useEffect(() => {
    if (matchedPairs === totalPairs && !hasCompleted) {
      setGameWon(true);
      setHasCompleted(true);
      const bonusMoves = Math.max(0, 30 - moves);
      const totalXp = BASE_XP + (bonusMoves * BONUS_XP_PER_MOVE_SAVED);
      onComplete(totalXp, moves);
    }
  }, [matchedPairs, hasCompleted, moves, BASE_XP, BONUS_XP_PER_MOVE_SAVED, onComplete, totalPairs]);

  useEffect(() => {
    if (flippedIndices.length === 2) {
      const [first, second] = flippedIndices;
      setMoves(moves + 1);

      if (cards[first].symbol === cards[second].symbol) {
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map((card, idx) =>
              idx === first || idx === second ? { ...card, isMatched: true } : card
            )
          );
          setMatchedPairs(matchedPairs + 1);
          setFlippedIndices([]);
        }, 500);
      } else {
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map((card, idx) =>
              idx === first || idx === second ? { ...card, isFlipped: false } : card
            )
          );
          setFlippedIndices([]);
        }, 1000);
      }
    }
  }, [flippedIndices]);

  const initializeGame = () => {
    const gameCards: Card[] = [];
    symbols.forEach((symbol, index) => {
      gameCards.push(
        { id: index * 2, symbol, isFlipped: false, isMatched: false },
        { id: index * 2 + 1, symbol, isFlipped: false, isMatched: false }
      );
    });

    for (let i = gameCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [gameCards[i], gameCards[j]] = [gameCards[j], gameCards[i]];
    }

    setCards(gameCards);
    setFlippedIndices([]);
    setMoves(0);
    setMatchedPairs(0);
    setHasCompleted(false);
    setGameWon(false);
  };

  const handleCardClick = (index: number) => {
    if (
      flippedIndices.length === 2 ||
      cards[index].isFlipped ||
      cards[index].isMatched ||
      flippedIndices.includes(index)
    ) {
      return;
    }

    setCards(prevCards =>
      prevCards.map((card, idx) => (idx === index ? { ...card, isFlipped: true } : card))
    );
    setFlippedIndices([...flippedIndices, index]);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[450px] sm:min-h-[500px] p-3 sm:p-6">
      <h2 className="text-lg sm:text-2xl font-bold mb-3 sm:mb-4 text-center">Memory - Find the pairs!</h2>
      <div className="mb-3 sm:mb-4 flex gap-3 sm:gap-6 text-sm sm:text-lg">
        <span>Moves: {moves}</span>
        <span>Pairs: {matchedPairs}/{totalPairs}</span>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-[280px] sm:max-w-md">
        {cards.map((card, index) => (
          <div
            key={card.id}
            onClick={() => handleCardClick(index)}
            className={`
              w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center text-2xl sm:text-4xl
              rounded-lg cursor-pointer transition-all duration-300 transform
              ${
                card.isFlipped || card.isMatched
                  ? 'bg-white border-2 border-blue-500'
                  : 'bg-blue-600 hover:bg-blue-700 hover:scale-105'
              }
              ${card.isMatched ? 'opacity-60 scale-95' : ''}
            `}
          >
            {card.isFlipped || card.isMatched ? card.symbol : '?'}
          </div>
        ))}
      </div>

      {gameWon && (
        <div className="mt-3 sm:mt-4 text-center">
          <p className="text-lg sm:text-xl font-bold text-green-600 mb-2">Well done! You won!</p>
          <p className="text-sm sm:text-lg">Moves: {moves}</p>
          <p className="text-green-600 font-bold text-sm sm:text-base">
            XP Earned: {BASE_XP + Math.max(0, 30 - moves) * BONUS_XP_PER_MOVE_SAVED}
          </p>
        </div>
      )}

      <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto px-4 sm:px-0">
        {gameWon && (
          <button
            onClick={initializeGame}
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
