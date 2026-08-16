import React from 'react';
import RemindersTimeline from '../components/RemindersTimeline';

export default function RemindersPage({
  habits,
  todayStr,
  onToggleHabit,
  onOpenAddModal,
}) {
  return (
    <div className="reminders-page-wrapper">
      <RemindersTimeline
        habits={habits}
        todayStr={todayStr}
        onToggleHabit={onToggleHabit}
        onOpenAddModal={onOpenAddModal}
      />
    </div>
  );
}
