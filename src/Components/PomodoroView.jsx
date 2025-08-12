// src/components/PomodoroView.jsx

import React from 'react';
import { Play, Pause, Square } from 'lucide-react';
import { formatTime } from '../utils/timeFormatter';

const PomodoroView = ({ onBack, session, settings, handlers }) => {
  const { type, timeLeft, isRunning, sessionCount } = session;

  const settingLabels = {
    workTime: "Work (min)",
    shortBreak: "Short Break (min)",
    longBreak: "Long Break (min)",
    sessionsUntilLongBreak: "Sessions"
  };
  
  const pomodoroTypes = [
    { id: 'work', label: 'Focus' },
    { id: 'shortBreak', label: 'Short Break' },
    { id: 'longBreak', label: 'Long Break' }
  ];

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-8 flex flex-col items-center justify-center min-h-screen animate-fade-in">
        <div className="w-full bg-card rounded-3xl p-6 sm:p-8 shadow-2xl border border-border">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-foreground">Pomodoro Focus</h1>
                <button onClick={onBack} className="px-4 py-2 bg-primary/20 text-foreground rounded-lg font-semibold hover:bg-primary/30 transition-colors">Back</button>
            </div>

            {/* NEW: Session Type Selector Buttons */}
            <div className="bg-primary/10 p-1 rounded-lg flex items-center justify-center gap-2 mb-6">
              {pomodoroTypes.map(typeBtn => (
                <button 
                  key={typeBtn.id}
                  onClick={() => handlers.selectPomodoroType(typeBtn.id)}
                  className={`flex-1 px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${
                    type === typeBtn.id ? 'bg-accent text-accent-foreground shadow' : 'text-muted-foreground hover:bg-primary/20'
                  }`}
                >
                  {typeBtn.label}
                </button>
              ))}
            </div>

            <div className="text-center mb-8">
                <div className="text-8xl font-mono text-accent mb-2">{formatTime(timeLeft)}</div>
                <div className="text-lg text-foreground">Completed Sessions: {sessionCount}</div>
            </div>
            <div className="flex justify-center gap-4 mb-8">
                <button onClick={handlers.togglePomodoro} className="px-8 py-4 bg-accent text-accent-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 shadow-lg">
                    {isRunning ? <Pause size={20} /> : <Play size={20} />}
                    {isRunning ? 'Pause' : 'Start'}
                </button>
                <button onClick={handlers.resetPomodoro} className="px-8 py-4 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 shadow-lg">
                    <Square size={20} /> Reset
                </button>
            </div>
            <div>
                <h3 className="text-center text-lg font-semibold text-foreground mb-4">Settings</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    {Object.keys(settingLabels).map((key) => (
                        <div key={key}>
                            <label className="block text-muted-foreground mb-1">{settingLabels[key]}</label>
                            <input
                                type="number"
                                value={settings[key]}
                                onChange={(e) => handlers.updatePomodoroSettings(key, e.target.value)}
                                className="w-full bg-input rounded px-2 py-1 text-foreground border border-border focus:ring-2 focus:ring-accent focus:outline-none"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
};

export default PomodoroView;