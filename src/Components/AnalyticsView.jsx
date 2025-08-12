// src/components/AnalyticsView.jsx
import React, { useState, useMemo } from 'react';
import { BarChart3, Clock, Target, Award, Calendar, TrendingUp } from 'lucide-react';
import { getProductivityStats } from '../utils/analytics';
import StatCard from './StatCard';

const AnalyticsView = ({ onBack, sessionHistory, weeklyGoal, onUpdateGoal }) => {
  const [timeFrame, setTimeFrame] = useState('today');
  const [goal, setGoal] = useState(weeklyGoal);

  const stats = useMemo(() => getProductivityStats(sessionHistory, timeFrame), [sessionHistory, timeFrame]);
  
  const goalProgress = useMemo(() => {
    const weeklyStats = getProductivityStats(sessionHistory, 'week');
    if (!weeklyGoal || weeklyGoal === 0) return 0;
    return Math.min(Math.round((weeklyStats.productiveTime / (weeklyGoal * 60)) * 100), 100);
  }, [sessionHistory, weeklyGoal]);

  const handleGoalBlur = () => {
    onUpdateGoal(goal);
  };

  const timeFrameButtons = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
  ];

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 md:p-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">

        <h1 className="text-2xl sm:text-2xl text-foreground flex items-center gap-3"><BarChart3 /> Productivity Analytics</h1>
        <button onClick={onBack} className="px-4 py-2 bg-primary/20 text-foreground rounded-lg font-semibold hover:bg-primary/30 transition-colors">Back to Schedule</button>
      </div>

      <div className="bg-card-background rounded-xl p-4 mb-6 border border-border">
        <div className="flex items-center gap-2">
            {timeFrameButtons.map(btn => (
                <button
                key={btn.id}
                onClick={() => setTimeFrame(btn.id)}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${timeFrame === btn.id ? 'bg-accent text-accent-foreground' : 'bg-primary/10 hover:bg-primary/20'}`}
                >
                {btn.label}
                </button>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard icon={Target} label="Productive Sessions" value={stats.productiveSessionsCount} colorClass="text-green-500" />
        <StatCard icon={Clock} label="Productive Time" value={`${stats.productiveTime}m`} colorClass="text-blue-500" />
        <StatCard icon={TrendingUp} label="Total Time Tracked" value={`${stats.totalTime}m`} colorClass="text-purple-500" />
        <StatCard icon={Award} label="Productivity Rate" value={`${stats.productivityRate}%`} colorClass="text-orange-500" />
      </div>
      
      {/* Goal Tracker */}
      <div className="bg-card-background p-6 rounded-xl shadow-md border border-border mb-6">
        <h3 className="text-xl font-semibold text-card-foreground mb-4">Weekly Productive Goal</h3>
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
            <div className="w-full h-4 bg-primary/20 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: `${goalProgress}%` }}></div>
            </div>
            <span className="font-bold text-lg text-green-500 w-20 text-center">{goalProgress}%</span>
        </div>
        <div className="flex items-center gap-2">
            <label htmlFor="goal-input" className="text-muted-foreground font-medium">Goal:</label>
            <input 
                id="goal-input"
                type="number" 
                value={goal} 
                onChange={(e) => setGoal(Number(e.target.value))}
                onBlur={handleGoalBlur}
                className="w-24 bg-background border border-border rounded-md px-2 py-1"
            />
            <span className="text-muted-foreground">hours / week</span>
        </div>
      </div>

      {/* Session History */}
      <div className="bg-card-background p-6 rounded-xl shadow-md border border-border">
        <h3 className="text-xl font-semibold text-card-foreground mb-4 flex items-center gap-2"><Calendar />Completed Sessions ({timeFrame})</h3>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {stats.completedSessions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No sessions completed in this period.</p>
          ) : (
            stats.completedSessions.map(session => (
              <div key={session.id} className="flex justify-between items-center p-3 rounded-lg bg-primary/10">
                <div>
                  <p className="font-medium text-card-foreground">{session.activity}</p>
                  <p className="text-sm text-muted-foreground">{new Date(session.completedAt).toLocaleString()} • {Math.floor(session.actualDuration / 60)}m</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${session.isProductive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                  {session.isProductive ? 'Productive' : 'Break'}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;