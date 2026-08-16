import React from 'react';
import { Users, UserCheck, AlertTriangle, Trophy, Clock } from 'lucide-react';

export default function AdminOverviewCards({ stats }) {
  if (!stats) return null;

  return (
    <div className="admin-stats-grid">
      <div className="admin-stat-card card-total-users">
        <div className="admin-stat-icon-wrap bg-primary-subtle text-primary">
          <Users size={22} />
        </div>
        <div className="admin-stat-info">
          <span className="admin-stat-label">Total Users</span>
          <span className="admin-stat-value">{stats.total_users || 0}</span>
          <span className="admin-stat-caption">Registered accounts</span>
        </div>
      </div>

      <div className="admin-stat-card card-active-today">
        <div className="admin-stat-icon-wrap bg-info-subtle text-info">
          <UserCheck size={22} />
        </div>
        <div className="admin-stat-info">
          <span className="admin-stat-label">Active Today</span>
          <span className="admin-stat-value">{stats.active_today || 0}</span>
          <span className="admin-stat-caption">Logged in / habits recorded</span>
        </div>
      </div>

      <div className="admin-stat-card card-at-risk">
        <div className="admin-stat-icon-wrap bg-danger-subtle text-danger">
          <AlertTriangle size={22} />
        </div>
        <div className="admin-stat-info">
          <span className="admin-stat-label">At Risk</span>
          <span className="admin-stat-value text-danger">{stats.at_risk || 0}</span>
          <span className="admin-stat-caption">Need daily attention</span>
        </div>
      </div>

      <div className="admin-stat-card card-completed-all">
        <div className="admin-stat-icon-wrap bg-success-subtle text-success">
          <Trophy size={22} />
        </div>
        <div className="admin-stat-info">
          <span className="admin-stat-label">Completed All</span>
          <span className="admin-stat-value text-success">{stats.completed_all || 0}</span>
          <span className="admin-stat-caption">100% daily success</span>
        </div>
      </div>

      <div className="admin-stat-card card-missed-habits">
        <div className="admin-stat-icon-wrap bg-warning-subtle text-warning">
          <Clock size={22} />
        </div>
        <div className="admin-stat-info">
          <span className="admin-stat-label">Missed Reminders</span>
          <span className="admin-stat-value text-warning">{stats.missed_habits || 0}</span>
          <span className="admin-stat-caption">Overdue today</span>
        </div>
      </div>
    </div>
  );
}
