import React from 'react';
import HabitRow from './HabitRow';
import { Target } from 'lucide-react';

export default function HabitTable({
  habits,
  weekDates,
  todayStr,
  onToggle,
  onDelete,
}) {
  if (!habits || habits.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon-wrapper">
          <Target size={40} className="empty-icon" />
        </div>
        <h3 className="empty-title">No habits yet</h3>
        <p className="empty-description">
          Add your first habit above to start tracking your daily progress!
        </p>
      </div>
    );
  }

  return (
    <div className="table-responsive-container">
      <table className="habit-table">
        <thead>
          <tr>
            <th className="th-habit-name">Habit</th>
            {weekDates.map((d) => {
              const isToday = d.dateStr === todayStr;
              return (
                <th
                  key={d.dateStr}
                  className={`th-day ${isToday ? 'th-today' : ''}`}
                >
                  <div className="day-header-content">
                    <span className="day-name">{d.dayShort}</span>
                    <span className="day-number">{d.dayNum}</span>
                    {isToday && <span className="today-badge">Today</span>}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {habits.map((habit) => (
            <HabitRow
              key={habit.id}
              habit={habit}
              weekDates={weekDates}
              todayStr={todayStr}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
