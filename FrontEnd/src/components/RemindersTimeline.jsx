import React from 'react';
import { Bell, Clock, CheckCircle2, AlertTriangle, Check, Plus } from 'lucide-react';

export default function RemindersTimeline({
  habits,
  todayStr,
  onToggleHabit,
  onOpenAddModal,
}) {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinutes = now.getMinutes();
  const currentTimeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}`;

  // Filter habits that have reminder enabled
  const reminderHabits = habits.filter((h) => h.reminder_enabled && h.reminder_time);

  // Sort by reminder time
  reminderHabits.sort((a, b) => a.reminder_time.localeCompare(b.reminder_time));

  const formatTimeDisplay = (time24) => {
    if (!time24) return '';
    const [h, m] = time24.split(':');
    const hour = parseInt(h, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${m} ${ampm}`;
  };

  const getReminderStatus = (habit) => {
    const isDone = !!(habit.logs && habit.logs[todayStr]);
    if (isDone) return 'completed';
    if (habit.reminder_time <= currentTimeStr) return 'missed';
    return 'upcoming';
  };

  return (
    <div className="reminders-timeline-container">
      <div className="reminders-header">
        <div>
          <h1 className="page-main-title">Today's Reminders</h1>
          <p className="page-main-subtitle">
            Stay on schedule with smart time-based accountability
          </p>
        </div>

        <button onClick={onOpenAddModal} className="btn btn-primary">
          <Plus size={16} />
          <span>New Reminder</span>
        </button>
      </div>

      {reminderHabits.length === 0 ? (
        <div className="empty-reminders-card">
          <div className="empty-reminders-icon">
            <CheckCircle2 size={48} className="text-success" />
          </div>
          <h3 className="empty-title">You're all caught up!</h3>
          <p className="empty-subtitle">
            No reminders scheduled for today. Enable reminders on your habits to stay accountable!
          </p>
        </div>
      ) : (
        <div className="timeline-wrapper">
          <div className="timeline-line"></div>
          <div className="timeline-items">
            {reminderHabits.map((habit) => {
              const status = getReminderStatus(habit);
              const isDone = status === 'completed';

              return (
                <div
                  key={habit.id}
                  className={`timeline-item timeline-item-${status}`}
                >
                  <div className="timeline-node">
                    {status === 'completed' && <Check size={14} className="node-icon-check" />}
                    {status === 'missed' && <AlertTriangle size={14} className="node-icon-missed" />}
                    {status === 'upcoming' && <Clock size={14} className="node-icon-upcoming" />}
                  </div>

                  <div className="timeline-content-card">
                    <div className="timeline-time-col">
                      <span className="timeline-time-text">
                        {formatTimeDisplay(habit.reminder_time)}
                      </span>
                      <span className={`status-pill status-pill-${status}`}>
                        {status === 'completed' && '✓ Completed'}
                        {status === 'missed' && '⚠ Missed'}
                        {status === 'upcoming' && '🔔 Upcoming'}
                      </span>
                    </div>

                    <div className="timeline-habit-col">
                      <div className="flex-align-gap">
                        <span className="timeline-habit-icon">{habit.icon || '💧'}</span>
                        <div>
                          <h4 className="timeline-habit-title">{habit.name}</h4>
                          {habit.description && (
                            <p className="timeline-habit-desc">{habit.description}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="timeline-action-col">
                      <button
                        onClick={() => onToggleHabit(habit.id, todayStr)}
                        className={`btn btn-sm ${
                          isDone ? 'btn-secondary' : (status === 'missed' ? 'btn-warning-action' : 'btn-primary')
                        }`}
                      >
                        {isDone ? 'Mark Pending' : (status === 'missed' ? 'Complete Now' : 'Mark Done')}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
