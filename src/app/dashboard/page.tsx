'use client';

import { useAppStore } from '@/store/useAppStore';
import { computeStats, getRecentActivity, formatDate } from '@/lib/utils';
import { ALL_STATUSES } from '@/lib/types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import ExportMenu from '@/components/features/export/ExportMenu';
import Link from 'next/link';

const STATUS_CHART_COLORS = [
  '#6C47FF', '#0EA5E9', '#A855F7', '#F59E0B',
  '#F97316', '#22C55E', '#EF4444', '#10B981', '#94A3B8',
];

const STAT_CONFIGS = [
  { key: 'total', label: 'Total Applications', icon: '📋', color: 'var(--color-primary)', bg: 'var(--color-primary-bg)' },
  { key: 'interviews', label: 'Interviews', icon: '🎤', color: 'var(--status-interview-scheduled)', bg: 'var(--status-interview-scheduled-bg)' },
  { key: 'offers', label: 'Offers', icon: '🎉', color: 'var(--status-offer)', bg: 'var(--status-offer-bg)' },
  { key: 'rejections', label: 'Rejections', icon: '❌', color: 'var(--status-rejected)', bg: 'var(--status-rejected-bg)' },
  { key: 'successRate', label: 'Success Rate', icon: '🏆', color: 'var(--status-accepted)', bg: 'var(--status-accepted-bg)', suffix: '%' },
];

export default function DashboardPage() {
  const { applications, reminders, openAddForm } = useAppStore();
  const stats = computeStats(applications);
  const recent = getRecentActivity(applications, 8);
  const pending = reminders.filter((r) => !r.completed).length;

  // Status distribution for pie chart
  const statusData = ALL_STATUSES
    .map((status) => ({
      name: status,
      value: applications.filter((a) => a.status === status).length,
    }))
    .filter((d) => d.value > 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div className="section-header">
        <div>
          <h2 className="section-title">Overview</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Your job search at a glance
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <ExportMenu />
          <button className="btn btn-primary" onClick={openAddForm} id="add-application-btn">
            + Add Application
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {STAT_CONFIGS.map(({ key, label, icon, color, bg, suffix = '' }) => (
          <div
            key={key}
            className="stat-card"
            style={{ '--stat-color': color, '--stat-bg': bg } as React.CSSProperties}
          >
            <div className="stat-icon">{icon}</div>
            <div className="stat-value">
              {(stats as Record<string, number>)[key]}{suffix}
            </div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
        <div
          className="stat-card"
          style={{ '--stat-color': 'var(--color-accent)', '--stat-bg': 'hsl(168, 76%, 92%)' } as React.CSSProperties}
        >
          <div className="stat-icon">🔔</div>
          <div className="stat-value">{pending}</div>
          <div className="stat-label">Pending Reminders</div>
        </div>
      </div>

      {/* Charts + Activity Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        {/* Status Distribution */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '0.9375rem', fontWeight: 700 }}>
            Applications by Status
          </h3>
          {statusData.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon">📊</div>
              <p className="empty-state-desc">Add applications to see status distribution</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={entry.name} fill={STATUS_CHART_COLORS[index % STATUS_CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface-1)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--text-primary)',
                    fontSize: '0.8125rem',
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}
                  iconSize={8}
                  iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700 }}>Recent Activity</h3>
            <Link href="/dashboard/applications">
              <button className="btn btn-ghost btn-sm">View all →</button>
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon">📝</div>
              <p className="empty-state-desc">No applications yet. Add your first one!</p>
              <button className="btn btn-primary btn-sm" onClick={openAddForm}>
                + Add Application
              </button>
            </div>
          ) : (
            <div className="activity-list">
              {recent.map((app) => (
                <div key={app.id} className="activity-item">
                  <div
                    className="activity-dot"
                    style={{
                      background: `var(--status-${app.status.toLowerCase().replace(/ /g, '-')}, var(--color-primary))`,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {app.companyName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {app.jobTitle}
                    </div>
                  </div>
                  <div style={{ flexShrink: 0, textAlign: 'right' }}>
                    <span
                      className="badge"
                      style={{
                        background: `var(--status-${app.status.toLowerCase().replace(/ /g, '-')}-bg, var(--color-primary-bg))`,
                        color: `var(--status-${app.status.toLowerCase().replace(/ /g, '-')}, var(--color-primary))`,
                        fontSize: '0.65rem',
                      }}
                    >
                      {app.status}
                    </span>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: '0.2rem' }}>
                      {formatDate(app.applicationDate)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick-action links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        {[
          { href: '/dashboard/applications', icon: '📋', label: 'All Applications', desc: `${applications.length} total` },
          { href: '/dashboard/kanban', icon: '🗂️', label: 'Kanban Board', desc: 'Drag & drop' },
          { href: '/dashboard/calendar', icon: '📅', label: 'Calendar', desc: 'Key dates' },
          { href: '/dashboard/analytics', icon: '📈', label: 'Analytics', desc: 'Trends & insights' },
        ].map((item) => (
          <Link key={item.href} href={item.href}>
            <div
              className="card card-hover"
              style={{
                padding: '1.25rem',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <span style={{ fontSize: '1.5rem' }}>{item.icon}</span>
              <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{item.label}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
