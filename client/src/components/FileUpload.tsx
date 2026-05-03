import React, { useRef, useState, DragEvent } from 'react';
import { Recipient } from '../types';
import { uploadExcel, uploadResume } from '../services/api';

interface FileUploadProps {
  onRecipientsLoaded: (recipients: Recipient[], errors: string[]) => void;
  onResumeUploaded: (filePath: string, fileName: string) => void;
  onNext: () => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onRecipientsLoaded, onResumeUploaded, onNext }) => {
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [dragOverExcel, setDragOverExcel] = useState(false);
  const [dragOverResume, setDragOverResume] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recipientCount, setRecipientCount] = useState(0);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [parsedRecipients, setParsedRecipients] = useState<Recipient[]>([]);

  const excelInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleExcelSelect = async (file: File) => {
    if (!file.name.endsWith('.xlsx')) {
      setError('Please upload a .xlsx file');
      return;
    }
    setExcelFile(file);
    setError('');
    setLoading(true);

    try {
      const result = await uploadExcel(file);
      if (result.success && result.recipients) {
        setRecipientCount(result.recipients.length);
        setParseErrors(result.errors || []);
        setParsedRecipients(result.recipients);
        onRecipientsLoaded(result.recipients, result.errors || []);
      } else {
        setError(result.message || 'Failed to parse Excel file');
        setExcelFile(null);
      }
    } catch {
      setError('Failed to upload file. Is the server running?');
      setExcelFile(null);
    }
    setLoading(false);
  };

  const handleResumeSelect = async (file: File) => {
    if (!file.name.endsWith('.pdf')) {
      setError('Resume must be a .pdf file');
      return;
    }
    setResumeFile(file);
    setError('');

    try {
      const result = await uploadResume(file);
      if (result.success && result.filePath) {
        onResumeUploaded(result.filePath, result.fileName || file.name);
      } else {
        setError(result.message || 'Failed to upload resume');
        setResumeFile(null);
      }
    } catch {
      setError('Failed to upload resume');
      setResumeFile(null);
    }
  };

  const handleDrop = (e: DragEvent, type: 'excel' | 'resume') => {
    e.preventDefault();
    setDragOverExcel(false);
    setDragOverResume(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      type === 'excel' ? handleExcelSelect(file) : handleResumeSelect(file);
    }
  };

  return (
    <div className="glass-card">
      <h2 className="section-title">📁 Upload Files</h2>
      <p className="section-subtitle">Upload your Excel file with recipient data and optionally attach a resume</p>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {/* Excel Upload */}
      <div className="form-group">
        <label className="form-label">Excel File (.xlsx) *</label>
        <div
          className={`upload-zone ${dragOverExcel ? 'drag-over' : ''} ${excelFile ? 'has-file' : ''}`}
          onClick={() => excelInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOverExcel(true); }}
          onDragLeave={() => setDragOverExcel(false)}
          onDrop={(e) => handleDrop(e, 'excel')}
        >
          <input
            ref={excelInputRef}
            type="file"
            accept=".xlsx"
            onChange={(e) => e.target.files?.[0] && handleExcelSelect(e.target.files[0])}
            style={{ display: 'none' }}
          />
          {loading ? (
            <>
              <div className="spinner" style={{ margin: '0 auto 12px' }} />
              <div className="upload-title">Parsing Excel file...</div>
            </>
          ) : excelFile ? (
            <div className="file-info">
              <span style={{ fontSize: '1.5rem' }}>📊</span>
              <span className="file-name">{excelFile.name}</span>
              <span className="file-size">{formatSize(excelFile.size)}</span>
              <span className="badge badge-success">{recipientCount} recipients</span>
            </div>
          ) : (
            <>
              <div className="upload-icon">📄</div>
              <div className="upload-title">Drop your Excel file here</div>
              <div className="upload-subtitle">or click to browse • Must contain Name, Email, Title columns</div>
            </>
          )}
        </div>
      </div>

      {/* Parse Warnings */}
      {parseErrors.length > 0 && (
        <div className="alert alert-warning" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <strong>⚠️ {parseErrors.length} warning(s) found:</strong>
          <ul style={{ margin: '8px 0 0 16px', fontSize: '0.8rem' }}>
            {parseErrors.slice(0, 5).map((err, i) => <li key={i}>{err}</li>)}
            {parseErrors.length > 5 && <li>...and {parseErrors.length - 5} more</li>}
          </ul>
        </div>
      )}

      {/* Data Preview Table — after successful upload */}
      {parsedRecipients.length > 0 && (
        <div className="data-preview">
          <div className="data-preview-header">
            <h3>📋 Extracted Data Preview</h3>
            <span className="badge badge-info">{parsedRecipients.length} rows</span>
          </div>
          <table className="data-preview-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Title</th>
                <th>Company</th>
              </tr>
            </thead>
            <tbody>
              {parsedRecipients.slice(0, 10).map((r, i) => (
                <tr key={i}>
                  <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td>{r.name}</td>
                  <td style={{ color: 'var(--success)' }}>{r.email}</td>
                  <td>{r.title}</td>
                  <td style={{ color: 'var(--text-accent)' }}>{r.company}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {parsedRecipients.length > 10 && (
            <div className="data-preview-more">
              ...and {parsedRecipients.length - 10} more recipient(s)
            </div>
          )}
        </div>
      )}

      {/* Resume Upload */}
      <div className="form-group">
        <label className="form-label">Resume Attachment (.pdf) — Optional</label>
        <div
          className={`upload-zone ${dragOverResume ? 'drag-over' : ''} ${resumeFile ? 'has-file' : ''}`}
          onClick={() => resumeInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOverResume(true); }}
          onDragLeave={() => setDragOverResume(false)}
          onDrop={(e) => handleDrop(e, 'resume')}
          style={{ padding: '28px 24px' }}
        >
          <input
            ref={resumeInputRef}
            type="file"
            accept=".pdf"
            onChange={(e) => e.target.files?.[0] && handleResumeSelect(e.target.files[0])}
            style={{ display: 'none' }}
          />
          {resumeFile ? (
            <div className="file-info">
              <span style={{ fontSize: '1.5rem' }}>📎</span>
              <span className="file-name">{resumeFile.name}</span>
              <span className="file-size">{formatSize(resumeFile.size)}</span>
            </div>
          ) : (
            <>
              <div className="upload-title">📎 Attach Resume (Optional)</div>
              <div className="upload-subtitle">PDF file will be attached to every email</div>
            </>
          )}
        </div>
      </div>

      <div className="btn-group" style={{ justifyContent: 'flex-end' }}>
        <button className="btn btn-primary" disabled={!excelFile || loading} onClick={onNext}>
          Continue →
        </button>
      </div>
    </div>
  );
};

export default FileUpload;
