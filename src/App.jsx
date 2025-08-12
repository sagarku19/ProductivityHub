import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { TEMPLATES } from './constants/templates';

import ScheduleView from './components/ScheduleView';
import AnalyticsView from './components/AnalyticsView';
import PomodoroView from './components/PomodoroView';
import EditModal from './components/EditModal';

const App = () => {
  // --- STATE MANAGEMENT ---
  const [schedule, setSchedule] = useLocalStorage('productivityApp.schedule', []);
  const [sessionHistory, setSessionHistory] = useLocalStorage('productivityApp.sessionHistory', []);
  const [goals, setGoals] = useLocalStorage('productivityApp.goals', { weekly: 20 });
  const [theme, setTheme] = useLocalStorage('productivityApp.theme', 'dark');
  const [page, setPage] = useLocalStorage('productivityApp.page', 'schedule');
  const [currentSession, setCurrentSession] = useLocalStorage('productivityApp.currentSession', null);
  const [timeLeft, setTimeLeft] = useLocalStorage('productivityApp.timeLeft', 0);
  const [isRunning, setIsRunning] = useLocalStorage('productivityApp.isRunning', false);
  const [editingItem, setEditingItem] = useState(null);
  const [pomodoroSettings, setPomodoroSettings] = useLocalStorage('productivityApp.pomodoro.settings', {
    workTime: 25, shortBreak: 5, longBreak: 15, sessionsUntilLongBreak: 4
  });
  const [pomodoroSession, setPomodoroSession] = useLocalStorage('productivityApp.pomodoro.session', {
    type: 'work', sessionCount: 0, timeLeft: 25 * 60, isRunning: false
  });
  
  const timerWorkerRef = useRef(null);
  const audioRef = useRef(null);
  // FIX 1 of 3: Add a ref to act as a flag to prevent double-logging.
  const pomodoroCompletedRef = useRef(false);


  // --- HANDLERS & LOGIC ---
  const completeSession = useCallback(() => {
    if (currentSession) {
      const timeSpent = (currentSession.duration * 60) - timeLeft;
      if (timeSpent >= 1) {
        setSessionHistory(prev => [...prev, {
          ...currentSession, completedAt: new Date().toISOString(), actualDuration: timeSpent,
        }]);
      }
    }
    setIsRunning(false);
    setCurrentSession(null);
    setTimeLeft(0);
  }, [currentSession, timeLeft, setSessionHistory, setIsRunning, setCurrentSession, setTimeLeft]);

  // --- EFFECTS ---
  useEffect(() => {
    timerWorkerRef.current = new Worker('/timer.worker.js');
    timerWorkerRef.current.onmessage = (e) => {
      const { type, timeLeft: workerTimeLeft } = e.data;
      if (type === 'tick') setTimeLeft(workerTimeLeft);
      else if (type === 'done') {
        audioRef.current?.play();
        completeSession();
      }
    };
    return () => timerWorkerRef.current.terminate();
  }, [completeSession]);

  useEffect(() => {
    if (page === 'schedule' && isRunning && timeLeft > 0) {
      timerWorkerRef.current.postMessage({ command: 'start', value: timeLeft });
    } else {
      timerWorkerRef.current.postMessage({ command: 'stop' });
    }
  }, [isRunning, timeLeft, page]);
  
  useEffect(() => {
    if (!pomodoroSession.isRunning || page !== 'pomodoro') {
      return;
    }

    const timerId = setInterval(() => {
      setPomodoroSession(prevSession => {
        // FIX 3 of 3: Check the flag before running completion logic.
        if (prevSession.timeLeft <= 1 && !pomodoroCompletedRef.current) {
          pomodoroCompletedRef.current = true; // Set the flag immediately to block other calls
          clearInterval(timerId);
          audioRef.current?.play();
          
          const completedSessionType = prevSession.type;
          let sessionDetails = null;

          if (completedSessionType === 'work') {
            sessionDetails = {
              activity: 'Pomodoro: Focus Time', isProductive: true, isDeepWork: true,
              duration: pomodoroSettings.workTime, actualDuration: pomodoroSettings.workTime * 60,
            };
          } else if (completedSessionType === 'shortBreak' || completedSessionType === 'longBreak') {
            sessionDetails = {
              activity: completedSessionType === 'shortBreak' ? 'Pomodoro: Short Break' : 'Pomodoro: Long Break',
              isProductive: false, isDeepWork: false,
              duration: completedSessionType === 'shortBreak' ? pomodoroSettings.shortBreak : pomodoroSettings.longBreak,
              actualDuration: (completedSessionType === 'shortBreak' ? pomodoroSettings.shortBreak : pomodoroSettings.longBreak) * 60,
            };
          }

          if (sessionDetails) {
            setSessionHistory(prevHistory => [...prevHistory, {
              id: `pomo-${Date.now()}`, category: 'pomodoro', completedAt: new Date().toISOString(), ...sessionDetails
            }]);
          }

          let newType = 'work';
          let newTime = pomodoroSettings.workTime * 60;
          let newCount = prevSession.sessionCount;
          if (completedSessionType === 'work') {
            newCount++;
            if (newCount % pomodoroSettings.sessionsUntilLongBreak === 0) {
              newType = 'longBreak';
              newTime = pomodoroSettings.longBreak * 60;
            } else {
              newType = 'shortBreak';
              newTime = pomodoroSettings.shortBreak * 60;
            }
          }
          return { ...prevSession, type: newType, timeLeft: newTime, isRunning: false, sessionCount: newCount };
        }
        
        return { ...prevSession, timeLeft: prevSession.timeLeft - 1 };
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [page, pomodoroSession.isRunning, pomodoroSettings, setSessionHistory]);
  
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) themeColorMeta.setAttribute('content', theme === 'dark' ? '#0f172a' : '#ffffff');
  }, [theme]);

  useEffect(() => {
    audioRef.current = new Audio('https://www.soundjay.com/buttons/sounds/button-16.mp3');
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' && !editingItem && page === 'schedule') {
        e.preventDefault();
        if(currentSession) toggleTimer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSession, editingItem, page]);


  // --- HANDLER FUNCTIONS ---
  const handleStartSession = useCallback((item) => {
    setCurrentSession(item);
    setTimeLeft(item.duration * 60);
    setIsRunning(true);
  }, [setCurrentSession, setTimeLeft, setIsRunning]);

  const toggleTimer = useCallback(() => {
    if(currentSession) setIsRunning(prev => !prev);
  }, [currentSession, setIsRunning]);

  const handleStopTimer = useCallback(() => {
    if (currentSession) {
      const timeSpent = (currentSession.duration * 60) - timeLeft;
      if (timeSpent >= 1) {
        setSessionHistory(prev => [...prev, {
          ...currentSession, completedAt: new Date().toISOString(), actualDuration: timeSpent,
        }]);
      }
    }
    setIsRunning(false);
    setCurrentSession(null);
    setTimeLeft(0);
  }, [currentSession, timeLeft, setSessionHistory, setIsRunning, setCurrentSession, setTimeLeft]);

  const handleSaveActivity = useCallback((activityToSave) => {
    if (activityToSave.id) {
      setSchedule(prev => prev.map(item => item.id === activityToSave.id ? activityToSave : item));
    } else {
      setSchedule(prev => [...prev, { ...activityToSave, id: Date.now() }]);
    }
    setEditingItem(null);
  }, [setSchedule]);

  const handleAddNew = useCallback(() => {
    setEditingItem({ time: "", activity: "", duration: 30, category: "other", isProductive: true, isDeepWork: false });
  }, []);

  const handleDelete = useCallback((id) => {
    if(currentSession?.id === id) handleStopTimer();
    setSchedule(prev => prev.filter(item => item.id !== id));
  }, [setSchedule, currentSession, handleStopTimer]);
  
  const handleApplyTemplate = useCallback((templateName) => {
    setSchedule(TEMPLATES[templateName]);
  }, [setSchedule]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  }, [setTheme]);
  
  const togglePomodoro = () => {
    // FIX 2 of 3: When we start a timer, reset the completion flag.
    if (!pomodoroSession.isRunning) {
        pomodoroCompletedRef.current = false;
    }
    setPomodoroSession(prev => ({...prev, isRunning: !prev.isRunning }));
  }
  
  const resetPomodoro = () => {
    pomodoroCompletedRef.current = false;
    setPomodoroSession(prev => ({...prev, type: 'work', timeLeft: pomodoroSettings.workTime * 60, isRunning: false, sessionCount: 0 }));
  }
  
  const updatePomodoroSettings = useCallback((key, value) => {
    const numValue = parseInt(value, 10);
    setPomodoroSettings(prev => ({
      ...prev,
      [key]: isNaN(numValue) ? 0 : numValue
    }));
  }, [setPomodoroSettings]);
  
  const selectPomodoroType = useCallback((type) => {
    pomodoroCompletedRef.current = false;
    let newTime;
    switch (type) {
        case 'shortBreak': newTime = pomodoroSettings.shortBreak * 60; break;
        case 'longBreak': newTime = pomodoroSettings.longBreak * 60; break;
        default: newTime = pomodoroSettings.workTime * 60; break;
    }
    setPomodoroSession(prev => ({ ...prev, type, timeLeft: newTime, isRunning: false }));
  }, [pomodoroSettings, setPomodoroSession]);


  // --- RENDER LOGIC ---
  const renderPage = () => {
    const scheduleHandlers = {
      setPage, handleAddNew, handleApplyTemplate, toggleTheme,
      handleStartSession, toggleTimer, handleStopTimer,
      handleEdit: setEditingItem, handleDelete
    };
    
    switch (page) {
      case 'analytics':
        return <AnalyticsView onBack={() => setPage('schedule')} sessionHistory={sessionHistory} weeklyGoal={goals.weekly} onUpdateGoal={(val) => setGoals(g => ({...g, weekly: val}))} />;
      case 'pomodoro':
        const pomodoroHandlers = { togglePomodoro, resetPomodoro, updatePomodoroSettings, selectPomodoroType };
        return <PomodoroView onBack={() => setPage('schedule')} session={pomodoroSession} settings={pomodoroSettings} handlers={pomodoroHandlers} />;
      default:
        return <ScheduleView schedule={schedule} currentSession={currentSession} timeLeft={timeLeft} isRunning={isRunning} isEditing={!!editingItem} theme={theme} handlers={scheduleHandlers} />;
    }
  };

  return (
    <>
      {renderPage()}
      {editingItem && <EditModal item={editingItem} onSave={handleSaveActivity} onCancel={() => setEditingItem(null)} />}
    </>
  );
};

export default App;