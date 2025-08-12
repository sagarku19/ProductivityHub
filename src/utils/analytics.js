// src/utils/analytics.js
import { startOfWeek, startOfMonth, isWithinInterval } from 'date-fns';

export const getProductivityStats = (sessionHistory, timeFrame = 'today') => {
  const now = new Date();
  let filteredSessions = [];

  if (timeFrame === 'today') {
    const today = now.toDateString();
    filteredSessions = sessionHistory.filter(session =>
       new Date(session.completedAt).toDateString() === today
    );
  } else if (timeFrame === 'week') {
    const start = startOfWeek(now);
    filteredSessions = sessionHistory.filter(session =>
      isWithinInterval(new Date(session.completedAt), { start, end: now })
    );
  } else if (timeFrame === 'month') {
    const start = startOfMonth(now);
    filteredSessions = sessionHistory.filter(session =>
      isWithinInterval(new Date(session.completedAt), { start, end: now })
    );
  }

  const productiveSessions = filteredSessions.filter(session => session.isProductive);
  const nonProductiveSessions = filteredSessions.filter(session => !session.isProductive);
  
  const productiveTime = productiveSessions.reduce((total, session) =>
     total + Math.floor(session.actualDuration / 60), 0
  );

  const totalTime = filteredSessions.reduce((total, session) =>
    total + Math.floor(session.actualDuration / 60), 0
  );
  
  const categoryStats = {};
  productiveSessions.forEach(session => {
    const category = session.category || 'other';
    if (!categoryStats[category]) {
      categoryStats[category] = 0;
    }
    categoryStats[category] += Math.floor(session.actualDuration / 60);
  });

  return {
    productiveSessionsCount: productiveSessions.length,
    totalSessionsCount: filteredSessions.length,
    productiveTime, // in minutes
    totalTime, // in minutes
    productivityRate: totalTime > 0 ? Math.round((productiveTime / totalTime) * 100) : 0,
    completedSessions: filteredSessions.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)),
    categoryStats,
  };
};