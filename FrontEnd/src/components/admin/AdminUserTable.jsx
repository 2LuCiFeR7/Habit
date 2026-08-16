import React from 'react';
import { Eye, Flame, AlertCircle } from 'lucide-react';

export default function AdminUserTable({ users, onSelectUser }) {
  if (!users || users.length === 0) {
    return (
      <div className="empty-admin-table">
        <p>No users found matching the selected filter.</p>
      </div>
    );
  }

  const getRiskBadge = (level) => {
    switch (level) {
      case 'HIGH':
        return <span className="risk-badge risk-high">🔴 High Risk</span>;
      case 'MEDIUM':
        return <span className="risk-badge risk-medium">🟡 Medium Risk</span>;
      case 'LOW':
      default:
        return <span className="risk-badge risk-low">🟢 Low Risk</span>;
    }
  };

  return (
    <div className="table-responsive-container">
      <table className="admin-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Today's Progress</th>
            <th>Current Streak</th>
            <th>Missed Habits</th>
            <th>Risk Level</th>
            <th>Last Active</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => {
            const pct = u.completion_percentage || 0;
            return (
              <tr key={u.id} className="admin-user-row" onClick={() => onSelectUser(u.id)}>
                <td className="admin-user-cell">
                  <div className="admin-user-avatar-wrap">
                    <div className="user-avatar-circle">
                      {u.username.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <span className="admin-user-name">{u.name}</span>
                      <span className="admin-user-email">{u.email}</span>
                    </div>
                  </div>
                </td>

                <td>
                  <div className="progress-mini-wrapper">
                    <div className="flex-between">
                      <span className="progress-mini-text">
                        {u.completed_today} / {u.total_today}
                      </span>
                      <span className="progress-mini-pct">{pct}%</span>
                    </div>
                    <div className="progress-mini-bar">
                      <div
                        className="progress-mini-fill"
                        style={{ transform: `scaleX(${pct / 100})` }}
                      ></div>
                    </div>
                  </div>
                </td>

                <td>
                  <div className="streak-cell-wrap">
                    <Flame size={14} className="text-warning" />
                    <span>{u.streak} days</span>
                  </div>
                </td>

                <td>
                  <span className={`missed-count ${u.missed_habits > 0 ? 'text-danger font-bold' : 'text-muted'}`}>
                    {u.missed_habits}
                  </span>
                </td>

                <td>{getRiskBadge(u.risk_level)}</td>

                <td className="text-muted text-sm">{u.last_active}</td>

                <td>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectUser(u.id);
                    }}
                    className="btn btn-sm btn-secondary"
                  >
                    <Eye size={14} />
                    <span>Inspect</span>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
