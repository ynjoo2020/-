
import React from 'react';

interface StartScreenProps {
  onStart: () => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className="absolute inset-0 bg-black/50 z-20 flex flex-col justify-center items-center text-white text-center p-4">
      <h1 className="text-7xl font-bold mb-4 drop-shadow-xl animate-pulse">Bubble Pop</h1>
      <p className="text-2xl mb-8 drop-shadow-lg">Click the bubbles to pop them before time runs out!</p>
      <button
        onClick={onStart}
        className="px-10 py-5 bg-pink-500 rounded-full text-3xl font-bold hover:bg-pink-600 transition-colors transform hover:scale-105 shadow-lg"
      >
        Start Game
      </button>
    </div>
  );
};

export default StartScreen;