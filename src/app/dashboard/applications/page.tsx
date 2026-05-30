'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { ALL_STATUSES, ApplicationStatus } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import ApplicationForm from '@/components/features/applications/ApplicationForm';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import ExportMenu from '@/components/features/export/ExportMenu';

const STATUS_STYLE: Record<string, { color: string; bg: string }> = {
  Wishlist: { color: 'var(--status-wishlist)', bg: 'var(--status-wishlist-bg)' },
  Applied: { color: 'var(--status-applied)', bg: 'var(--status-applied-bg)' },
  OA: { color: 'var(--status-oa)', bg: 'var(--status-oa-bg)' },
  'Interview Scheduled': { color: 'var(--status-interview-scheduled)', bg: 'var(--status-interview-scheduled-bg)' },
  'Interview Completed': { color: 'var(--status-interview-completed)', bg: 'var(--status-interview-completed-bg)' },
  'Offer Received': { color: 'var(--status-offer)', bg: 'var(--status-offer-bg)' },
  Rejected: { color: 'var(--status-rejected)', bg: 'var(--status-rejected-bg)' },
  Accepted: { color: 'var(--status-accepted)', bg: 'var(--status-accepted-bg)' },
  Withdrawn: { color: 'var(--status-withdrawn)', bg: 'var(--status-withdrawn-bg)' },
};

export default function ApplicationsPage() {
  const {
    getFilteredApplications,
    searchQuery, setSearchQuery,
    statusFilter, setStatusFilter,
    dateFrom, setDateFrom,
    dateTo, setDateTo,
    sortField, setSortField,
    sortDirection, setSortDirection,
    openAddForm, openEditForm, deleteApplication,
    applications,
  } = useAppStore();

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = getFilteredApplications();

  function toggleSort(field: string) {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field as 'companyName');
      setSortDirection('asc');
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    await deleteApplication(deleteId);
    setDeleting(false);
    setDeleteId(null);
  }

  const SortBtn = ({ field, label }: { field: string; label: string }) => (
    <button
      onClick={() => toggleSort(field)}
      style={{
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '0.3rem',
        fontWeight: 700,
        fontSize: '0.75rem',
        color: sortField === field ? 'var(--color-primary)' : 'var(--text-secondary)',
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
        padding: 0,
      }}
    >
      {label}
      <span style={{ opacity: sortField === field ? 1 : 0.3, fontSize: '0.7rem' }}>
        {sortDirection === 'asc' ? '↑' : '↓'}
      </span>
    </button>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header */}
      <div className="section-header">
        <div>
          <h2 className="section-title">Applications</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {filtered.length} of {applications.length} applications
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <ExportMenu />
          <button className="btn btn-primary" onClick={openAddForm} id="add-application-btn">
            + Add Application
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '1rem' }}>
        <div className="filter-bar">
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              type="search"
              className="form-input"
              placeholder="Search by company or job title…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="search-input"
            />
          </div>
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | '')}
            style={{ minWidth: 160 }}
            id="status-filter"
          >
            <option value="">All Statuses</option>
            {ALL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input
            type="date"
            className="form-input"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            style={{ width: 'auto' }}
            title="From date"
          />
          <span style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>to</span>
          <input
            type="date"
            className="form-input"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            style={{ width: 'auto' }}
            title="To date"
          />
          {(searchQuery || statusFilter || dateFrom || dateTo) && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('');
                setDateFrom('');
                setDateTo('');
              }}
            >
              Clear ✕
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">
              {applications.length === 0 ? 'No applications yet' : 'No matching applications'}
            </div>
            <p className="empty-state-desc">
              {applications.length === 0
                ? 'Start tracking your job search by adding your first application.'
                : 'Try adjusting your search or filters.'}
            </p>
            {applications.length === 0 && (
              <button className="btn btn-primary" onClick={openAddForm} style={{ marginTop: '0.5rem' }}>
                + Add First Application
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th><SortBtn field="companyName" label="Company" /></th>
                <th><SortBtn field="jobTitle" label="Job Title" /></th>
                <th><SortBtn field="applicationDate" label="Date" /></th>
                <th><SortBtn field="status" label="Status" /></th>
                <th style={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Location</th>
                <th style={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Salary</th>
                <th style={{ textAlign: 'right', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => {
                const style = STATUS_STYLE[app.status] ?? { color: 'var(--text-secondary)', bg: 'var(--surface-3)' };
                return (
                  <tr key={app.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{app.companyName}</div>
                      {app.contactPerson && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                          👤 {app.contactPerson}
                        </div>
                      )}
                    </td>
                    <td>
                      <div>{app.jobTitle}</div>
                      {app.jobPostingUrl && (
                        <a
                          href={app.jobPostingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: '0.75rem', color: 'var(--color-primary)' }}
                        >
                          View posting ↗
                        </a>
                      )}
                    </td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      {formatDate(app.applicationDate)}
                    </td>
                    <td>
                      <span
                        className="badge"
                        style={{ background: style.bg, color: style.color }}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{app.location}</td>
                    <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{app.salary || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'flex-end' }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => openEditForm(app.id)}
                          title="Edit"
                          id={`edit-${app.id}`}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setDeleteId(app.id)}
                          title="Delete"
                          id={`delete-${app.id}`}
                          style={{ color: 'var(--color-error)' }}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ApplicationForm />

      {deleteId && (
        <ConfirmDialog
          title="Delete Application?"
          message="This will permanently remove this application and all linked reminders. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleting}
          danger
        />
      )}
    </div>
  );
}
