import React from 'react';
import { Plus, Flame, Clock, Trash2, Sparkles, CheckCircle2 } from 'lucide-react';

export default function MyHabitsPage({
  habits,
  todayStr,
  onToggleHabit,
  onDeleteHabit,
  onOpenAddModal,
}) {
  return (
    <div className="my-habits-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-main-title">My Habits</h1>
          <p className="page-main-subtitle">
            Manage your daily routines, reminders, and target goals
          </p>
        </div>

        <button onClick={onOpenAddModal} className="btn btn-primary">
          <Plus size={16} />
          <span>New Habit</span>
        </button>
      </div>

      {habits.length === 0 ? (
        <div className="empty-habits-card">
          <div className="empty-habits-icon">🌱</div>
          <h3 className="empty-habits-title">No habits created yet</h3>
          <p className="empty-habits-subtitle">
            Create your first habit to start building positive daily routines.
          </p>
          <button onClick={onOpenAddModal} className="btn btn-primary btn-mt">
            <Plus size={16} />
            <span>Create First Habit</span>
          </button>
        </div>
      ) : (
        <div className="my-habits-grid">
          {habits.map((habit) => {
            const isDoneToday = !!(habit.logs && habit.logs[todayStr]);

            // Calculate streak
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

            return (
              <div key={habit.id} className="my-habit-detail-card">
                <div className="my-habit-card-top">
                  <div className="habit-icon-lg">{habit.icon || '💧'}</div>
                  <div className="my-habit-card-info">
                    <h3 className="my-habit-title">{habit.name}</h3>
                    {habit.description && (
                      <p className="my-habit-desc">{habit.description}</p>
                    )}
                  </div>
                </div>

                <div className="my-habit-meta-row">
                  <div className="meta-badge-box">
                    <span className="meta-box-label">Streak</span>
                    <span className="meta-box-val text-warning">
                      🔥 {streak} days
                    </span>
                  </div>

                  <div className="meta-badge-box">
                    <span className="meta-box-label">Daily Reminder</span>
                    <span className="meta-box-val">
                      {habit.reminder_enabled && habit.reminder_time ? (
                        <>🔔 {habit.reminder_time}</>
                      ) : (
                        <span className="text-muted">Off</span>
                      )}
                    </span>
                  </div>

                  <div className="meta-badge-box">
                    <span className="meta-box-label">Status Today</span>
                    <span className={`meta-box-val ${isDoneToday ? 'text-success' : 'text-muted'}`}>
                      {isDoneToday ? '✓ Done' : 'Pending'}
                    </span>
                  </div>
                </div>

                <div className="my-habit-card-actions">
                  <button
                    onClick={() => onToggleHabit(habit.id, todayStr)}
                    className={`btn btn-sm ${isDoneToday ? 'btn-secondary' : 'btn-primary'}`}
                  >
                    {isDoneToday ? 'Mark Incomplete' : '✓ Mark Complete Today'}
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to delete "${habit.name}"?`)) {
                        onDeleteHabit(habit.id);
                      }
                    }}
                    className="btn btn-sm btn-icon-del"
                    title="Delete Habit"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
