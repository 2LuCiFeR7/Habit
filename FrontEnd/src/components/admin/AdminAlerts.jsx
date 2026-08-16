import React from 'react';
import { AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';

export default function AdminAlerts({ users, stats }) {
  if (!users || users.length === 0) return null;

  const highRiskCount = users.filter((u) => u.risk_level === 'HIGH').length;
  const zeroHabitCount = users.filter((u) => u.total_today > 0 && u.completed_today === 0).length;
  const perfectCount = users.filter((u) => u.total_today > 0 && u.completed_today === u.total_today).length;

  return (
    <div className="admin-alerts-grid">
      {highRiskCount > 0 && (
        <div className="admin-alert-pill alert-danger">
          <AlertCircle size={16} />
          <span>
            <strong>{highRiskCount} user{highRiskCount > 1 ? 's' : ''}</strong> marked High Risk (multiple missed habits).
          </span>
        </div>
      )}

      {zeroHabitCount > 0 && (
        <div className="admin-alert-pill alert-warning">
          <AlertCircle size={16} />
          <span>
            <strong>{zeroHabitCount} user{zeroHabitCount > 1 ? 's' : ''}</strong> haven't completed any habits yet today.
          </span>
        </div>
      )}

      {perfectCount > 0 && (
        <div className="admin-alert-pill alert-success">
          <CheckCircle2 size={16} />
          <span>
            <strong>{perfectCount} user{perfectCount > 1 ? 's' : ''}</strong> achieved a 100% perfect day! 🎉
          </span>
        </div>
      )}
    </div>
  );
}
