import React from 'react';
import './InstanceTable.css';

/**
 * Instance Table Component
 * Displays detailed information for each bot instance
 */
function InstanceTable({ instances }) {
  if (!instances || instances.length === 0) {
    return <div className="empty-state">No active instances found.</div>;
  }

  return (
    <div className="table-container">
      <table className="instance-table">
        <thead>
          <tr>
            <th>Status</th>
            <th>Instance ID</th>
            <th>Current State</th>
            <th>Last Updated</th>
          </tr>
        </thead>
        <tbody>
          {instances.map((instance) => (
            <InstanceRow key={instance.instanceId} instance={instance} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Instance Row Component
 * Renders a single row in the instance table
 */
function InstanceRow({ instance }) {
  const { instanceId, state, lastSeen } = instance;
  const status = getInstanceStatus(state, lastSeen);
  const relativeTime = getRelativeTime(lastSeen);
  const fullTimestamp = getFullTimestamp(lastSeen);

  return (
    <tr className={status.color === 'red' ? 'row-error' : ''}>
      <td>
        <div className="status-cell">
          <span className={`status-indicator status-${status.color}`} title={status.reason}></span>
        </div>
      </td>
      <td className="instance-id">{instanceId}</td>
      <td className="state">{state}</td>
      <td className="timestamp" title={fullTimestamp}>
        {relativeTime}
      </td>
    </tr>
  );
}

/**
 * Determine the status of an instance
 * Returns color (green, blue, red) and reason
 */
function getInstanceStatus(state, lastSeen) {
  const stateLower = state?.toLowerCase() || '';
  
  // Check if stalled first (highest priority) - no ping in >30s
  if (isInstanceStalled(lastSeen)) {
    return { color: 'red', reason: 'Stalled - No update in 30+ seconds' };
  }
  
  // Error states (red)
  if (stateLower.includes('error') || stateLower.includes('failed')) {
    return { color: 'red', reason: 'Error state' };
  }
  
  // Success/completed states (green)
  if (stateLower.includes('completed') || stateLower.includes('success')) {
    return { color: 'green', reason: 'Completed successfully' };
  }
  
  // Active/in-progress states (blue)
  return { color: 'blue', reason: 'Active' };
}

/**
 * Check if an instance is stalled (no ping in 30+ seconds)
 */
function isInstanceStalled(lastSeen) {
  if (!lastSeen) return true;
  
  const lastUpdate = new Date(lastSeen);
  const now = new Date();
  const diffMs = now - lastUpdate;
  
  return diffMs >= 30000; // 30 seconds
}

/**
 * Get relative time string (e.g., "15 seconds ago")
 */
function getRelativeTime(timestamp) {
  if (!timestamp) return 'Unknown';
  
  const now = new Date();
  const past = new Date(timestamp);
  const diffSeconds = Math.floor((now - past) / 1000);
  
  if (diffSeconds < 60) {
    return `${diffSeconds} second${diffSeconds !== 1 ? 's' : ''} ago`;
  }
  
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
  }
  
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  }
  
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
}

/**
 * Get full localized timestamp for tooltip
 */
function getFullTimestamp(timestamp) {
  if (!timestamp) return 'Unknown';
  
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

export default InstanceTable;
