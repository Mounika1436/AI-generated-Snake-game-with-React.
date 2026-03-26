import React, { useState } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const handleScoreUpdate = (newScore: number | ((prev: number) => number)) => {
    setScore(prev => {
      const nextScore = typeof newScore === 'function' ? newScore(prev) : newScore;
      if (nextScore > highScore) {
        setHighScore(nextScore);
      }
      return nextScore;
    });
  };

  return (
    <div className="min-h-screen bg-black text-cyan flex flex-col items-center justify-center p-4 font-terminal overflow-hidden relative">
      <div className="scanlines"></div>
      <div className="noise"></div>

      <header className="mb-12 text-center z-10 screen-tear">
        <h1 className="text-4xl md:text-6xl font-pixel mb-4 text-white glitch" data-text="SYS.SNAKE_PROTOCOL">SYS.SNAKE_PROTOCOL</h1>
        <p className="text-magenta tracking-[0.3em] text-lg md:text-2xl font-terminal mt-4 bg-black inline-block px-4 border border-magenta">
          &gt;&gt; INITIALIZING NEURAL LINK...
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-16 items-start justify-center w-full max-w-6xl z-10">
        {/* Left: Game Area */}
        <div className="flex flex-col items-center gap-4 w-full max-w-[450px]">
          <div className="flex justify-between w-full px-2 text-3xl font-terminal border-b-4 border-magenta pb-2 bg-black">
            <div className="text-cyan">YIELD:{score}</div>
            <div className="text-magenta">MAX:{highScore}</div>
          </div>

          <div className="p-2 border-4 border-cyan bg-black w-full relative glitch-box">
            {/* Corner accents */}
            <div className="absolute -top-3 -left-3 w-6 h-6 bg-magenta"></div>
            <div className="absolute -top-3 -right-3 w-6 h-6 bg-magenta"></div>
            <div className="absolute -bottom-3 -left-3 w-6 h-6 bg-magenta"></div>
            <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-magenta"></div>
            
            <div className="border border-gray-800">
              <SnakeGame onScoreUpdate={handleScoreUpdate} />
            </div>
          </div>

          <div className="text-black text-xl flex justify-between w-full font-terminal bg-magenta px-4 py-2 uppercase mt-2">
            <span>[ARROWS] NAVIGATE</span>
            <span>[SPACE] HALT/REBOOT</span>
          </div>
        </div>

        {/* Right: Music Player */}
        <div className="w-full max-w-md mt-8 lg:mt-0">
          <MusicPlayer />
        </div>
      </div>
    </div>
  );
}
