import React from 'react';
import { Flame, LogOut, User, Sun, Moon, ShieldCheck } from 'lucide-react';
import NotificationCenter from './NotificationCenter';

export default function Navbar({
  user,
  activeTab,
  onTabChange,
  habits,
  todayStr,
  onToggleHabit,
  onLogout,
  theme,
  onToggleTheme,
}) {
  const isStaff = !!(user?.is_staff || user?.is_superuser);

  // Calculate missed reminders count for badge
  const now = new Date();
  const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const missedCount = habits.filter(
    (h) => !h.logs?.[todayStr] && h.reminder_enabled && h.reminder_time && h.reminder_time <= currentTimeStr
  ).length;

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* Brand */}
        <div className="navbar-brand" onClick={() => onTabChange('dashboard')} role="button" tabIndex={0}>
          <div className="logo-icon">
            <Flame size={22} className="flame-icon" />
          </div>
          <div className="brand-titles">
            <span className="brand-name">HabitFlow</span>
            <span className="brand-tagline">Small habits. Better days.</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="navbar-nav">
          <button
            onClick={() => onTabChange('dashboard')}
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          >
            Dashboard
          </button>
          <button
            onClick={() => onTabChange('my-habits')}
            className={`nav-tab ${activeTab === 'my-habits' ? 'active' : ''}`}
          >
            My Habits
          </button>
          <button
            onClick={() => onTabChange('reminders')}
            className={`nav-tab ${activeTab === 'reminders' ? 'active' : ''}`}
          >
            <span>Reminders</span>
            {missedCount > 0 && <span className="tab-pill-badge">{missedCount}</span>}
          </button>
          <button
            onClick={() => onTabChange('progress')}
            className={`nav-tab ${activeTab === 'progress' ? 'active' : ''}`}
          >
            Progress
          </button>

          {isStaff && (
            <button
              onClick={() => onTabChange('admin')}
              className={`nav-tab nav-tab-admin ${activeTab === 'admin' ? 'active' : ''}`}
            >
              <ShieldCheck size={15} />
              <span>Accountability Center</span>
            </button>
          )}
        </nav>

        {/* Right Actions */}
        <div className="navbar-user">
          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="btn-icon"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun size={18} className="text-warning" /> : <Moon size={18} />}
          </button>

          {/* Notifications Center Bell */}
          <NotificationCenter
            habits={habits}
            todayStr={todayStr}
            onNavigateToReminders={() => onTabChange('reminders')}
            onToggleHabit={onToggleHabit}
          />

          {/* User Badge */}
          <div className="user-badge" title={`Signed in as ${user?.username}`}>
            <div className="user-avatar-dot">
              {user?.username ? user.username.substring(0, 2).toUpperCase() : 'U'}
            </div>
            <span className="user-name-text">{user?.username || 'User'}</span>
            {isStaff && <span className="admin-chip">Admin</span>}
          </div>

          {/* Logout */}
          <button onClick={onLogout} className="btn btn-logout" title="Log Out">
            <LogOut size={16} />
            <span className="logout-text">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
