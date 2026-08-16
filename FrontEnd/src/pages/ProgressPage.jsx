import React from 'react';
import WeekSelector from '../components/WeekSelector';
import HabitTable from '../components/HabitTable';
import Stats from '../components/Stats';
import { Sparkles, Calendar } from 'lucide-react';

export default function ProgressPage({
  habits,
  weekDates,
  todayStr,
  onPrevWeek,
  onNextWeek,
  onToday,
  isCurrentWeek,
  onToggleHabit,
  onDeleteHabit,
  loading,
}) {
  return (
    <div className="progress-page-wrapper">
      <div className="page-header-row">
        <div>
          <h1 className="page-main-title">Weekly Progress & Analytics</h1>
          <p className="page-main-subtitle">
            Inspect your consistency matrix across days and weeks
          </p>
        </div>
      </div>

      <Stats habits={habits} weekDates={weekDates} todayStr={todayStr} />

      <div className="main-card mt-6">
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
            <p>Loading week data...</p>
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
      </div>
    </div>
  );
}
