import React from 'react';
import { CheckCircle2, TrendingUp, Zap } from 'lucide-react';

export default function Stats({ habits, weekDates, todayStr }) {
  // Calculate Weekly Progress
  let totalWeekCells = 0;
  let completedWeekCells = 0;

  habits.forEach((habit) => {
    weekDates.forEach((dateObj) => {
      const dateStr = dateObj.dateStr;
      totalWeekCells++;
      if (habit.logs && habit.logs[dateStr]) {
        completedWeekCells++;
      }
    });
  });

  const weeklyProgressPct = totalWeekCells > 0
    ? Math.round((completedWeekCells / totalWeekCells) * 100)
    : 0;

  // Calculate Completed Today
  let completedTodayCount = 0;
  habits.forEach((habit) => {
    if (habit.logs && habit.logs[todayStr]) {
      completedTodayCount++;
    }
  });
  const totalHabits = habits.length;

  // Calculate Current Streak
  // Calculate consecutive days backward starting from today (or yesterday if today isn't ended yet)
  let currentStreak = 0;
  if (habits.length > 0) {
    const today = new Date();
    // Check back up to 30 days
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];

      // Check if ALL habits were completed on day dStr, or at least 1 habit completed if user has habits
      const anyCompleted = habits.some((h) => h.logs && h.logs[dStr]);
      if (anyCompleted) {
        currentStreak++;
      } else {
        // If today has 0 completed, we don't break streak if yesterday was completed
        if (i === 0) continue; 
        break;
      }
    }
  }

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-icon-wrapper stat-icon-primary">
          <TrendingUp size={20} />
        </div>
        <div className="stat-content">
          <span className="stat-label">Weekly Progress</span>
          <span className="stat-value">{weeklyProgressPct}%</span>
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{ transform: `scaleX(${weeklyProgressPct / 100})` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon-wrapper stat-icon-success">
          <CheckCircle2 size={20} />
        </div>
        <div className="stat-content">
          <span className="stat-label">Completed Today</span>
          <span className="stat-value">
            {completedTodayCount} <span className="stat-total">/ {totalHabits}</span>
          </span>
          <span className="stat-subtext">
            {totalHabits > 0 && completedTodayCount === totalHabits
              ? 'All done for today! 🎉'
              : `${totalHabits - completedTodayCount} habits remaining`}
          </span>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon-wrapper stat-icon-warning">
          <Zap size={20} />
        </div>
        <div className="stat-content">
          <span className="stat-label">Current Streak</span>
          <span className="stat-value">{currentStreak} <span className="stat-unit">days</span></span>
          <span className="stat-subtext">Keep the momentum going! 🔥</span>
        </div>
      </div>
    </div>
  );
}
