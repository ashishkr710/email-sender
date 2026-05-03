import React, { useState } from 'react';
import { SmtpConfig as SmtpConfigType, SmtpPreset } from '../types';
import { testConnection } from '../services/api';

const PRESETS: SmtpPreset[] = [
  { name: 'Gmail', host: 'smtp.gmail.com', port: 587 },
  { name: 'Outlook', host: 'smtp.office365.com', port: 587 },
  { name: 'Yahoo', host: 'smtp.mail.yahoo.com', port: 587 },
  { name: 'Custom', host: '', port: 587 },
];

interface SmtpConfigProps {
  config: SmtpConfigType;
  onChange: (config: SmtpConfigType) => void;
}

const SmtpConfig: React.FC<SmtpConfigProps> = ({ config, onChange }) => {
  const [activePreset, setActivePreset] = useState('Gmail');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handlePreset = (preset: SmtpPreset) => {
    setActivePreset(preset.name);
    onChange({ ...config, host: preset.host, port: preset.port });
    setTestResult(null);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await testConnection(config);
      setTestResult(result);
    } catch {
      setTestResult({ success: false, message: 'Failed to reach server' });
    }
    setTesting(false);
  };

  return (
    <div>
      <h3 className="section-title">🔐 SMTP Configuration</h3>
      <p className="section-subtitle">Configure your email server credentials</p>

      <label className="form-label">Provider</label>
      <div className="preset-group">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            className={`preset-btn ${activePreset === p.name ? 'active' : ''}`}
            onClick={() => handlePreset(p)}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">SMTP Host</label>
          <input
            className="form-input"
            value={config.host}
            onChange={(e) => onChange({ ...config, host: e.target.value })}
            placeholder="smtp.gmail.com"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Port</label>
          <input
            className="form-input"
            type="number"
            value={config.port}
            onChange={(e) => onChange({ ...config, port: parseInt(e.target.value) || 587 })}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input
            className="form-input"
            type="email"
            value={config.email}
            onChange={(e) => onChange({ ...config, email: e.target.value })}
            placeholder="you@gmail.com"
          />
        </div>
        <div className="form-group">
          <label className="form-label">App Password</label>
          <input
            className="form-input"
            type="password"
            value={config.password}
            onChange={(e) => onChange({ ...config, password: e.target.value })}
            placeholder="••••••••••••••••"
          />
          <p className="form-hint">For Gmail, use an App Password (not your regular password)</p>
        </div>
      </div>

      {testResult && (
        <div className={`alert ${testResult.success ? 'alert-success' : 'alert-error'}`}>
          {testResult.success ? '✅' : '❌'} {testResult.message}
        </div>
      )}

      <button
        className="btn btn-secondary btn-sm"
        onClick={handleTest}
        disabled={testing || !config.host || !config.email || !config.password}
      >
        {testing ? <><span className="spinner" /> Testing...</> : '🔌 Test Connection'}
      </button>
    </div>
  );
};

export default SmtpConfig;
