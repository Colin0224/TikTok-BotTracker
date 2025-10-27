import React from 'react';
import './StatusSummary.css';

/**
 * Status Summary Component
 * Displays aggregate metrics for all bot instances
 */
function StatusSummary({ total, instances }) {
  // Calculate running instances (active, non-error states)
  const runningCount = instances.filter(instance => {
    const state = instance.state?.toLowerCase() || '';
    // Active states (blue)
    const activeStates = ['starting', 'creating_account', 'uploading_video', 'entering_credentials'];
    // Error states (red)
    const errorStates = ['login_failed', 'upload_error', 'error', 'failed'];
    // Stalled check: updatedAt older than 2 minutes
    const isStalled = isInstanceStalled(instance.updatedAt);
    
    return activeStates.some(s => state.includes(s)) && !isStalled;
  }).length;

  // Calculate issues (errors + stalled)
  const issuesCount = instances.filter(instance => {
    const state = instance.state?.toLowerCase() || '';
    const errorStates = ['login_failed', 'upload_error', 'error', 'failed'];
    const isStalled = isInstanceStalled(instance.updatedAt);
    
    return errorStates.some(s => state.includes(s)) || isStalled;
  }).length;

  return (
    <div className="status-summary">
      <div className="summary-card">
        <div className="summary-label">Active Instances</div>
        <div className="summary-value">{total}</div>
      </div>
      
      <div className="summary-card">
        <div className="summary-label">Running</div>
        <div className="summary-value summary-running">{runningCount}</div>
      </div>
      
      <div className="summary-card">
        <div className="summary-label">Issues Detected</div>
        <div className={`summary-value ${issuesCount > 0 ? 'summary-error' : ''}`}>
          {issuesCount}
        </div>
      </div>
    </div>
  );
}

/**
 * Check if an instance is stalled (not updated in 2+ minutes)
 */
function isInstanceStalled(updatedAt) {
  if (!updatedAt) return true;
  
  const lastUpdate = new Date(updatedAt);
  const now = new Date();
  const diffMinutes = (now - lastUpdate) / 1000 / 60;
  
  return diffMinutes >= 2;
}

export default StatusSummary;
