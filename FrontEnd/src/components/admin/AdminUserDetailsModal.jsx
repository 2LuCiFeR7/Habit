import React from 'react';
import { X, Flame, CheckCircle2, AlertTriangle, Clock, Calendar, Mail, User } from 'lucide-react';

export default function AdminUserDetailsModal({ userDetail, onClose }) {
  if (!userDetail) return null;

  const stats = userDetail.stats || {};
  const habits = userDetail.habits || [];
  const weeklyActivity = userDetail.weekly_activity || [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex-align-gap">
            <div className="user-avatar-circle-lg">
              {userDetail.username.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="modal-title">{userDetail.name}</h3>
              <p className="modal-subtitle">@{userDetail.username} • Joined {userDetail.date_joined}</p>
            </div>
          </div>
          <button onClick={onClose} className="btn-close">
            <X size={18} />
          </button>
        </div>

        <div className="admin-user-detail-body">
          {/* Quick Stat Tiles */}
          <div className="detail-stat-tiles">
            <div className="detail-tile">
              <span className="detail-tile-label">Today's Progress</span>
              <span className="detail-tile-value">
                {stats.completed_today} / {stats.total_today}
              </span>
              <span className="detail-tile-sub">({stats.completion_percentage}%)</span>
            </div>

            <div className="detail-tile">
              <span className="detail-tile-label">Current Streak</span>
              <span className="detail-tile-value text-warning">
                🔥 {stats.streak} days
              </span>
              <span className="detail-tile-sub">Consecutive</span>
            </div>

            <div className="detail-tile">
              <span className="detail-tile-label">Risk Level</span>
              <span className={`detail-tile-value ${stats.risk_level === 'HIGH' ? 'text-danger' : (stats.risk_level === 'MEDIUM' ? 'text-warning' : 'text-success')}`}>
                {stats.risk_level}
              </span>
              <span className="detail-tile-sub">{stats.missed_habits} missed today</span>
            </div>

            <div className="detail-tile">
              <span className="detail-tile-label">Last Active</span>
              <span className="detail-tile-value text-sm">
                {userDetail.last_login}
              </span>
              <span className="detail-tile-sub">Session record</span>
            </div>
          </div>

          {/* Weekly Activity Grid */}
          <div className="detail-section">
            <h4 className="detail-section-title">Weekly Activity (Current Week)</h4>
            <div className="weekly-activity-row">
              {weeklyActivity.map((d) => {
                const isComplete = d.status === 'completed';
                const isPartial = d.status === 'partial';
                const isPast = d.is_past_or_today;

                return (
                  <div
                    key={d.date}
                    className={`weekly-day-box ${d.is_today ? 'day-today' : ''} ${
                      isComplete ? 'day-complete' : (isPartial ? 'day-partial' : (isPast ? 'day-incomplete' : 'day-future'))
                    }`}
                  >
                    <span className="weekly-day-name">{d.day}</span>
                    <span className="weekly-day-num">{d.day_num}</span>
                    <span className="weekly-day-icon">
                      {isComplete && '✓'}
                      {isPartial && '◐'}
                      {d.status === 'incomplete' && '○'}
                      {d.status === 'future' && '–'}
                    </span>
                    <span className="weekly-day-count">
                      {d.completed_count}/{d.total_habits}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* User's Habits List */}
          <div className="detail-section">
            <h4 className="detail-section-title">Active Habits ({habits.length})</h4>
            {habits.length === 0 ? (
              <p className="text-muted text-sm">User has not created any habits yet.</p>
            ) : (
              <div className="detail-habits-list">
                {habits.map((h) => (
                  <div key={h.id} className="detail-habit-item">
                    <div className="flex-align-gap">
                      <span className="detail-habit-icon">{h.icon || '💧'}</span>
                      <div>
                        <span className="detail-habit-name">{h.name}</span>
                        {h.description && (
                          <span className="detail-habit-desc">{h.description}</span>
                        )}
                      </div>
                    </div>

                    <div className="detail-habit-meta">
                      {h.reminder_enabled && h.reminder_time && (
                        <span className="badge-reminder">
                          <Clock size={12} /> {h.reminder_time}
                        </span>
                      )}
                      <span className={`badge-today-status ${h.today_done ? 'badge-success' : 'badge-pending'}`}>
                        {h.today_done ? '✓ Done Today' : 'Pending'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
