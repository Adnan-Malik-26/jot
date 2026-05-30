'use client';

import { useAppStore } from '@/store/useAppStore';
import { computeStats, getApplicationTrend, getMonthlyInterviews } from '@/lib/utils';
import { ALL_STATUSES } from '@/lib/types';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const PIE_COLORS = [
  '#6C47FF', '#0EA5E9', '#A855F7', '#F59E0B',
  '#F97316', '#22C55E', '#EF4444', '#10B981', '#94A3B8',
];

const CHART_TOOLTIP_STYLE = {
  background: 'var(--surface-1)',
  border: '1px solid var(--border-default)',
  borderRadius: '8px',
  color: 'var(--text-primary)',
  fontSize: '0.8125rem',
  boxShadow: '0 4px 12px hsla(0,0%,0%,0.15)',
};

export default function AnalyticsPage() {
  const { applications } = useAppStore();
  const stats = computeStats(applications);
  const trend = getApplicationTrend(applications);
  const monthlyInterviews = getMonthlyInterviews(applications);

  const statusDist = ALL_STATUSES
    .map((s) => ({ name: s, value: applications.filter((a) => a.status === s).length }))
    .filter((d) => d.value > 0);

  const rateData = [
    { name: 'Success Rate', value: stats.successRate, color: 'var(--status-accepted)' },
    { name: 'Offer Rate', value: stats.offerRate, color: 'var(--status-offer)' },
    { name: 'Rejection Rate', value: stats.rejectionRate, color: 'var(--status-rejected)' },
    { name: 'Interview Rate', value: stats.interviewConversion, color: 'var(--status-interview-scheduled)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Analytics</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Insights into your job search performance
          </p>
        </div>
      </div>

      {/* Rate cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {rateData.map((r) => (
          <div
            key={r.name}
            className="card"
            style={{ padding: '1.25rem' }}
          >
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.75rem' }}>
              {r.name}
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: r.color, marginBottom: '0.75rem' }}>
              {r.value}%
            </div>
            <div className="progress-bar-wrap">
              <div
                className="progress-bar-fill"
                style={{ width: `${r.value}%`, background: r.color }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        {/* Application Trend */}
        <div className="chart-card">
          <h3 className="chart-title">📈 Applications Over Time</h3>
          {trend.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon">📉</div>
              <p className="empty-state-desc">Add applications to see trend data</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trend} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} allowDecimals={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Applications"
                  stroke="var(--color-primary)"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: 'var(--color-primary)', strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Monthly Interviews */}
        <div className="chart-card">
          <h3 className="chart-title">🎤 Interviews Per Month</h3>
          {monthlyInterviews.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon">📊</div>
              <p className="empty-state-desc">No interview data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyInterviews} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} allowDecimals={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Bar
                  dataKey="count"
                  name="Interviews"
                  fill="var(--status-interview-scheduled)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status Distribution */}
        <div className="chart-card">
          <h3 className="chart-title">🥧 Status Distribution</h3>
          {statusDist.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon">📊</div>
              <p className="empty-state-desc">No data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={statusDist}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) =>
                    (percent ?? 0) > 0.05 ? `${name} ${((percent ?? 0) * 100).toFixed(0)}%` : ''
                  }
                  labelLine={false}
                >
                  {statusDist.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }} iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Summary table */}
        <div className="chart-card">
          <h3 className="chart-title">📋 Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { label: 'Total Applications', value: stats.total, color: 'var(--color-primary)' },
              { label: 'Interviews', value: stats.interviews, color: 'var(--status-interview-scheduled)' },
              { label: 'Offers Received', value: stats.offers, color: 'var(--status-offer)' },
              { label: 'Accepted', value: stats.accepted, color: 'var(--status-accepted)' },
              { label: 'Rejected', value: stats.rejections, color: 'var(--status-rejected)' },
            ].map((row) => (
              <div
                key={row.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.5rem 0',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{row.label}</span>
                <span style={{ fontWeight: 700, color: row.color, fontSize: '1.125rem' }}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
