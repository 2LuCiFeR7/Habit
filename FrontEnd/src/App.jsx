import React, { useState, useEffect, useCallback } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MyHabitsPage from './pages/MyHabitsPage';
import RemindersPage from './pages/RemindersPage';
import ProgressPage from './pages/ProgressPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import Navbar from './components/Navbar';
import AddHabitModal from './components/AddHabitModal';
import { authService, habitService } from './services/api';
import './index.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [authView, setAuthView] = useState('login'); // 'login' | 'register'
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'my-habits' | 'reminders' | 'progress' | 'admin'
  const [theme, setTheme] = useState(() => localStorage.getItem('habitflow_theme') || 'light');
  const [initializing, setInitializing] = useState(true);

  // Habits State
  const [habits, setHabits] = useState([]);
  const [currentMonday, setCurrentMonday] = useState(() => getMonday(new Date()));
  const [loading, setLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Apply theme to root DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('habitflow_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Helper date functions
  function getMonday(d) {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(date.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  }

  const formatDateStr = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const todayObj = new Date();
  const todayStr = formatDateStr(todayObj);
  const thisMondayStr = formatDateStr(getMonday(todayObj));
  const currentMondayStr = formatDateStr(currentMonday);

  const generateWeekDates = (mondayObj) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(mondayObj);
      d.setDate(mondayObj.getDate() + i);
      dates.push({
        dateObj: d,
        dateStr: formatDateStr(d),
        dayShort: days[i],
        dayNum: d.getDate(),
      });
    }
    return dates;
  };

  const weekDates = generateWeekDates(currentMonday);

  // Fetch week habits data
  const fetchHabits = useCallback(async () => {
    if (!authService.getToken()) return;
    setLoading(true);
    try {
      const data = await habitService.getWeekHabits(currentMondayStr);
      setHabits(data);
    } catch (err) {
      console.error('Failed to load habits:', err);
    } finally {
      setLoading(false);
    }
  }, [currentMondayStr]);

  // Auth Initialization
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    const token = authService.getToken();
    if (currentUser && token) {
      setUser(currentUser);
    }
    setInitializing(false);
  }, []);

  useEffect(() => {
    if (user) {
      fetchHabits();
    }
  }, [user, fetchHabits]);

  // User Actions
  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setActiveTab('dashboard');
  };

  const handleRegisterSuccess = (userData) => {
    setUser(userData);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setHabits([]);
    setAuthView('login');
    setActiveTab('dashboard');
  };

  // Week Navigation
  const handlePrevWeek = () => {
    const prev = new Date(currentMonday);
    prev.setDate(prev.getDate() - 7);
    setCurrentMonday(prev);
  };

  const handleNextWeek = () => {
    const next = new Date(currentMonday);
    next.setDate(next.getDate() + 7);
    setCurrentMonday(next);
  };

  const handleToday = () => {
    setCurrentMonday(getMonday(new Date()));
  };

  // Habit Actions
  const handleAddHabit = async (habitData) => {
    await habitService.createHabit(habitData);
    const updated = await habitService.getWeekHabits(currentMondayStr);
    setHabits(updated);
  };

  const handleDeleteHabit = async (habitId) => {
    try {
      await habitService.deleteHabit(habitId);
      setHabits((prev) => prev.filter((h) => h.id !== habitId));
    } catch (err) {
      alert('Failed to delete habit.');
    }
  };

  // Toggle habit with optimistic UI update
  const handleToggleHabit = async (habitId, dateStr) => {
    let originalValue = false;

    // Optimistic state update
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === habitId) {
          originalValue = !!(h.logs && h.logs[dateStr]);
          return {
            ...h,
            logs: {
              ...h.logs,
              [dateStr]: !originalValue,
            },
          };
        }
        return h;
      })
    );

    try {
      const res = await habitService.toggleHabitLog(habitId, dateStr);
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id === habitId) {
            return {
              ...h,
              logs: {
                ...h.logs,
                [dateStr]: res.is_done,
              },
            };
          }
          return h;
        })
      );
    } catch (err) {
      // Revert on error
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id === habitId) {
            return {
              ...h,
              logs: {
                ...h.logs,
                [dateStr]: originalValue,
              },
            };
          }
          return h;
        })
      );
      alert('Network error: Could not update habit status.');
    }
  };

  // Compute Current Streak
  let currentStreak = 0;
  if (habits.length > 0) {
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dStr = formatDateStr(d);
      const anyDone = habits.some((h) => h.logs && h.logs[dStr]);
      if (anyDone) {
        currentStreak++;
      } else {
        if (i === 0) continue;
        break;
      }
    }
  }

  if (initializing) {
    return (
      <div className="app-loader">
        <div className="spinner-icon"></div>
      </div>
    );
  }

  if (!user) {
    return authView === 'login' ? (
      <Login
        onLoginSuccess={handleLoginSuccess}
        onSwitchToRegister={() => setAuthView('register')}
      />
    ) : (
      <Register
        onRegisterSuccess={handleRegisterSuccess}
        onSwitchToLogin={() => setAuthView('login')}
      />
    );
  }

  return (
    <div className="app-layout">
      <Navbar
        user={user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        habits={habits}
        todayStr={todayStr}
        onToggleHabit={handleToggleHabit}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="main-content-area">
        <div className="dashboard-container">
          {activeTab === 'dashboard' && (
            <Dashboard
              user={user}
              habits={habits}
              weekDates={weekDates}
              todayStr={todayStr}
              currentStreak={currentStreak}
              onToggleHabit={handleToggleHabit}
              onDeleteHabit={handleDeleteHabit}
              onOpenAddModal={() => setIsAddModalOpen(true)}
              onPrevWeek={handlePrevWeek}
              onNextWeek={handleNextWeek}
              onToday={handleToday}
              isCurrentWeek={currentMondayStr === thisMondayStr}
              loading={loading}
            />
          )}

          {activeTab === 'my-habits' && (
            <MyHabitsPage
              habits={habits}
              todayStr={todayStr}
              onToggleHabit={handleToggleHabit}
              onDeleteHabit={handleDeleteHabit}
              onOpenAddModal={() => setIsAddModalOpen(true)}
            />
          )}

          {activeTab === 'reminders' && (
            <RemindersPage
              habits={habits}
              todayStr={todayStr}
              onToggleHabit={handleToggleHabit}
              onOpenAddModal={() => setIsAddModalOpen(true)}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressPage
              habits={habits}
              weekDates={weekDates}
              todayStr={todayStr}
              onPrevWeek={handlePrevWeek}
              onNextWeek={handleNextWeek}
              onToday={handleToday}
              isCurrentWeek={currentMondayStr === thisMondayStr}
              onToggleHabit={handleToggleHabit}
              onDeleteHabit={handleDeleteHabit}
              loading={loading}
            />
          )}

          {activeTab === 'admin' && (user.is_staff || user.is_superuser) && (
            <AdminDashboardPage />
          )}
        </div>
      </main>

      {/* Add Habit Modal */}
      <AddHabitModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddHabit={handleAddHabit}
      />
    </div>
  );
}
