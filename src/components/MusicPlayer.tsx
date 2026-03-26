import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  { id: 1, title: 'ERR_0x01_VOID', artist: 'AI_GEN_ALPHA', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'MEM_LEAK_DETECTED', artist: 'AI_GEN_BETA', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'KERNEL_PANIC', artist: 'AI_GEN_GAMMA', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  return (
    <div className="bg-black border-4 border-cyan p-6 w-full flex flex-col gap-6 relative glitch-box">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={nextTrack}
      />

      <div className="border-b-2 border-magenta pb-2 mb-2">
        <h2 className="text-magenta font-pixel text-xl">AUDIO_STIMULUS</h2>
        <p className="text-cyan text-sm mt-1">STATUS: {isPlaying ? 'ACTIVE' : 'IDLE'}</p>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex justify-between">
          <span className="text-white">FILE:</span>
          <span className="text-cyan truncate max-w-[200px]">{currentTrack.title}.WAV</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white">AUTHOR:</span>
          <span className="text-magenta">{currentTrack.artist}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-6 bg-gray-900 border-2 border-cyan cursor-pointer relative" onClick={(e) => {
        if (audioRef.current) {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const percentage = x / rect.width;
          audioRef.current.currentTime = percentage * audioRef.current.duration;
        }
      }}>
        <div
          className="h-full bg-magenta transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-white text-xs mix-blend-difference pointer-events-none">
          {Math.round(progress)}%
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-3 gap-4">
        <button onClick={prevTrack} className="border-2 border-cyan bg-black text-cyan hover:bg-cyan hover:text-black py-2 font-pixel text-xs transition-colors">
          &lt;&lt; PRV
        </button>
        <button
          onClick={togglePlay}
          className="border-2 border-magenta bg-black text-magenta hover:bg-magenta hover:text-black py-2 font-pixel text-xs transition-colors"
        >
          {isPlaying ? 'HALT' : 'EXEC'}
        </button>
        <button onClick={nextTrack} className="border-2 border-cyan bg-black text-cyan hover:bg-cyan hover:text-black py-2 font-pixel text-xs transition-colors">
          NXT &gt;&gt;
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-3 pt-4 border-t-2 border-gray-800">
        <button onClick={() => setIsMuted(!isMuted)} className="text-cyan hover:text-white font-pixel text-xs w-16 text-left">
          {isMuted || volume === 0 ? 'VOL:MUTE' : 'VOL:LVL'}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            setIsMuted(false);
          }}
          className="w-full h-2 bg-gray-900 appearance-none cursor-pointer accent-magenta border border-magenta"
        />
      </div>
    </div>
  );
}
