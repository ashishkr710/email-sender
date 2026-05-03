import React, { useState, useMemo } from 'react';
import { Recipient, EmailTemplate } from '../types';

interface RecipientPreviewProps {
  recipients: Recipient[];
  template: EmailTemplate;
  onRecipientsChange: (recipients: Recipient[]) => void;
  onBack: () => void;
  onSend: (scheduledTime: string | null) => void;
}

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/** Replace template placeholders with actual recipient data */
const renderTemplate = (text: string, recipient: Recipient) =>
  text
    .replace(/{name}/gi, recipient.name)
    .replace(/{title}/gi, recipient.title)
    .replace(/{company}/gi, recipient.company)
    .replace(/{email}/gi, recipient.email);

type SortField = 'name' | 'email' | 'title' | 'company';
type SortDir = 'asc' | 'desc';

const RecipientPreview: React.FC<RecipientPreviewProps> = ({
  recipients,
  template,
  onRecipientsChange,
  onBack,
  onSend,
}) => {
  // ─── Search, Sort, Pagination state ───────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // ─── Inline editing state ─────────────────────────────────
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [editingCell, setEditingCell] = useState<{ row: number; field: keyof Recipient } | null>(null);
  const [editValue, setEditValue] = useState('');

  // ─── Schedule state ───────────────────────────────────────
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');

  const validCount = recipients.filter((r) => isValidEmail(r.email)).length;
  const invalidCount = recipients.length - validCount;

  // ─── Filtered + Sorted data ───────────────────────────────
  const filteredRecipients = useMemo(() => {
    let result = recipients.map((r, i) => ({ ...r, _origIndex: i }));

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.company.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortField) {
      result.sort((a, b) => {
        const valA = a[sortField].toLowerCase();
        const valB = b[sortField].toLowerCase();
        if (valA < valB) return sortDir === 'asc' ? -1 : 1;
        if (valA > valB) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [recipients, searchQuery, sortField, sortDir]);

  // ─── Pagination logic ─────────────────────────────────────
  const totalPages = Math.ceil(filteredRecipients.length / perPage);
  const startIndex = (currentPage - 1) * perPage;
  const paginatedRecipients = filteredRecipients.slice(startIndex, startIndex + perPage);

  // Reset page when search changes
  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setCurrentPage(1);
    setExpandedIndex(null);
  };

  // ─── Sorting ──────────────────────────────────────────────
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <span className="sort-icon">⇅</span>;
    return (
      <span className="sort-icon active">
        {sortDir === 'asc' ? '▲' : '▼'}
      </span>
    );
  };

  // ─── Inline Editing ─────────────────────────────────────────
  const startEditing = (origIndex: number, field: keyof Recipient, currentValue: string) => {
    setEditingCell({ row: origIndex, field });
    setEditValue(currentValue);
  };

  const commitEdit = () => {
    if (!editingCell) return;
    const updated = [...recipients];
    updated[editingCell.row] = {
      ...updated[editingCell.row],
      [editingCell.field]: editValue.trim(),
    };
    onRecipientsChange(updated);
    setEditingCell(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingCell(null);
    setEditValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') cancelEdit();
  };

  // ─── Delete a recipient ─────────────────────────────────────
  const deleteRecipient = (origIndex: number) => {
    const updated = recipients.filter((_, i) => i !== origIndex);
    onRecipientsChange(updated);
    setExpandedIndex(null);
  };

  // ─── Toggle email preview ───────────────────────────────────
  const toggleExpand = (displayIndex: number) => {
    setExpandedIndex(expandedIndex === displayIndex ? null : displayIndex);
  };

  // ─── Render an editable cell ────────────────────────────────
  const renderEditableCell = (origIndex: number, field: keyof Recipient, value: string) => {
    const isEditing = editingCell?.row === origIndex && editingCell?.field === field;

    if (isEditing) {
      return (
        <input
          className="inline-input"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
          autoFocus
        />
      );
    }

    return (
      <div
        className="editable-cell"
        onClick={(e) => {
          e.stopPropagation();
          startEditing(origIndex, field, value);
        }}
        title="Click to edit"
      >
        {field === 'email' ? (
          <span className={isValidEmail(value) ? 'email-valid' : 'email-invalid'}>{value}</span>
        ) : (
          value
        )}
        <span className="edit-hint">✏️</span>
      </div>
    );
  };

  // ─── Pagination page numbers ────────────────────────────────
  const getPageNumbers = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  // ─── Schedule validation ────────────────────────────────────
  const isScheduleValid = !scheduleEnabled || (scheduledTime && new Date(scheduledTime) > new Date());

  const handleSend = () => {
    onSend(scheduleEnabled && scheduledTime ? scheduledTime : null);
  };

  return (
    <div className="glass-card">
      <h2 className="section-title">👥 Review Recipients & Preview Emails</h2>
      <p className="section-subtitle">
        Search, sort, and edit recipients • Click a row to preview the personalized email
      </p>

      {/* Stats badges */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <span className="badge badge-info">📊 {recipients.length} total</span>
        <span className="badge badge-success">✓ {validCount} valid</span>
        {invalidCount > 0 && (
          <span className="badge badge-error">✗ {invalidCount} invalid email(s)</span>
        )}
      </div>

      {/* Search bar */}
      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search by name, email, title, or company..."
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
        {searchQuery && (
          <span className="search-count">
            {filteredRecipients.length} of {recipients.length}
          </span>
        )}
      </div>

      {/* Recipients table */}
      <div className="recipients-table-wrap">
        <table className="recipients-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th className="sortable-th" onClick={() => handleSort('name')}>
                Name {renderSortIcon('name')}
              </th>
              <th className="sortable-th" onClick={() => handleSort('email')}>
                Email {renderSortIcon('email')}
              </th>
              <th className="sortable-th" onClick={() => handleSort('title')}>
                Title {renderSortIcon('title')}
              </th>
              <th className="sortable-th" onClick={() => handleSort('company')}>
                Company {renderSortIcon('company')}
              </th>
              <th style={{ width: '50px' }}>Status</th>
              <th style={{ width: '70px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRecipients.map((r, displayIdx) => {
              const valid = isValidEmail(r.email);
              const isExpanded = expandedIndex === displayIdx;
              const origIdx = r._origIndex;

              return (
                <React.Fragment key={origIdx}>
                  {/* Main data row */}
                  <tr
                    className={`recipient-row ${isExpanded ? 'expanded' : ''}`}
                    onClick={() => toggleExpand(displayIdx)}
                  >
                    <td style={{ color: 'var(--text-muted)' }}>
                      <span className={`expand-icon ${isExpanded ? 'rotated' : ''}`}>▶</span>{' '}
                      {startIndex + displayIdx + 1}
                    </td>
                    <td>{renderEditableCell(origIdx, 'name', r.name)}</td>
                    <td>{renderEditableCell(origIdx, 'email', r.email)}</td>
                    <td>{renderEditableCell(origIdx, 'title', r.title)}</td>
                    <td>{renderEditableCell(origIdx, 'company', r.company)}</td>
                    <td>
                      {valid ? (
                        <span className="badge badge-success">✓</span>
                      ) : (
                        <span className="badge badge-error">✗</span>
                      )}
                    </td>
                    <td>
                      <div className="action-cell">
                        <button
                          className="icon-btn"
                          title="Preview email"
                          onClick={(e) => { e.stopPropagation(); toggleExpand(displayIdx); }}
                        >
                          👁
                        </button>
                        <button
                          className="icon-btn icon-btn-danger"
                          title="Remove recipient"
                          onClick={(e) => { e.stopPropagation(); deleteRecipient(origIdx); }}
                        >
                          🗑
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Expandable email preview row */}
                  <tr className="recipient-expand-row">
                    <td colSpan={7}>
                      <div className={`email-preview-expand ${isExpanded ? 'open' : ''}`}>
                        {isExpanded && (
                          <div className="email-preview-content">
                            <div className="preview-to">
                              <strong>To:</strong> {r.name} &lt;{r.email}&gt;
                              {r.company !== 'Unknown' && (
                                <span style={{ marginLeft: '8px', color: 'var(--text-muted)' }}>
                                  — {r.title} at {r.company}
                                </span>
                              )}
                            </div>
                            <div className="preview-label">Subject</div>
                            <div className="preview-subject">
                              {template.subject
                                ? renderTemplate(template.subject, r)
                                : '(no subject set)'}
                            </div>
                            <div className="preview-label">Body</div>
                            <div
                              className="preview-body"
                              dangerouslySetInnerHTML={{
                                __html: template.body
                                  ? renderTemplate(template.body, r).replace(/\n/g, '<br>')
                                  : '<em style="color:var(--text-muted)">(no body set)</em>',
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Empty state */}
      {filteredRecipients.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          {searchQuery ? `No recipients match "${searchQuery}"` : 'No recipients loaded.'}
        </div>
      )}

      {/* Pagination */}
      {filteredRecipients.length > 0 && (
        <div className="pagination">
          <div className="pagination-info">
            Showing {startIndex + 1}–{Math.min(startIndex + perPage, filteredRecipients.length)} of{' '}
            {filteredRecipients.length}
          </div>

          <div className="pagination-controls">
            <button
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
              title="First page"
            >
              «
            </button>
            <button
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              ‹
            </button>

            {getPageNumbers().map((p, i) =>
              p === '...' ? (
                <span key={`dots-${i}`} style={{ padding: '0 4px', color: 'var(--text-muted)' }}>
                  …
                </span>
              ) : (
                <button
                  key={p}
                  className={`page-btn ${currentPage === p ? 'active' : ''}`}
                  onClick={() => setCurrentPage(p as number)}
                >
                  {p}
                </button>
              )
            )}

            <button
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              ›
            </button>
            <button
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(totalPages)}
              title="Last page"
            >
              »
            </button>
          </div>

          <div className="per-page-select">
            <span>Per page:</span>
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={500}>500</option>
              <option value={1000}>1000</option>
            </select>
          </div>
        </div>
      )}

      {/* Schedule Section */}
      <div className="schedule-section">
        <label className="schedule-toggle">
          <input
            type="checkbox"
            checked={scheduleEnabled}
            onChange={(e) => setScheduleEnabled(e.target.checked)}
          />
          🕐 Schedule emails for later
        </label>

        {scheduleEnabled && (
          <>
            <div className="schedule-datetime">
              <input
                type="datetime-local"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
              />
              {scheduledTime && new Date(scheduledTime) > new Date() && (
                <span className="badge badge-info">
                  ⏰ In {getTimeUntil(scheduledTime)}
                </span>
              )}
            </div>
            {scheduledTime && new Date(scheduledTime) <= new Date() && (
              <p className="schedule-hint" style={{ color: 'var(--error)' }}>
                ⚠️ Please select a future date and time
              </p>
            )}
            {!scheduledTime && (
              <p className="schedule-hint">Pick a date and time to schedule the email batch</p>
            )}
          </>
        )}
      </div>

      {/* Action buttons */}
      <div className="btn-group" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-secondary" onClick={onBack}>← Back</button>
        <button
          className="btn btn-success"
          onClick={handleSend}
          disabled={validCount === 0 || !isScheduleValid}
        >
          {scheduleEnabled && scheduledTime
            ? `🕐 Schedule ${validCount} Email${validCount !== 1 ? 's' : ''}`
            : `🚀 Send ${validCount} Email${validCount !== 1 ? 's' : ''} Now`}
        </button>
      </div>
    </div>
  );
};

/** Helper to format time remaining until scheduled send */
function getTimeUntil(dateStr: string): string {
  const diff = new Date(dateStr).getTime() - Date.now();
  if (diff <= 0) return 'now';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} min${mins !== 1 ? 's' : ''}`;
  const hrs = Math.floor(mins / 60);
  const remainMins = mins % 60;
  if (hrs < 24) return `${hrs}h ${remainMins}m`;
  const days = Math.floor(hrs / 24);
  return `${days}d ${hrs % 24}h`;
}

export default RecipientPreview;
