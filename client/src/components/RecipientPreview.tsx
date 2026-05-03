import React from 'react';
import { Recipient } from '../types';

interface RecipientPreviewProps {
  recipients: Recipient[];
  onBack: () => void;
  onSend: () => void;
}

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const RecipientPreview: React.FC<RecipientPreviewProps> = ({ recipients, onBack, onSend }) => {
  const validCount = recipients.filter((r) => isValidEmail(r.email)).length;
  const invalidCount = recipients.length - validCount;

  return (
    <div className="glass-card">
      <h2 className="section-title">👥 Review Recipients</h2>
      <p className="section-subtitle">
        Confirm the {recipients.length} recipient(s) below before sending
      </p>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <span className="badge badge-success">✓ {validCount} valid</span>
        {invalidCount > 0 && (
          <span className="badge badge-error">✗ {invalidCount} invalid email(s)</span>
        )}
      </div>

      <div className="recipients-table-wrap">
        <table className="recipients-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Title</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recipients.map((r, i) => {
              const valid = isValidEmail(r.email);
              return (
                <tr key={i}>
                  <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td>{r.name}</td>
                  <td className={valid ? 'email-valid' : 'email-invalid'}>{r.email}</td>
                  <td>{r.title}</td>
                  <td>
                    {valid ? (
                      <span className="badge badge-success">✓ Valid</span>
                    ) : (
                      <span className="badge badge-error">✗ Invalid</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="btn-group" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-secondary" onClick={onBack}>← Back</button>
        <button
          className="btn btn-success"
          onClick={onSend}
          disabled={validCount === 0}
        >
          🚀 Send {validCount} Email{validCount !== 1 ? 's' : ''}
        </button>
      </div>
    </div>
  );
};

export default RecipientPreview;
