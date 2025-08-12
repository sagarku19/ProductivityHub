import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, Edit2, Save, Plus, Trash2, Clock, Bell, BarChart3, TrendingUp, Target, Award } from 'lucide-react';

const ProductivityScheduler = () => {
  const [schedule, setSchedule] = useState([
    { id: 1, time: "7:00 – 7:30 AM", activity: "Wake up, hydrate, light stretch", duration: 30, isDeepWork: false, isProductive: false, category: "wellness" },
    { id: 2, time: "7:30 – 8:30 AM", activity: "Reading / Journaling", duration: 60, isDeepWork: false, isProductive: true, category: "personal-development" },
    { id: 3, time: "8:30 – 9:00 AM", activity: "Breakfast & break", duration: 30, isDeepWork: false, isProductive: false, category: "break" },
    { id: 4, time: "9:00 – 12:00 PM", activity: "Deep Work: Learn Coding", duration: 180, isDeepWork: true, isProductive: true, category: "learning" },
    { id: 5, time: "12:00 – 1:30 PM", activity: "Bath + Lunch + Break", duration: 90, isDeepWork: false, isProductive: false, category: "break" },
    { id: 6, time: "1:30 – 2:30 PM", activity: "Planning, Design", duration: 60, isDeepWork: false, isProductive: true, category: "planning" },
    { id: 7, time: "2:30 – 5:30 PM", activity: "Deep Work: Development/ Implementation", duration: 180, isDeepWork: true, isProductive: true, category: "development" },
    { id: 8, time: "5:30 – 6:00 PM", activity: "Rest / Break", duration: 30, isDeepWork: false, isProductive: false, category: "break" },
    { id: 9, time: "6:00 – 6:30 PM", activity: "Evening walk (30 min)", duration: 30, isDeepWork: false, isProductive: false, category: "wellness" },
    { id: 10, time: "6:30 – 8:30 PM", activity: "Deep Work: More Coding / Review Work", duration: 120, isDeepWork: true, isProductive: true, category: "development" },
    { id: 11, time: "8:30 – 9:30 PM", activity: "Dinner + Break", duration: 60, isDeepWork: false, isProductive: false, category: "break" },
    { id: 12, time: "9:30 – 10:30 PM", activity: "Interview Practice", duration: 60, isDeepWork: false, isProductive: true, category: "career" }
  ]);
  const [currentSession, setCurrentSession] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showPomodoro, setShowPomodoro] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [completedSessions, setCompletedSessions] = useState([]);
  const [sessionHistory, setSessionHistory] = useState([]);
  const [pomodoroSettings, setPomodoroSettings] = useState({
    workTime: 25,
    shortBreak: 5,
    longBreak: 15,
    sessionsUntilLongBreak: 4
  });
  const [pomodoroSession, setPomodoroSession] = useState({
    type: 'work', // 'work', 'shortBreak', 'longBreak'
    sessionCount: 0,
    timeLeft: 25 * 60,
    isRunning: false
  });

  const timerRef = useRef(null);
  const audioRef = useRef(null);

  // Initialize audio
  useEffect(() => {
    audioRef.current = new Audio('data:audio/wav;base64,UklGRvIBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU4BAADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDA=');
  }, []);

  // Main timer effect
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            playNotification();
            completeSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning, timeLeft]);

  // Pomodoro timer effect
  useEffect(() => {
    if (pomodoroSession.isRunning && pomodoroSession.timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setPomodoroSession(prev => {
          if (prev.timeLeft <= 1) {
            playNotification();
            const newSession = { ...prev, isRunning: false };
            
            if (prev.type === 'work') {
              const newCount = prev.sessionCount + 1;
              if (newCount % pomodoroSettings.sessionsUntilLongBreak === 0) {
                newSession.type = 'longBreak';
                newSession.timeLeft = pomodoroSettings.longBreak * 60;
              } else {
                newSession.type = 'shortBreak';
                newSession.timeLeft = pomodoroSettings.shortBreak * 60;
              }
              newSession.sessionCount = newCount;
            } else {
              newSession.type = 'work';
              newSession.timeLeft = pomodoroSettings.workTime * 60;
            }
            
            return newSession;
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [pomodoroSession.isRunning, pomodoroSession.timeLeft, pomodoroSettings]);

  const playNotification = () => {
    if (audioRef.current) {
      audioRef.current.play().catch(() => {
        if (window.Notification && Notification.permission === 'granted') {
          new Notification('Timer Complete!', {
            body: 'Your session has ended.',
            icon: '⏰'
          });
        }
      });
    }
  };

  const completeSession = () => {
    if (currentSession) {
      const completedSession = {
        ...currentSession,
        completedAt: new Date(),
        actualDuration: currentSession.duration * 60 - timeLeft,
        completed: true
      };
      
      setCompletedSessions(prev => [...prev, completedSession]);
      setSessionHistory(prev => [...prev, completedSession]);
    }
    setIsRunning(false);
    setCurrentSession(null);
  };

  const startSession = (item) => {
    setCurrentSession(item);
    setTimeLeft(item.duration * 60);
    setIsRunning(true);
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const stopTimer = () => {
    setIsRunning(false);
    setCurrentSession(null);
    setTimeLeft(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const addNewActivity = () => {
    const newActivity = {
      id: Date.now(),
      time: "12:00 – 1:00 PM",
      activity: "New Activity",
      duration: 60,
      isDeepWork: false,
      isProductive: true,
      category: "other"
    };
    setSchedule([...schedule, newActivity]);
  };

  const editActivity = (item) => {
    setEditingItem({ ...item });
    setIsEditing(true);
  };

  const saveEdit = () => {
    setSchedule(schedule.map(item => 
       item.id === editingItem.id ? editingItem : item
    ));
    setIsEditing(false);
    setEditingItem(null);
  };

  const deleteActivity = (id) => {
    setSchedule(schedule.filter(item => item.id !== id));
  };

  const startPomodoro = () => {
    setPomodoroSession({
      type: 'work',
      sessionCount: 0,
      timeLeft: pomodoroSettings.workTime * 60,
      isRunning: false // Start in a paused state
    });
    setShowPomodoro(true);
  };

  const togglePomodoro = () => {
    setPomodoroSession(prev => ({ ...prev, isRunning: !prev.isRunning }));
  };

  const resetPomodoro = () => {
    setPomodoroSession({
      type: 'work',
      sessionCount: 0,
      timeLeft: pomodoroSettings.workTime * 60,
      isRunning: false
    });
  };

  const getProductivityStats = () => {
    const today = new Date().toDateString();
    const todaySessions = sessionHistory.filter(session => 
       new Date(session.completedAt).toDateString() === today
    );
    const productiveSessions = todaySessions.filter(session => session.isProductive);
    const nonProductiveSessions = todaySessions.filter(session => !session.isProductive);
    const productiveTime = productiveSessions.reduce((total, session) => 
       total + Math.floor(session.actualDuration / 60), 0
    );
    const nonProductiveTime = nonProductiveSessions.reduce((total, session) => 
       total + Math.floor(session.actualDuration / 60), 0
    );
    const totalTime = productiveTime + nonProductiveTime;
    return {
      productiveSessions: productiveSessions.length,
      nonProductiveSessions: nonProductiveSessions.length,
      productiveTime,
      nonProductiveTime,
      totalTime,
      productivityRate: totalTime > 0 ? Math.round((productiveTime / totalTime) * 100) : 0,
      todaySessions
    };
  };

  const getCategoryStats = () => {
    const today = new Date().toDateString();
    const todaySessions = sessionHistory.filter(session => 
       new Date(session.completedAt).toDateString() === today
    );
    const categoryStats = {};
    todaySessions.forEach(session => {
      const category = session.category || 'other';
      if (!categoryStats[category]) {
        categoryStats[category] = {
          count: 0,
          time: 0,
          productive: session.isProductive
        };
      }
      categoryStats[category].count += 1;
      categoryStats[category].time += Math.floor(session.actualDuration / 60);
    });
    return categoryStats;
  };
  
  // View for Analytics
  if (showAnalytics) {
    const stats = getProductivityStats();
    const categoryStats = getCategoryStats();
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-teal-900 to-blue-900 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <BarChart3 size={32} />
                Productivity Analytics
              </h1>
              <button
                onClick={() => setShowAnalytics(false)}
                className="px-4 py-2 bg-white/20 rounded-lg text-white hover:bg-white/30 transition-all duration-300"
              >
                Back to Schedule
              </button>
            </div>
            {/* Today's Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 rounded-xl p-6 border border-green-400/30">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-3xl font-bold text-white">{stats.productiveSessions}</div>
                    <div className="text-green-300">Productive Sessions</div>
                  </div>
                  <Target className="text-green-400" size={32} />
                </div>
              </div>
              <div className="bg-gradient-to-br from-red-500/20 to-rose-600/20 rounded-xl p-6 border border-red-400/30">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-3xl font-bold text-white">{stats.nonProductiveSessions}</div>
                    <div className="text-red-300">Non-Productive Sessions</div>
                  </div>
                  <Clock className="text-red-400" size={32} />
                </div>
              </div>
              <div className="bg-gradient-to-br from-blue-500/20 to-indigo-600/20 rounded-xl p-6 border border-blue-400/30">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-3xl font-bold text-white">{stats.productiveTime}m</div>
                    <div className="text-blue-300">Productive Time</div>
                  </div>
                  <TrendingUp className="text-blue-400" size={32} />
                </div>
              </div>
              <div className="bg-gradient-to-br from-purple-500/20 to-violet-600/20 rounded-xl p-6 border border-purple-400/30">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-3xl font-bold text-white">{stats.productivityRate}%</div>
                    <div className="text-purple-300">Productivity Rate</div>
                  </div>
                  <Award className="text-purple-400" size={32} />
                </div>
              </div>
            </div>
            {/* Productivity Chart */}
            <div className="bg-white/5 rounded-xl p-6 mb-8">
              <h3 className="text-xl font-semibold text-white mb-4">Time Distribution</h3>
              <div className="flex items-center h-8 bg-white/10 rounded-lg overflow-hidden">
                {stats.totalTime > 0 && (
                  <>
                    <div 
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center text-white text-sm font-medium"
                      style={{ width: `${(stats.productiveTime / stats.totalTime) * 100}%` }}
                    >
                      {stats.productiveTime > 0 && `${Math.round((stats.productiveTime / stats.totalTime) * 100)}%`}
                    </div>
                    <div 
                      className="h-full bg-gradient-to-r from-red-500 to-rose-600 flex items-center justify-center text-white text-sm font-medium"
                      style={{ width: `${(stats.nonProductiveTime / stats.totalTime) * 100}%` }}
                    >
                      {stats.nonProductiveTime > 0 && `${Math.round((stats.nonProductiveTime / stats.totalTime) * 100)}%`}
                    </div>
                  </>
                )}
                {stats.totalTime === 0 && (
                  <div className="flex-1 flex items-center justify-center text-white/60">
                    No sessions completed today
                  </div>
                )}
              </div>
              <div className="flex justify-between mt-2 text-sm text-white/70">
                <span>Productive: {stats.productiveTime} minutes</span>
                <span>Non-Productive: {stats.nonProductiveTime} minutes</span>
              </div>
            </div>
            {/* Category Breakdown */}
            <div className="bg-white/5 rounded-xl p-6 mb-8">
              <h3 className="text-xl font-semibold text-white mb-4">Category Breakdown</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {Object.entries(categoryStats).map(([category, data]) => (
                  <div 
                    key={category}
                    className={`p-4 rounded-lg border ${
                      data.productive 
                        ? 'bg-green-500/10 border-green-400/30' 
                        : 'bg-red-500/10 border-red-400/30'
                    }`}
                  >
                    <div className="text-lg font-semibold text-white capitalize">
                      {category.replace('-', ' ')}
                    </div>
                    <div className="text-sm text-white/70">
                      {data.count} sessions • {data.time}m
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Session History */}
            <div className="bg-white/5 rounded-xl p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Today's Sessions</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {stats.todaySessions.length === 0 ? (
                  <div className="text-center text-white/60 py-8">
                    No sessions completed today. Start working to see your progress!
                  </div>
                ) : (
                  stats.todaySessions.map((session, index) => (
                    <div 
                      key={index}
                      className={`flex items-center justify-between p-4 rounded-lg border ${
                        session.isProductive 
                          ? 'bg-green-500/10 border-green-400/20' 
                          : 'bg-red-500/10 border-red-400/20'
                      }`}
                    >
                      <div>
                        <div className="text-white font-medium">{session.activity}</div>
                        <div className="text-sm text-white/60">
                          {new Date(session.completedAt).toLocaleTimeString()} • 
                          {session.category && ` ${session.category.replace('-', ' ')} • `}
                          {Math.floor(session.actualDuration / 60)}m {session.actualDuration % 60}s
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                        session.isProductive 
                          ? 'bg-green-500/20 text-green-300' 
                          : 'bg-red-500/20 text-red-300'
                      }`}>
                        {session.isProductive ? 'Productive' : 'Break/Rest'}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // ***** FIX IS HERE *****
  // View for Pomodoro Timer
  if (showPomodoro) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-white">Pomodoro Focus</h1>
              <button
                onClick={() => setShowPomodoro(false)}
                className="px-4 py-2 bg-white/20 rounded-lg text-white hover:bg-white/30 transition-all duration-300"
              >
                Back to Schedule
              </button>
            </div>
            <div className="text-center mb-8">
              <div className="text-8xl font-mono text-white mb-4">
                {formatTime(pomodoroSession.timeLeft)}
              </div>
              <div className="text-2xl text-white/80 mb-2">
                {pomodoroSession.type === 'work' ? 'Focus Time' :
                  pomodoroSession.type === 'shortBreak' ? 'Short Break' : 'Long Break'}
              </div>
              <div className="text-lg text-white/60">
                Session {pomodoroSession.sessionCount + 1}
              </div>
            </div>
            <div className="flex justify-center gap-4 mb-8">
              <button
                onClick={togglePomodoro}
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 flex items-center gap-2 shadow-lg"
              >
                {pomodoroSession.isRunning ? <Pause size={20} /> : <Play size={20} />}
                {pomodoroSession.isRunning ? 'Pause' : 'Start'}
              </button>
              <button
                onClick={resetPomodoro}
                className="px-8 py-4 bg-gradient-to-r from-red-500 to-rose-600 rounded-xl text-white font-semibold hover:from-red-600 hover:to-rose-700 transition-all duration-300 flex items-center gap-2 shadow-lg"
              >
                <Square size={20} />
                Reset
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-white">{pomodoroSettings.workTime}m</div>
                <div className="text-white/60">Focus</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-white">{pomodoroSettings.shortBreak}m</div>
                <div className="text-white/60">Short Break</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-white">{pomodoroSettings.longBreak}m</div>
                <div className="text-white/60">Long Break</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-white">{pomodoroSession.sessionCount}</div>
                <div className="text-white/60">Completed</div>
              </div>
            </div>
            <div className="bg-white/5 rounded-lg p-4">
              <h3 className="text-white font-semibold mb-2">Settings</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-white/80 text-sm">Work (min)</label>
                  <input
                    type="number"
                    value={pomodoroSettings.workTime}
                    onChange={(e) => setPomodoroSettings({...pomodoroSettings, workTime: parseInt(e.target.value)})}
                    className="w-full bg-white/10 rounded px-2 py-1 text-white"
                  />
                </div>
                <div>
                  <label className="text-white/80 text-sm">Short Break (min)</label>
                  <input
                    type="number"
                    value={pomodoroSettings.shortBreak}
                    onChange={(e) => setPomodoroSettings({...pomodoroSettings, shortBreak: parseInt(e.target.value)})}
                    className="w-full bg-white/10 rounded px-2 py-1 text-white"
                  />
                </div>
                <div>
                  <label className="text-white/80 text-sm">Long Break (min)</label>
                  <input
                    type="number"
                    value={pomodoroSettings.longBreak}
                    onChange={(e) => setPomodoroSettings({...pomodoroSettings, longBreak: parseInt(e.target.value)})}
                    className="w-full bg-white/10 rounded px-2 py-1 text-white"
                  />
                </div>
                <div>
                  <label className="text-white/80 text-sm">Sessions to Long Break</label>
                  <input
                    type="number"
                    value={pomodoroSettings.sessionsUntilLongBreak}
                    onChange={(e) => setPomodoroSettings({...pomodoroSettings, sessionsUntilLongBreak: parseInt(e.target.value)})}
                    className="w-full bg-white/10 rounded px-2 py-1 text-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default View: The main scheduler
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold text-white">Daily Productivity Scheduler</h1>
            <div className="flex gap-4">
              <button
                onClick={() => setShowAnalytics(true)}
                className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-xl text-white font-semibold hover:from-teal-600 hover:to-cyan-700 transition-all duration-300 flex items-center gap-2 shadow-lg"
              >
                <BarChart3 size={20} />
                Analytics
              </button>
              <button
                onClick={startPomodoro}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl text-white font-semibold hover:from-orange-600 hover:to-red-700 transition-all duration-300 shadow-lg"
              >
                Pomodoro Mode
              </button>
              <button
                onClick={addNewActivity}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 flex items-center gap-2 shadow-lg"
              >
                <Plus size={20} />
                Add Activity
              </button>
            </div>
          </div>

          {currentSession && (
            <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-6 mb-8 border border-blue-400/30">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-white mb-2">Current Session</h2>
                <h3 className="text-xl text-white/90 mb-4">{currentSession.activity}</h3>
                <div className="text-6xl font-mono text-white mb-6">{formatTime(timeLeft)}</div>
                <div className="flex justify-center gap-4">
                  <button
                    onClick={toggleTimer}
                    className={`px-8 py-4 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 shadow-lg ${
                      isRunning 
                        ? 'bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700' 
                        : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                    } text-white`}
                  >
                    {isRunning ? <Pause size={20} /> : <Play size={20} />}
                    {isRunning ? 'Pause' : 'Resume'}
                  </button>
                  <button
                    onClick={stopTimer}
                    className="px-8 py-4 bg-gradient-to-r from-red-500 to-rose-600 rounded-xl text-white font-semibold hover:from-red-600 hover:to-rose-700 transition-all duration-300 flex items-center gap-2 shadow-lg"
                  >
                    <Square size={20} />
                    Stop
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4">
            {schedule.map((item) => (
              <div
                key={item.id}
                className={`bg-white/10 backdrop-blur-sm rounded-xl p-6 border transition-all duration-300 hover:bg-white/15 ${
                  item.isDeepWork 
                    ? 'border-yellow-400/50 shadow-yellow-400/20' 
                    : 'border-white/20'
                } ${
                  currentSession?.id === item.id 
                    ? 'ring-2 ring-blue-400 shadow-blue-400/30' 
                    : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Clock className="text-white/70" size={16} />
                      <span className="text-white/90 font-medium">{item.time}</span>
                      {item.isDeepWork && (
                        <span className="px-2 py-1 bg-yellow-500/20 text-yellow-300 rounded-lg text-sm font-medium">
                          Deep Work
                        </span>
                      )}
                      <span className={`px-2 py-1 rounded-lg text-sm font-medium ${
                        item.isProductive 
                          ? 'bg-green-500/20 text-green-300' 
                          : 'bg-blue-500/20 text-blue-300'
                      }`}>
                        {item.isProductive ? 'Productive' : 'Break/Rest'}
                      </span>
                      <span className="px-2 py-1 bg-purple-500/20 text-purple-300 rounded-lg text-sm font-medium capitalize">
                        {item.category?.replace('-', ' ') || 'other'}
                      </span>
                      <span className="text-white/60 text-sm">({item.duration} min)</span>
                    </div>
                    <h3 className="text-xl text-white font-semibold">{item.activity}</h3>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => editActivity(item)}
                      className="p-2 bg-blue-500/20 text-blue-300 rounded-lg hover:bg-blue-500/30 transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => deleteActivity(item.id)}
                      className="p-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                    <button
                      onClick={() => startSession(item)}
                      disabled={currentSession?.id === item.id}
                      className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <Play size={16} />
                      Start
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {isEditing && editingItem && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white/15 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full border border-white/20">
              <h3 className="text-2xl font-bold text-white mb-6">Edit Activity</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-white/80 mb-2">Time</label>
                  <input
                    type="text"
                    value={editingItem.time}
                    onChange={(e) => setEditingItem({...editingItem, time: e.target.value})}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/50"
                  />
                </div>
                
                <div>
                  <label className="block text-white/80 mb-2">Activity</label>
                  <input
                    type="text"
                    value={editingItem.activity}
                    onChange={(e) => setEditingItem({...editingItem, activity: e.target.value})}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/50"
                  />
                </div>
                
                <div>
                  <label className="block text-white/80 mb-2">Duration (minutes)</label>
                  <input
                    type="number"
                    value={editingItem.duration}
                    onChange={(e) => setEditingItem({...editingItem, duration: parseInt(e.target.value)})}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/50"
                  />
                </div>
                
                <div>
                  <label className="block text-white/80 mb-2">Category</label>
                  <select
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({...editingItem, category: e.target.value})}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white"
                  >
                    <option value="learning">Learning</option>
                    <option value="development">Development</option>
                    <option value="planning">Planning</option>
                    <option value="career">Career</option>
                    <option value="personal-development">Personal Development</option>
                    <option value="wellness">Wellness</option>
                    <option value="break">Break</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingItem.isProductive}
                    onChange={(e) => setEditingItem({...editingItem, isProductive: e.target.checked})}
                    className="rounded"
                  />
                  <label className="text-white/80">Productive Activity</label>
                </div>
                
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingItem.isDeepWork}
                    onChange={(e) => setEditingItem({...editingItem, isDeepWork: e.target.checked})}
                    className="rounded"
                  />
                  <label className="text-white/80">Deep Work Session</label>
                </div>
              </div>
              
              <div className="flex gap-4 mt-6">
                <button
                  onClick={saveEdit}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Save size={16} />
                  Save
                </button>
                <button
                  onClick={() => {setIsEditing(false); setEditingItem(null);}}
                  className="flex-1 px-4 py-2 bg-white/20 text-white rounded-lg font-semibold hover:bg-white/30 transition-all duration-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductivityScheduler;