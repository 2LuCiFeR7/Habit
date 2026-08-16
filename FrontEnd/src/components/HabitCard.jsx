import React, { useState } from 'react';
import { Check, Flame, Bell, Trash2, Clock } from 'lucide-react';

export default function HabitCard({
  habit,
  todayStr,
  onToggle,
  onDelete,
}) {
  const [animating, setAnimating] = useState(false);
  const isDone = !!(habit.logs && habit.logs[todayStr]);

  // Calculate habit specific streak
  let streak = 0;
  if (habit.logs) {
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      if (habit.logs[dStr]) {
        streak++;
      } else {
        if (i === 0) continue;
        break;
      }
    }
  }

  const handleToggleClick = () => {
    setAnimating(true);
    setTimeout(() => setAnimating(false), 400);
    onToggle(habit.id, todayStr);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${habit.name}"?`)) {
      onDelete(habit.id);
    }
  };

  return (
    <div className={`habit-card ${isDone ? 'habit-card-completed' : ''}`}>
      <div className="habit-card-body">
        <div className="habit-card-header">
          <div className="habit-icon-badge">{habit.icon || '💧'}</div>
          <div className="habit-card-titles">
            <h3 className="habit-title">{habit.name}</h3>
            {habit.description && (
              <p className="habit-desc">{habit.description}</p>
            )}
          </div>
        </div>

        <div className="habit-card-meta">
          {streak > 0 ? (
            <span className="meta-badge streak-badge-sm">
              <Flame size={13} className="text-warning" />
              <span>{streak} day streak</span>
            </span>
          ) : (
            <span className="meta-badge streak-zero-sm">
              <Flame size={13} />
              <span>0 days</span>
            </span>
          )}

          {habit.reminder_enabled && habit.reminder_time && (
            <span className="meta-badge reminder-badge-sm">
              <Clock size={13} />
              <span>{habit.reminder_time}</span>
            </span>
          )}
        </div>
      </div>

      <div className="habit-card-footer">
        <button
          onClick={handleDelete}
          className="btn-icon-del"
          title="Delete habit"
        >
          <Trash2 size={15} />
        </button>

        <button
          onClick={handleToggleClick}
          className={`btn-complete-toggle ${isDone ? 'is-done' : 'is-pending'} ${
            animating ? 'celebrate-pop' : ''
          }`}
        >
          {isDone ? (
            <>
              <Check size={16} className="check-stroke" />
              <span>Done</span>
            </>
          ) : (
            <>
              <span className="circle-dot">○</span>
              <span>Complete</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
