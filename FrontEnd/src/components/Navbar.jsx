import React from 'react';
import { Flame, LogOut, User } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <div className="logo-icon">
            <Flame className="flame-icon" size={24} />
          </div>
          <span className="brand-name">HabitFlow</span>
        </div>

        <div className="navbar-user">
          <div className="user-badge">
            <User size={16} />
            <span>{user?.username || 'User'}</span>
          </div>
          <button onClick={onLogout} className="btn btn-logout" title="Log Out">
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
