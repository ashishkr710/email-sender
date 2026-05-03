import React, { useEffect, useRef } from 'react';
import { Job } from '../types';

interface SendProgressProps {
  job: Job | null;
  onReset: () => void;
}

const SendProgress: React.FC<SendProgressProps> = ({ job, onReset }) => {
  const logRef = useRef<HTMLDivElement>(null);

  // Auto-scroll log console to bottom
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [job?.results]);

  if (!job) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
        <div className="spinner" style={{ margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--text-secondary)' }}>Initializing...</p>
      </div>
    );
  }

  const sent = job.results.filter((r) => r.status === 'sent').length;
  const failed = job.results.filter((r) => r.status === 'failed').length;
  const sending = job.results.filter((r) => r.status === 'sending').length;
  const pending = job.total - sent - failed - sending;
  const progress = job.total > 0 ? ((sent + failed) / job.total) * 100 : 0;
  const isComplete = job.status === 'completed';
  const isScheduled = job.status === 'scheduled';

  // Scheduled waiting view
  if (isScheduled && job.scheduledTime) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '50px 32px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🕐</div>
        <h2 className="section-title">Emails Scheduled</h2>
        <p className="section-subtitle">
          Your {job.total} email(s) will be sent at
        </p>
        <div style={{
          fontSize: '1.4rem',
          fontWeight: 700,
          color: 'var(--text-accent)',
          margin: '16px 0',
          padding: '12px 24px',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          display: 'inline-block',
        }}>
          {new Date(job.scheduledTime).toLocaleString()}
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '12px' }}>
          ⏳ Keep this page open — emails will send automatically at the scheduled time
        </p>
        <div className="btn-group" style={{ justifyContent: 'center', marginTop: '24px' }}>
          <button className="btn btn-secondary" onClick={onReset}>
            ✗ Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card">
      <h2 className="section-title">
        {isComplete ? '✅ Sending Complete' : '📤 Sending Emails...'}
      </h2>
      <p className="section-subtitle">
        {isComplete
          ? `Finished processing ${job.total} email(s)`
          : `Processing ${sent + failed} of ${job.total} emails`}
      </p>

      {/* Progress Bar */}
      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* Stats */}
      <div className="progress-stats">
        <div className="stat-item stat-sent">
          <span className="stat-value">{sent}</span>
          <span className="stat-label">Sent</span>
        </div>
        <div className="stat-item stat-failed">
          <span className="stat-value">{failed}</span>
          <span className="stat-label">Failed</span>
        </div>
        <div className="stat-item stat-pending">
          <span className="stat-value">{pending + sending}</span>
          <span className="stat-label">Remaining</span>
        </div>
      </div>

      {/* Console Log */}
      <div className="log-console" ref={logRef}>
        <div className="log-entry log-info">
          ▸ Job started at {new Date(job.createdAt).toLocaleTimeString()}
        </div>
        {job.results.map((r, i) => {
          let className = 'log-entry ';
          let prefix = '';
          let message = '';

          switch (r.status) {
            case 'sent':
              className += 'log-sent';
              prefix = '✓';
              message = `Email sent to ${r.name} (${r.email})`;
              break;
            case 'failed':
              className += 'log-failed';
              prefix = '✗';
              message = `Failed to send to ${r.name} (${r.email}): ${r.error}`;
              break;
            case 'sending':
              className += 'log-sending';
              prefix = '⟳';
              message = `Sending to ${r.name} (${r.email})...`;
              break;
            default:
              return null;
          }

          return (
            <div key={i} className={className}>
              {r.timestamp && (
                <span style={{ opacity: 0.5 }}>
                  [{new Date(r.timestamp).toLocaleTimeString()}]{' '}
                </span>
              )}
              {prefix} {message}
            </div>
          );
        })}
        {isComplete && (
          <div className="log-entry log-info" style={{ marginTop: '8px' }}>
            ▸ Job completed — {sent} sent, {failed} failed
          </div>
        )}
        {!isComplete && (
          <div className="log-entry animate-pulse" style={{ color: 'var(--text-muted)' }}>
            ▸ Waiting for next email...
          </div>
        )}
      </div>

      {isComplete && (
        <div className="btn-group" style={{ justifyContent: 'center', marginTop: '24px' }}>
          <button className="btn btn-primary" onClick={onReset}>
            🔄 Send Another Batch
          </button>
        </div>
      )}
    </div>
  );
};

export default SendProgress;
