import React, { useState } from 'react';
import { Plus } from 'lucide-react';

export default function AddHabitForm({ onAddHabit }) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a habit name.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await onAddHabit(trimmed);
      setName('');
    } catch (err) {
      setError(err.response?.data?.name?.[0] || 'Failed to create habit.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-habit-card">
      <form onSubmit={handleSubmit} className="add-habit-form">
        <div className="input-group">
          <input
            type="text"
            className="input add-habit-input"
            placeholder="e.g. Drink Water, Read 10 Pages, Meditate..."
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            disabled={loading}
          />
          <button
            type="submit"
            className="btn btn-primary btn-add-habit"
            disabled={loading || !name.trim()}
          >
            <Plus size={18} />
            <span>{loading ? 'Adding...' : 'Add Habit'}</span>
          </button>
        </div>
        {error && <p className="form-error">{error}</p>}
      </form>
    </div>
  );
}
