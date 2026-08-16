import React, { useState, useRef, useEffect } from 'react';
import { Bell, AlertTriangle, CheckCircle, Clock, X } from 'lucide-react';

export default function NotificationCenter({ habits, onNavigateToReminders, onToggleHabit, todayStr }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute notifications from habits
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinutes = now.getMinutes();
  const currentTimeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}`;

  const missedHabits = [];
  const upcomingHabits = [];
  let completedCount = 0;

  habits.forEach((h) => {
    const isDone = !!(h.logs && h.logs[todayStr]);
    if (isDone) {
      completedCount++;
    } else if (h.reminder_enabled && h.reminder_time) {
      if (h.reminder_time <= currentTimeStr) {
        missedHabits.push(h);
      } else {
        upcomingHabits.push(h);
      }
    }
  });

  const totalIncomplete = habits.length - completedCount;
  const badgeCount = missedHabits.length + (totalIncomplete > 0 && currentHour >= 18 ? 1 : 0);

  return (
    <div className="notification-center-wrapper" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn-icon-badge"
        title="Notifications & Reminders"
      >
        <Bell size={18} />
        {badgeCount > 0 && <span className="notification-dot">{badgeCount}</span>}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-dropdown-header">
            <div className="flex-align-gap">
              <Bell size={16} className="text-primary" />
              <h4 className="notification-dropdown-title">Daily Accountability</h4>
            </div>
            <button onClick={() => setIsOpen(false)} className="btn-close-sm">
              <X size={14} />
            </button>
          </div>

          <div className="notification-list">
            {/* Missed reminders alert */}
            {missedHabits.map((h) => (
              <div key={h.id} className="notification-item notification-warning">
                <div className="notification-icon">
                  <AlertTriangle size={16} />
                </div>
                <div className="notification-content">
                  <p className="notification-text">
                    You missed your <strong>"{h.name}"</strong> reminder ({h.reminder_time}).
                  </p>
                  <button
                    onClick={() => {
                      onToggleHabit(h.id, todayStr);
                      setIsOpen(false);
                    }}
                    className="notification-action-btn"
                  >
                    Complete it now →
                  </button>
                </div>
              </div>
            ))}

            {/* Incomplete habits alert near evening */}
            {totalIncomplete > 0 && (
              <div className="notification-item notification-info">
                <div className="notification-icon">
                  <Clock size={16} />
                </div>
                <div className="notification-content">
                  <p className="notification-text">
                    <strong>{totalIncomplete} habit{totalIncomplete > 1 ? 's' : ''}</strong> still need attention today.
                  </p>
                  <span className="notification-subtext">You still have time to make today count!</span>
                </div>
              </div>
            )}

            {/* Perfect Day Alert */}
            {habits.length > 0 && totalIncomplete === 0 && (
              <div className="notification-item notification-success">
                <div className="notification-icon">
                  <CheckCircle size={16} />
                </div>
                <div className="notification-content">
                  <p className="notification-text">
                    <strong>All habits completed! 🎉</strong>
                  </p>
                  <span className="notification-subtext">Your streak is safe and glowing.</span>
                </div>
              </div>
            )}

            {habits.length === 0 && (
              <div className="notification-empty">
                <p>No active reminders for today.</p>
              </div>
            )}
          </div>

          <div className="notification-footer">
            <button
              onClick={() => {
                setIsOpen(false);
                onNavigateToReminders();
              }}
              className="btn-link-sm"
            >
              View Full Reminders Timeline →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
