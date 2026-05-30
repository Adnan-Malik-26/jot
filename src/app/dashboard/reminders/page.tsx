'use client';

import { useState, FormEvent } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Reminder, ReminderType } from '@/lib/types';
import { formatDate, isOverdue, isDueToday, getDaysUntil } from '@/lib/utils';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

const REMINDER_TYPES: { value: ReminderType; label: string; icon: string }[] = [
  { value: 'follow-up', label: 'Follow-up Email', icon: '📧' },
  { value: 'interview', label: 'Interview', icon: '🎤' },
  { value: 'oa-deadline', label: 'OA Deadline', icon: '💻' },
  { value: 'application-deadline', label: 'Application Deadline', icon: '⏰' },
];

function ReminderForm({
  onClose,
  editing,
}: {
  onClose: () => void;
  editing?: Reminder | null;
}) {
  const { applications, addReminder, updateReminder } = useAppStore();
  const [form, setForm] = useState({
    title: editing?.title ?? '',
    dueDate: editing?.dueDate ?? '',
    type: (editing?.type ?? 'follow-up') as ReminderType,
    applicationId: editing?.applicationId ?? '',
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateReminder(editing.id, { ...form });
      } else {
        await addReminder({ ...form, completed: false });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="reminder-form-title">
        <div className="modal-header">
          <h2 id="reminder-form-title" style={{ fontSize: '1.125rem', fontWeight: 700 }}>
            {editing ? '✏️ Edit Reminder' : '🔔 Add Reminder'}
          </h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="reminder-title" className="form-label">Title *</label>
              <input
                id="reminder-title"
                type="text"
                className="form-input"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Follow up with recruiter"
                required
              />
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="reminder-type" className="form-label">Type *</label>
                <select
                  id="reminder-type"
                  className="form-select"
                  value={form.type}
                  onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as ReminderType }))}
                >
                  {REMINDER_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.icon} {t.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="reminder-date" className="form-label">Due Date *</label>
                <input
                  id="reminder-date"
                  type="date"
                  className="form-input"
                  value={form.dueDate}
                  onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="reminder-app" className="form-label">Linked Application</label>
              <select
                id="reminder-app"
                className="form-select"
                value={form.applicationId}
                onChange={(e) => setForm((f) => ({ ...f, applicationId: e.target.value }))}
              >
                <option value="">— None —</option>
                {applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.companyName} — {a.jobTitle}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving} id="save-reminder-btn">
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Reminder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function RemindersPage() {
  const { reminders, applications, toggleReminderComplete, deleteReminder } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('pending');

  const filtered = reminders.filter((r) => {
    if (filter === 'pending') return !r.completed;
    if (filter === 'completed') return r.completed;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  function getDueBadge(r: Reminder) {
    if (r.completed) return { label: 'Done ✓', color: 'var(--status-accepted)', bg: 'var(--status-accepted-bg)' };
    if (isOverdue(r.dueDate)) return { label: 'Overdue!', color: 'var(--status-rejected)', bg: 'var(--status-rejected-bg)' };
    if (isDueToday(r.dueDate)) return { label: 'Due Today', color: 'var(--status-interview-scheduled)', bg: 'var(--status-interview-scheduled-bg)' };
    const days = getDaysUntil(r.dueDate);
    if (days <= 3) return { label: `In ${days}d`, color: 'var(--status-oa)', bg: 'var(--status-oa-bg)' };
    return { label: formatDate(r.dueDate), color: 'var(--text-secondary)', bg: 'var(--surface-3)' };
  }

  const typeIcon = (type: ReminderType) =>
    REMINDER_TYPES.find((t) => t.value === type)?.icon ?? '🔔';

  const linkedApp = (id: string) => applications.find((a) => a.id === id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Reminders</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {reminders.filter((r) => !r.completed).length} pending reminders
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditingReminder(null); setShowForm(true); }} id="add-reminder-btn">
          + Add Reminder
        </button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '2px solid var(--border-subtle)', paddingBottom: '0.25rem' }}>
        {(['pending', 'all', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0.5rem 1rem',
              fontWeight: filter === f ? 700 : 500,
              fontSize: '0.875rem',
              color: filter === f ? 'var(--color-primary)' : 'var(--text-secondary)',
              borderBottom: `2px solid ${filter === f ? 'var(--color-primary)' : 'transparent'}`,
              marginBottom: '-2px',
              transition: 'all 0.15s',
              textTransform: 'capitalize',
            }}
          >
            {f === 'pending' ? `Pending (${reminders.filter(r => !r.completed).length})` : f === 'completed' ? `Completed (${reminders.filter(r => r.completed).length})` : `All (${reminders.length})`}
          </button>
        ))}
      </div>

      {/* List */}
      {sorted.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🔔</div>
            <div className="empty-state-title">No reminders</div>
            <p className="empty-state-desc">Create reminders for follow-ups, interviews, and deadlines.</p>
            <button className="btn btn-primary" onClick={() => setShowForm(true)} style={{ marginTop: '0.5rem' }}>
              + Add First Reminder
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {sorted.map((r) => {
            const badge = getDueBadge(r);
            const app = r.applicationId ? linkedApp(r.applicationId) : null;
            return (
              <div
                key={r.id}
                className="card"
                style={{
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  opacity: r.completed ? 0.6 : 1,
                  transition: 'opacity 0.2s',
                }}
              >
                {/* Checkbox */}
                <button
                  onClick={() => toggleReminderComplete(r.id)}
                  aria-label={r.completed ? 'Mark incomplete' : 'Mark complete'}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 6,
                    border: `2px solid ${r.completed ? 'var(--status-accepted)' : 'var(--border-default)'}`,
                    background: r.completed ? 'var(--status-accepted)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                    color: 'white',
                    fontSize: '0.75rem',
                    transition: 'all 0.15s',
                  }}
                >
                  {r.completed ? '✓' : ''}
                </button>

                {/* Icon */}
                <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>{typeIcon(r.type)}</span>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9375rem', textDecoration: r.completed ? 'line-through' : 'none' }}>
                    {r.title}
                  </div>
                  {app && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      🏢 {app.companyName} — {app.jobTitle}
                    </div>
                  )}
                </div>

                {/* Badge */}
                <span
                  className="badge"
                  style={{ background: badge.bg, color: badge.color, flexShrink: 0 }}
                >
                  {badge.label}
                </span>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.375rem', flexShrink: 0 }}>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => { setEditingReminder(r); setShowForm(true); }}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => setDeleteId(r.id)}
                    title="Delete"
                    style={{ color: 'var(--color-error)' }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <ReminderForm
          onClose={() => { setShowForm(false); setEditingReminder(null); }}
          editing={editingReminder}
        />
      )}

      {deleteId && (
        <ConfirmDialog
          title="Delete Reminder?"
          message="This will permanently remove this reminder."
          confirmLabel="Delete"
          onConfirm={async () => { await deleteReminder(deleteId); setDeleteId(null); }}
          onCancel={() => setDeleteId(null)}
          danger
        />
      )}
    </div>
  );
}
