import React from 'react';
import TodayProgressCard from '../components/TodayProgressCard';
import TodayHabitsSection from '../components/TodayHabitsSection';
import WeekSelector from '../components/WeekSelector';
import HabitTable from '../components/HabitTable';
import { Calendar, Sparkles } from 'lucide-react';

export default function Dashboard({
  user,
  habits,
  weekDates,
  todayStr,
  currentStreak,
  onToggleHabit,
  onDeleteHabit,
  onOpenAddModal,
  onPrevWeek,
  onNextWeek,
  onToday,
  isCurrentWeek,
  loading,
}) {
  // Time-aware greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Formatted date string (e.g. "Friday, August 14, 2026")
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="dashboard-content-wrapper">
      {/* Welcome Banner */}
      <section className="welcome-banner">
        <div className="welcome-text-col">
          <h1 className="welcome-title">
            {getGreeting()}, <span className="user-highlight">{user?.username || 'Friend'}</span>! 👋
          </h1>
          <p className="welcome-subtitle">Let's make today count.</p>
        </div>
        <div className="today-date-badge">
          <Calendar size={16} className="text-primary" />
          <span>{todayFormatted}</span>
        </div>
      </section>

      {/* Today's Large Visual Progress Card */}
      <section className="dashboard-section">
        <TodayProgressCard
          habits={habits}
          todayStr={todayStr}
          currentStreak={currentStreak}
        />
      </section>

      {/* Today's Habits Cards Section */}
      <section className="dashboard-section">
        <TodayHabitsSection
          habits={habits}
          todayStr={todayStr}
          onToggle={onToggleHabit}
          onDelete={onDeleteHabit}
          onOpenAddModal={onOpenAddModal}
        />
      </section>

      {/* Weekly Tracker Matrix Preview */}
      <section className="dashboard-section main-card mt-4">
        <div className="card-header-bar">
          <div>
            <h3 className="card-heading">Weekly Matrix</h3>
            <p className="card-subheading">Track your consistency across every day of the week</p>
          </div>
        </div>

        <WeekSelector
          weekDates={weekDates}
          onPrevWeek={onPrevWeek}
          onNextWeek={onNextWeek}
          onToday={onToday}
          isCurrentWeek={isCurrentWeek}
        />

        <div className="divider" />

        {loading ? (
          <div className="loading-container">
            <div className="spinner-icon"></div>
            <p>Updating habits...</p>
          </div>
        ) : (
          <HabitTable
            habits={habits}
            weekDates={weekDates}
            todayStr={todayStr}
            onToggle={onToggleHabit}
            onDelete={onDeleteHabit}
          />
        )}
      </section>
    </div>
  );
}
