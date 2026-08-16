import React from 'react';
import { Search } from 'lucide-react';

export default function AdminFilters({
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
}) {
  const FILTERS = [
    { id: 'ALL', label: 'All Users' },
    { id: 'HIGH_RISK', label: 'High Risk 🔴' },
    { id: 'MEDIUM_RISK', label: 'Medium Risk 🟡' },
    { id: 'LOW_RISK', label: 'Low Risk 🟢' },
    { id: 'COMPLETED_TODAY', label: 'Completed Today' },
    { id: 'INCOMPLETE_TODAY', label: 'Incomplete Today' },
  ];

  return (
    <div className="admin-filters-bar">
      <div className="search-box">
        <Search size={16} className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search users by name or email..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-pills-row">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => onFilterChange(f.id)}
            className={`filter-pill ${activeFilter === f.id ? 'active' : ''}`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
