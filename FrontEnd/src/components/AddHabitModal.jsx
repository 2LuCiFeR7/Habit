import React, { useState } from 'react';
import { X, Plus, Bell, Sparkles } from 'lucide-react';

const ICON_PRESETS = ['💧', '📖', '🏃', '🧘', '⚡', '🎯', '🥗', '💤', '☕', '🎨', '🌿', '🚴'];

export default function AddHabitModal({ isOpen, onClose, onAddHabit }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('💧');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a habit name.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await onAddHabit({
        name: trimmedName,
        description: description.trim(),
        icon: icon || '💧',
        reminder_enabled: reminderEnabled,
        reminder_time: reminderEnabled ? reminderTime : null,
      });
      // Reset form
      setName('');
      setDescription('');
      setIcon('💧');
      setReminderEnabled(false);
      setReminderTime('09:00');
      onClose();
    } catch (err) {
      setError(err.response?.data?.name?.[0] || 'Failed to create habit.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex-align-gap">
            <div className="modal-header-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="modal-title">Create New Habit</h3>
              <p className="modal-subtitle">Start small and build daily consistency</p>
            </div>
          </div>
          <button onClick={onClose} className="btn-close">
            <X size={18} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Icon Picker */}
          <div className="form-group">
            <label className="form-label">Choose an Icon</label>
            <div className="icon-grid">
              {ICON_PRESETS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`icon-choice-btn ${icon === ic ? 'selected' : ''}`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          {/* Habit Name */}
          <div className="form-group">
            <label className="form-label" htmlFor="habit-name">Habit Name *</label>
            <input
              id="habit-name"
              type="text"
              className="input"
              placeholder="e.g. Drink Water, Read 10 Pages, Meditate..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              autoFocus
              required
            />
          </div>

          {/* Habit Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="habit-desc">Description (Optional)</label>
            <input
              id="habit-desc"
              type="text"
              className="input"
              placeholder="e.g. 8 glasses throughout the day"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Reminder Toggle */}
          <div className="reminder-toggle-card">
            <div className="reminder-toggle-header">
              <div className="flex-align-gap">
                <Bell size={18} className="text-primary" />
                <div>
                  <span className="reminder-toggle-label">Daily Reminder</span>
                  <span className="reminder-toggle-sublabel">Get an alert when this habit is due</span>
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                />
                <span className="slider round"></span>
              </label>
            </div>

            {reminderEnabled && (
              <div className="reminder-time-input-row">
                <label className="form-label" htmlFor="reminder-time">Reminder Time</label>
                <input
                  id="reminder-time"
                  type="time"
                  className="input time-picker-input"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn btn-secondary" disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || !name.trim()}>
              <Plus size={18} />
              <span>{loading ? 'Creating...' : 'Create Habit'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
