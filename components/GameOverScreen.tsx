
import React from 'react';

interface GameOverScreenProps {
  score: number;
  onRestart: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, onRestart }) => {
  return (
    <div className="absolute inset-0 bg-black/50 z-20 flex flex-col justify-center items-center text-white text-center p-4">
      <h2 className="text-6xl font-bold mb-2 drop-shadow-xl">Game Over</h2>
      <p className="text-4xl mb-6 drop-shadow-lg">Your Final Score: {score}</p>
      <button
        onClick={onRestart}
        className="px-10 py-5 bg-green-500 rounded-full text-3xl font-bold hover:bg-green-600 transition-colors transform hover:scale-105 shadow-lg"
      >
        Play Again
      </button>
    </div>
  );
};

export default GameOverScreen;