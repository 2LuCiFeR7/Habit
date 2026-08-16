import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';
import { adminService } from '../services/api';
import AdminOverviewCards from '../components/admin/AdminOverviewCards';
import AdminAlerts from '../components/admin/AdminAlerts';
import AdminFilters from '../components/admin/AdminFilters';
import AdminUserTable from '../components/admin/AdminUserTable';
import AdminUserDetailsModal from '../components/admin/AdminUserDetailsModal';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userDetail, setUserDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, usersData] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getUsers(),
      ]);
      setStats(statsData);
      setUsers(usersData);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Access Denied: You must be a staff or superuser to view the Accountability Center.');
      } else {
        setError('Failed to fetch administrator statistics. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  // Load single user details for modal inspection
  const handleSelectUser = async (userId) => {
    setSelectedUserId(userId);
    setDetailLoading(true);
    try {
      const detail = await adminService.getUserDetail(userId);
      setUserDetail(detail);
    } catch (err) {
      alert('Failed to load user details.');
      setSelectedUserId(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedUserId(null);
    setUserDetail(null);
  };

  // Filter & search logic
  const filteredUsers = users.filter((user) => {
    // Search query matching
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    // Filter pill matching
    switch (activeFilter) {
      case 'HIGH_RISK':
        return user.risk_level === 'HIGH';
      case 'MEDIUM_RISK':
        return user.risk_level === 'MEDIUM';
      case 'LOW_RISK':
        return user.risk_level === 'LOW';
      case 'COMPLETED_TODAY':
        return user.total_today > 0 && user.completed_today === user.total_today;
      case 'INCOMPLETE_TODAY':
        return user.total_today > 0 && user.completed_today < user.total_today;
      case 'ALL':
      default:
        return true;
    }
  });

  return (
    <div className="admin-page-layout">
      {/* Header */}
      <div className="admin-header-row">
        <div className="flex-align-gap">
          <div className="admin-badge-icon">
            <ShieldCheck size={26} />
          </div>
          <div>
            <h1 className="page-main-title">Accountability Center</h1>
            <p className="page-main-subtitle">
              Monitor today's habit activity and identify users needing support
            </p>
          </div>
        </div>

        <button onClick={fetchAdminData} className="btn btn-secondary btn-sm" disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spinner-icon' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {error ? (
        <div className="alert alert-error flex-align-gap mt-4">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      ) : loading ? (
        <div className="loading-container">
          <div className="spinner-icon"></div>
          <p>Loading accountability data...</p>
        </div>
      ) : (
        <div className="admin-content-flow">
          {/* Overview Cards */}
          <AdminOverviewCards stats={stats} />

          {/* Live Alerts */}
          <AdminAlerts users={users} stats={stats} />

          {/* User Management Section */}
          <div className="main-card mt-6">
            <div className="card-header-bar">
              <h3 className="card-heading">Users Activity & Risk Matrix</h3>
              <span className="badge-count">{filteredUsers.length} Users</span>
            </div>

            <AdminFilters
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            <AdminUserTable
              users={filteredUsers}
              onSelectUser={handleSelectUser}
            />
          </div>
        </div>
      )}

      {/* User Details Inspection Modal */}
      {selectedUserId && userDetail && (
        <AdminUserDetailsModal
          userDetail={userDetail}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}
