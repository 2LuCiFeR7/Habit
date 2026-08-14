import React, { useState } from 'react';
import { Check } from 'lucide-react';

export default function HabitCell({
  habitId,
  dateStr,
  isDone,
  isToday,
  onToggle,
}) {
  const [animating, setAnimating] = useState(false);

  const handleClick = async () => {
    setAnimating(true);
    setTimeout(() => setAnimating(false), 300);
    onToggle(habitId, dateStr);
  };

  return (
    <td className={`habit-cell-td ${isToday ? 'is-today-cell' : ''}`}>
      <button
        type="button"
        onClick={handleClick}
        className={`habit-cell-btn ${isDone ? 'completed' : 'incomplete'} ${
          animating ? 'pop-anim' : ''
        }`}
        title={`${isDone ? 'Mark incomplete' : 'Mark completed'} for ${dateStr}`}
      >
        {isDone ? (
          <Check size={18} className="check-icon" />
        ) : (
          <span className="circle-icon">○</span>
        )}
      </button>
    </td>
  );
}
