import React from 'react';
import { Clock, Edit2, Play, Pause, Square, Trash2 } from 'lucide-react';
import { formatTime } from '../utils/timeFormatter';

const ScheduleItem = ({ item, onStart, onEdit, onDelete, isCurrent, isEditingOther, timeLeft, onToggle, onStop, isRunning }) => {
  const categoryColors = {
    learning: 'bg-blue-500/20 text-blue-300',
    development: 'bg-purple-500/20 text-purple-300',
    planning: 'bg-indigo-500/20 text-indigo-300',
    career: 'bg-pink-500/20 text-pink-300',
    'personal-development': 'bg-teal-500/20 text-teal-300',
    wellness: 'bg-green-500/20 text-green-300',
    break: 'bg-gray-500/20 text-gray-400',
    other: 'bg-orange-500/20 text-orange-300',
  };

  const totalDuration = item.duration * 60;
  const timeCompleted = isCurrent ? totalDuration - timeLeft : 0;
  const progressPercentage = isCurrent && totalDuration > 0 ? (timeCompleted / totalDuration) * 100 : 0;

  return (
    <div
      className={`
        bg-card rounded-xl p-4 sm:p-5 border
        transition-all duration-300
        ${isCurrent ? 'ring-2 ring-accent shadow-lg' : 'border-border'}
        ${isEditingOther ? 'opacity-50 blur-sm pointer-events-none' : 'hover:border-accent/50'}
      `}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <Clock className="text-muted-foreground" size={16} />
            <span className="font-medium text-card-foreground">{item.time}</span>
            <span className="text-muted-foreground text-sm">({item.duration} min)</span>
          </div>
          <h3 className="text-lg sm:text-xl text-card-foreground font-semibold">{item.activity}</h3>
          <div className="flex items-center gap-2 mt-3 flex-wrap">
             {item.isDeepWork && (
              <span className="px-2 py-1 bg-yellow-500/20 text-yellow-300 rounded-lg text-xs font-medium">Deep Work</span>
            )}
            <span className={`px-2 py-1 rounded-lg text-xs font-medium ${item.isProductive ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-400'}`}>
              {item.isProductive ? 'Productive' : 'Break/Rest'}
            </span>
            <span className={`px-2 py-1 rounded-lg text-xs font-medium capitalize ${categoryColors[item.category] || categoryColors.other}`}>
              {item.category?.replace('-', ' ')}
            </span>
          </div>

          {isCurrent && (
            <div className="mt-4">
              <div className="w-full bg-primary/20 rounded-full h-2">
                <div className="bg-accent h-2 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
              </div>
              <p className="text-xs text-muted-foreground mt-1 text-right">
                {formatTime(timeCompleted)} / {formatTime(totalDuration)}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <button onClick={() => onEdit(item)} className="p-2 text-muted-foreground hover:text-accent transition-colors"><Edit2 size={18} /></button>
          <button onClick={() => onDelete(item.id)} className="p-2 text-muted-foreground hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
          
          {isCurrent ? (
            <>
              {/* FIX: These buttons now correctly call onToggle and onStop */}
              <button onClick={onToggle} className="p-2 text-muted-foreground hover:text-accent transition-colors">
                 {isRunning ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button onClick={onStop} className="p-2 text-muted-foreground hover:text-accent transition-colors"><Square size={18} /></button>
            </>
          ) : (
            <button
              onClick={() => onStart(item)}
              className="px-4 py-2 bg-accent text-accent-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              <Play size={16} />
              Start
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScheduleItem;