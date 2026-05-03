import React from 'react';
import { EmailTemplate as EmailTemplateType, Recipient } from '../types';

interface EmailTemplateProps {
  template: EmailTemplateType;
  onChange: (template: EmailTemplateType) => void;
  delay: number;
  onDelayChange: (delay: number) => void;
  sampleRecipient: Recipient | null;
  onBack: () => void;
  onNext: () => void;
}

const EmailTemplate: React.FC<EmailTemplateProps> = ({
  template, onChange, delay, onDelayChange, sampleRecipient, onBack, onNext,
}) => {
  const renderPreview = (text: string) => {
    if (!sampleRecipient) return text;
    return text
      .replace(/{name}/gi, sampleRecipient.name)
      .replace(/{title}/gi, sampleRecipient.title)
      .replace(/{company}/gi, sampleRecipient.company)
      .replace(/{email}/gi, sampleRecipient.email);
  };

  return (
    <div className="glass-card">
      <h2 className="section-title">✉️ Email Template</h2>
      <p className="section-subtitle">
        Compose your email using placeholders: <code style={{ color: 'var(--text-accent)' }}>{'{name}'}</code>,{' '}
        <code style={{ color: 'var(--text-accent)' }}>{'{title}'}</code>,{' '}
        <code style={{ color: 'var(--text-accent)' }}>{'{company}'}</code>,{' '}
        <code style={{ color: 'var(--text-accent)' }}>{'{email}'}</code>
      </p>

      <div className="form-group">
        <label className="form-label">Subject Line</label>
        <input
          className="form-input"
          value={template.subject}
          onChange={(e) => onChange({ ...template, subject: e.target.value })}
          placeholder="Application for {title} role"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Email Body (HTML supported)</label>
        <textarea
          className="form-textarea"
          value={template.body}
          onChange={(e) => onChange({ ...template, body: e.target.value })}
          placeholder={`Dear {name},\n\nI am writing to express my interest in a position at {company}. I noticed you are the {title} and I would love to connect.\n\nBest regards,\nYour Name`}
          rows={8}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Delay Between Emails (seconds)</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <input
            className="form-input"
            type="number"
            min={1}
            max={60}
            value={delay / 1000}
            onChange={(e) => onDelayChange(Math.max(1, parseInt(e.target.value) || 5) * 1000)}
            style={{ width: '100px' }}
          />
          <span className="form-hint">Recommended: 5-10 seconds to avoid spam detection</span>
        </div>
      </div>

      {/* Live Preview */}
      {sampleRecipient && (template.subject || template.body) && (
        <div className="preview-panel">
          <div className="preview-label">📧 Live Preview (using first recipient's data)</div>
          {template.subject && (
            <div className="preview-subject">
              Subject: {renderPreview(template.subject)}
            </div>
          )}
          {template.body && (
            <div
              className="preview-body"
              dangerouslySetInnerHTML={{ __html: renderPreview(template.body).replace(/\n/g, '<br>') }}
            />
          )}
        </div>
      )}

      <div className="btn-group" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-secondary" onClick={onBack}>← Back</button>
        <button
          className="btn btn-primary"
          disabled={!template.subject.trim() || !template.body.trim()}
          onClick={onNext}
        >
          Preview Recipients →
        </button>
      </div>
    </div>
  );
};

export default EmailTemplate;
