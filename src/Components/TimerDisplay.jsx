// src/components/TimerDisplay.jsx
import React from 'react';
import { Pause, Play, Square } from 'lucide-react';
import { formatTime } from '../utils/timeFormatter';

const TimerDisplay = ({ session, timeLeft, isRunning, onToggle, onStop }) => {
  if (!session) return null;

  return (
    <div className="bg-card-background/80 backdrop-blur-sm rounded-2xl p-6 mb-8 border border-accent/50 shadow-lg animate-fade-in">
      <div className="text-center">
        <h2 className="text-lg font-semibold text-muted-foreground">Current Session</h2>
        <h3 className="text-xl sm:text-2xl text-card-foreground font-bold my-2">{session.activity}</h3>
        <div className="text-6xl sm:text-7xl font-mono text-accent my-4">{formatTime(timeLeft)}</div>
        <div className="flex justify-center gap-4">
          <button
            onClick={onToggle}
            className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 shadow-lg bg-accent text-accent-foreground hover:bg-accent/80"
          >
            {isRunning ? <Pause size={20} /> : <Play size={20} />}
            {isRunning ? 'Pause' : 'Resume'}
          </button>
          <button
            onClick={onStop}
            className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 shadow-lg bg-primary text-primary-foreground hover:bg-primary/80"
          >
            <Square size={20} />
            Stop
          </button>
        </div>
      </div>
    </div>
  );
};

export default TimerDisplay;