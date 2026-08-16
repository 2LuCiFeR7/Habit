import React from 'react';
import { Plus, Sparkles, CheckCircle2 } from 'lucide-react';
import HabitCard from './HabitCard';

export default function TodayHabitsSection({
  habits,
  todayStr,
  onToggle,
  onDelete,
  onOpenAddModal,
}) {
  return (
    <div className="today-habits-section">
      <div className="section-header-row">
        <div>
          <h2 className="section-title">Today's Habits</h2>
          <p className="section-subtitle">Track your daily focus and stay accountable</p>
        </div>

        <button onClick={onOpenAddModal} className="btn btn-primary btn-sm-action">
          <Plus size={16} />
          <span>New Habit</span>
        </button>
      </div>

      {habits.length === 0 ? (
        <div className="empty-habits-card">
          <div className="empty-habits-icon">🌱</div>
          <h3 className="empty-habits-title">No habits yet</h3>
          <p className="empty-habits-subtitle">
            Start with one small habit today. Consistency builds greatness!
          </p>
          <button onClick={onOpenAddModal} className="btn btn-primary btn-mt">
            <Plus size={16} />
            <span>Add Your First Habit</span>
          </button>
        </div>
      ) : (
        <div className="habits-cards-grid">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              todayStr={todayStr}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
