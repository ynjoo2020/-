import React from 'react';

interface ScoreboardProps {
    score: number;
    time: number;
    combo: number;
    isTimeSlow: boolean;
    isScoreDoubler: boolean;
}

const Scoreboard: React.FC<ScoreboardProps> = ({ score, time, combo, isTimeSlow, isScoreDoubler }) => {
    return (
        <div className="absolute top-0 left-0 right-0 p-4 z-10 flex justify-between items-start text-white font-bold text-2xl drop-shadow-lg">
            <div className='flex flex-col items-start bg-black/20 p-3 rounded-xl shadow-lg'>
                <span className="text-3xl">Score: {score}</span>
                {combo > 1 && <span className="text-2xl text-yellow-300 animate-pulse">Combo x{combo}!</span>}
            </div>
            <div className='flex flex-col items-end bg-black/20 p-3 rounded-xl shadow-lg'>
                <span className="text-3xl">Time: {time}s</span>
                <div className="flex items-center gap-2 mt-1 text-xl">
                    {isTimeSlow && <span className="bg-cyan-500/50 px-3 py-1 rounded-full">⏳ Slow</span>}
                    {isScoreDoubler && <span className="bg-yellow-500/50 px-3 py-1 rounded-full">2x Score</span>}
                </div>
            </div>
        </div>
    );
};

export default Scoreboard;