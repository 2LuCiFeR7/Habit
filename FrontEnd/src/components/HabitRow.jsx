import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import HabitCell from './HabitCell';

export default function HabitRow({
  habit,
  weekDates,
  todayStr,
  onToggle,
  onDelete,
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = () => {
    if (window.confirm(`Are you sure you want to delete "${habit.name}"?`)) {
      setIsDeleting(true);
      onDelete(habit.id);
    }
  };

  return (
    <tr className={`habit-row ${isDeleting ? 'row-deleting' : ''}`}>
      <td className="habit-name-cell">
        <div className="habit-name-wrapper">
          <span className="habit-name-text" title={habit.name}>
            {habit.name}
          </span>
          <button
            onClick={handleDeleteClick}
            className="btn btn-delete"
            title="Delete habit"
            disabled={isDeleting}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </td>

      {weekDates.map((d) => {
        const isDone = habit.logs ? !!habit.logs[d.dateStr] : false;
        const isToday = d.dateStr === todayStr;

        return (
          <HabitCell
            key={d.dateStr}
            habitId={habit.id}
            dateStr={d.dateStr}
            isDone={isDone}
            isToday={isToday}
            onToggle={onToggle}
          />
        );
      })}
    </tr>
  );
}
