import React from 'react';
import { Target, Sparkles, CheckCircle2, Flame } from 'lucide-react';

export default function TodayProgressCard({ habits, todayStr, currentStreak }) {
  const total = habits.length;
  const completed = habits.filter((h) => h.logs && h.logs[todayStr]).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const remaining = total - completed;

  // Dynamic motivational quote
  let motivationalMessage = "Let's make today count.";
  if (total === 0) {
    motivationalMessage = "Create your first habit to start building your streak.";
  } else if (completed === total) {
    motivationalMessage = "Perfect day! 🎉 All habits completed!";
  } else if (remaining === 1) {
    motivationalMessage = "One more habit and you're on a perfect day!";
  } else if (percentage >= 50) {
    motivationalMessage = "You're doing great today! Keep the momentum going.";
  } else {
    const hour = new Date().getHours();
    if (hour >= 18) {
      motivationalMessage = "You still have time to complete your habits tonight.";
    } else {
      motivationalMessage = "Small habits lead to big results. Take it one step at a time.";
    }
  }

  return (
    <div className="today-progress-card">
      <div className="today-progress-top">
        <div className="today-progress-header">
          <span className="today-progress-tag">Today's Progress</span>
          <h2 className="today-progress-headline">{motivationalMessage}</h2>
        </div>

        {currentStreak > 0 && (
          <div className="streak-pill">
            <Flame size={18} className="flame-icon-glow" />
            <span>{currentStreak} Day Streak</span>
          </div>
        )}
      </div>

      <div className="today-progress-metrics">
        <div className="progress-fraction-box">
          <span className="progress-fraction-num">
            {completed} <span className="progress-fraction-denom">/ {total}</span>
          </span>
          <span className="progress-fraction-label">
            {total > 0 ? `${remaining} remaining` : 'No habits yet'}
          </span>
        </div>

        <div className="progress-bar-wrapper">
          <div className="progress-bar-track">
            <div
              className="progress-bar-animated-fill"
              style={{ transform: `scaleX(${percentage / 100})` }}
            ></div>
          </div>
          <span className="progress-pct-badge">{percentage}%</span>
        </div>
      </div>
    </div>
  );
}
