import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import Stats from '../components/Stats';
import WeekSelector from '../components/WeekSelector';
import AddHabitForm from '../components/AddHabitForm';
import HabitTable from '../components/HabitTable';
import { habitService } from '../services/api';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

export default function Dashboard({ user, onLogout }) {
  const [currentMonday, setCurrentMonday] = useState(() => getMonday(new Date()));
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Get Monday of a given Date object
  function getMonday(d) {
    const date = new Date(d);
    const day = date.getDay(); // 0 is Sun, 1 is Mon...
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(date.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  }

  // Format Date to YYYY-MM-DD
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

  // Generate 7 days for the selected week starting from currentMonday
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

  const fetchWeekData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await habitService.getWeekHabits(currentMondayStr);
      setHabits(data);
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Failed to fetch habit data. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [currentMondayStr]);

  useEffect(() => {
    fetchWeekData();
  }, [fetchWeekData]);

  // Week navigation
  const handlePrevWeek = () => {
    const prevMon = new Date(currentMonday);
    prevMon.setDate(prevMon.getDate() - 7);
    setCurrentMonday(prevMon);
  };

  const handleNextWeek = () => {
    const nextMon = new Date(currentMonday);
    nextMon.setDate(nextMon.getDate() + 7);
    setCurrentMonday(nextMon);
  };

  const handleToday = () => {
    setCurrentMonday(getMonday(new Date()));
  };

  // Add Habit
  const handleAddHabit = async (name) => {
    const newHabit = await habitService.createHabit(name);
    // Refresh week data to ensure correct structure with logs
    const weekData = await habitService.getWeekHabits(currentMondayStr);
    setHabits(weekData);
  };

  // Delete Habit
  const handleDeleteHabit = async (habitId) => {
    try {
      await habitService.deleteHabit(habitId);
      setHabits((prev) => prev.filter((h) => h.id !== habitId));
    } catch (err) {
      alert('Failed to delete habit. Please try again.');
    }
  };

  // Toggle completion with optimistic UI update
  const handleToggleHabit = async (habitId, dateStr) => {
    // 1. Save original state for revert
    let originalValue = false;

    // 2. Optimistic update
    setHabits((prevHabits) =>
      prevHabits.map((habit) => {
        if (habit.id === habitId) {
          originalValue = !!(habit.logs && habit.logs[dateStr]);
          return {
            ...habit,
            logs: {
              ...habit.logs,
              [dateStr]: !originalValue,
            },
          };
        }
        return habit;
      })
    );

    // 3. API Call
    try {
      const response = await habitService.toggleHabitLog(habitId, dateStr);
      // Ensure local state matches exact response from server
      setHabits((prevHabits) =>
        prevHabits.map((habit) => {
          if (habit.id === habitId) {
            return {
              ...habit,
              logs: {
                ...habit.logs,
                [dateStr]: response.is_done,
              },
            };
          }
          return habit;
        })
      );
    } catch (err) {
      // 4. Revert state on failure
      setHabits((prevHabits) =>
        prevHabits.map((habit) => {
          if (habit.id === habitId) {
            return {
              ...habit,
              logs: {
                ...habit.logs,
                [dateStr]: originalValue,
              },
            };
          }
          return habit;
        })
      );
      alert('Failed to update completion status. Connection error.');
    }
  };

  // Dynamic greeting based on current time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="dashboard-layout">
      <Navbar user={user} onLogout={onLogout} />

      <main className="dashboard-content">
        <div className="dashboard-container">
          {/* Welcome Banner */}
          <section className="welcome-banner">
            <h1 className="welcome-title">
              {getGreeting()}, <span className="user-highlight">{user?.username || 'User'}</span>! 👋
            </h1>
            <p className="welcome-subtitle">Keep your streak going 🔥</p>
          </section>

          {/* Statistics Section */}
          <section className="dashboard-section">
            <Stats
              habits={habits}
              weekDates={weekDates}
              todayStr={todayStr}
            />
          </section>

          {/* Add Habit Form & Week Navigation */}
          <section className="dashboard-section main-card">
            <div className="card-header-actions">
              <AddHabitForm onAddHabit={handleAddHabit} />
            </div>

            <div className="divider" />

            <WeekSelector
              weekDates={weekDates}
              onPrevWeek={handlePrevWeek}
              onNextWeek={handleNextWeek}
              onToday={handleToday}
              isCurrentWeek={currentMondayStr === thisMondayStr}
            />

            {/* Error Message */}
            {error && (
              <div className="alert alert-error flex-between">
                <div className="flex-align-gap">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
                <button onClick={fetchWeekData} className="btn btn-sm btn-secondary">
                  <RefreshCw size={14} /> Retry
                </button>
              </div>
            )}

            {/* Habit Table or Loading Spinner */}
            {loading ? (
              <div className="loading-container">
                <Loader2 size={36} className="spinner-icon" />
                <p>Loading your habits...</p>
              </div>
            ) : (
              <HabitTable
                habits={habits}
                weekDates={weekDates}
                todayStr={todayStr}
                onToggle={handleToggleHabit}
                onDelete={handleDeleteHabit}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
