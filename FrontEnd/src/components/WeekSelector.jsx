import React from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

export default function WeekSelector({
  weekDates,
  onPrevWeek,
  onNextWeek,
  onToday,
  isCurrentWeek,
}) {
  if (!weekDates || weekDates.length === 0) return null;

  const startDate = weekDates[0].dateObj;
  const endDate = weekDates[6].dateObj;

  const formatRange = (start, end) => {
    const startMonth = start.toLocaleDateString('en-US', { month: 'short' });
    const startDay = start.getDate();
    const endMonth = end.toLocaleDateString('en-US', { month: 'short' });
    const endDay = end.getDate();
    const year = end.getFullYear();

    if (startMonth === endMonth) {
      return `${startMonth} ${startDay} – ${endDay}, ${year}`;
    }
    return `${startMonth} ${startDay} – ${endMonth} ${endDay}, ${year}`;
  };

  return (
    <div className="week-selector">
      <div className="week-selector-info">
        <Calendar size={18} className="calendar-icon" />
        <h2 className="week-range-title">{formatRange(startDate, endDate)}</h2>
      </div>

      <div className="week-selector-controls">
        <button
          onClick={onToday}
          className={`btn btn-secondary btn-today ${isCurrentWeek ? 'btn-today-active' : ''}`}
        >
          Today
        </button>

        <div className="nav-button-group">
          <button
            onClick={onPrevWeek}
            className="btn btn-icon"
            title="Previous Week"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={onNextWeek}
            className="btn btn-icon"
            title="Next Week"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
