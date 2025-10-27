import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StatusSummary from './components/StatusSummary';
import InstanceTable from './components/InstanceTable';
import { fetchLiveInstances } from './services/api';
import './Dashboard.css';

/**
 * Main Dashboard Component
 * Displays live bot instances with auto-refresh
 */
function Dashboard() {
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch live instances from API
  const loadData = async () => {
    const result = await fetchLiveInstances();
    
    if (result.success) {
      setInstances(result.data || []);
      setError(null);
      setLoading(false);
    } else {
      setError(result.error);
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadData();
  }, []);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      loadData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Loading state
  if (loading && instances.length === 0) {
    return (
      <div className="dashboard">
        <Header />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading bot instances...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="dashboard">
        <Header />
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h2>Error: Could not connect to the monitoring service.</h2>
          <p>Retrying...</p>
          <p className="error-details">{error}</p>
        </div>
      </div>
    );
  }

  const total = instances.length;

  return (
    <div className="dashboard">
      <Header />
      
      <StatusSummary total={total} instances={instances} />
      
      {total === 0 ? (
        <div className="empty-state-container">
          <p>No active instances found.</p>
        </div>
      ) : (
        <InstanceTable instances={instances} />
      )}
    </div>
  );
}

export default Dashboard;
