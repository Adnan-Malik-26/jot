'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { ALL_STATUSES, Application, ApplicationStatus } from '@/lib/types';

export default function ApplicationForm() {
  const { isFormOpen, editingApplicationId, closeForm, addApplication, updateApplication, getApplicationById } =
    useAppStore();

  const editing = editingApplicationId ? getApplicationById(editingApplicationId) : null;

  const [form, setForm] = useState({
    companyName: '',
    jobTitle: '',
    applicationDate: new Date().toISOString().split('T')[0],
    status: 'Applied' as ApplicationStatus,
    location: '',
    salary: '',
    jobPostingUrl: '',
    notes: '',
    contactPerson: '',
    contactEmail: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      setForm({
        companyName: editing.companyName,
        jobTitle: editing.jobTitle,
        applicationDate: editing.applicationDate,
        status: editing.status,
        location: editing.location,
        salary: editing.salary ?? '',
        jobPostingUrl: editing.jobPostingUrl,
        notes: editing.notes,
        contactPerson: editing.contactPerson ?? '',
        contactEmail: editing.contactEmail ?? '',
      });
    } else {
      setForm({
        companyName: '',
        jobTitle: '',
        applicationDate: new Date().toISOString().split('T')[0],
        status: 'Applied',
        location: '',
        salary: '',
        jobPostingUrl: '',
        notes: '',
        contactPerson: '',
        contactEmail: '',
      });
    }
  }, [editing, isFormOpen]);

  if (!isFormOpen) return null;

  function handleChange(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        companyName: form.companyName.trim(),
        jobTitle: form.jobTitle.trim(),
        applicationDate: form.applicationDate,
        status: form.status,
        location: form.location.trim(),
        salary: form.salary.trim() || undefined,
        jobPostingUrl: form.jobPostingUrl.trim(),
        notes: form.notes.trim(),
        contactPerson: form.contactPerson.trim() || undefined,
        contactEmail: form.contactEmail.trim() || undefined,
      };
      if (editing) {
        await updateApplication(editing.id, data);
      } else {
        await addApplication(data);
      }
      closeForm();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeForm()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="modal-header">
          <h2 id="form-title" style={{ fontSize: '1.125rem', fontWeight: 700 }}>
            {editing ? '✏️ Edit Application' : '➕ Add Application'}
          </h2>
          <button className="btn btn-ghost btn-icon" onClick={closeForm} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="company" className="form-label">Company Name *</label>
                <input
                  id="company"
                  type="text"
                  className="form-input"
                  value={form.companyName}
                  onChange={(e) => handleChange('companyName', e.target.value)}
                  placeholder="e.g. Google"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="jobTitle" className="form-label">Job Title *</label>
                <input
                  id="jobTitle"
                  type="text"
                  className="form-input"
                  value={form.jobTitle}
                  onChange={(e) => handleChange('jobTitle', e.target.value)}
                  placeholder="e.g. Software Engineer"
                  required
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="appDate" className="form-label">Application Date *</label>
                <input
                  id="appDate"
                  type="date"
                  className="form-input"
                  value={form.applicationDate}
                  onChange={(e) => handleChange('applicationDate', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="status" className="form-label">Status *</label>
                <select
                  id="status"
                  className="form-select"
                  value={form.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  required
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="location" className="form-label">Job Location *</label>
                <input
                  id="location"
                  type="text"
                  className="form-input"
                  value={form.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="e.g. Remote, New York, NY"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="salary" className="form-label">Salary (optional)</label>
                <input
                  id="salary"
                  type="text"
                  className="form-input"
                  value={form.salary}
                  onChange={(e) => handleChange('salary', e.target.value)}
                  placeholder="e.g. $120,000 – $150,000"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="jobUrl" className="form-label">Job Posting URL *</label>
              <input
                id="jobUrl"
                type="url"
                className="form-input"
                value={form.jobPostingUrl}
                onChange={(e) => handleChange('jobPostingUrl', e.target.value)}
                placeholder="https://..."
                required
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="contactPerson" className="form-label">Contact Person (optional)</label>
                <input
                  id="contactPerson"
                  type="text"
                  className="form-input"
                  value={form.contactPerson}
                  onChange={(e) => handleChange('contactPerson', e.target.value)}
                  placeholder="e.g. Jane Smith"
                />
              </div>
              <div className="form-group">
                <label htmlFor="contactEmail" className="form-label">Contact Email (optional)</label>
                <input
                  id="contactEmail"
                  type="email"
                  className="form-input"
                  value={form.contactEmail}
                  onChange={(e) => handleChange('contactEmail', e.target.value)}
                  placeholder="jane@company.com"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="notes" className="form-label">Notes</label>
              <textarea
                id="notes"
                className="form-textarea"
                value={form.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Any notes about this application…"
                rows={3}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={closeForm} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving} id="save-application-btn">
              {saving ? (
                <>
                  <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                  Saving…
                </>
              ) : (
                editing ? 'Save Changes' : 'Add Application'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
