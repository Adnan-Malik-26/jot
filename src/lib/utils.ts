import { Application, Reminder } from '@/lib/types';

export function generateId(): string {
  return crypto.randomUUID();
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    Wishlist: 'var(--status-wishlist)',
    Applied: 'var(--status-applied)',
    OA: 'var(--status-oa)',
    'Interview Scheduled': 'var(--status-interview-scheduled)',
    'Interview Completed': 'var(--status-interview-completed)',
    'Offer Received': 'var(--status-offer)',
    Rejected: 'var(--status-rejected)',
    Accepted: 'var(--status-accepted)',
    Withdrawn: 'var(--status-withdrawn)',
  };
  return map[status] ?? 'var(--text-secondary)';
}

export function getStatusBg(status: string): string {
  const map: Record<string, string> = {
    Wishlist: 'var(--status-wishlist-bg)',
    Applied: 'var(--status-applied-bg)',
    OA: 'var(--status-oa-bg)',
    'Interview Scheduled': 'var(--status-interview-scheduled-bg)',
    'Interview Completed': 'var(--status-interview-completed-bg)',
    'Offer Received': 'var(--status-offer-bg)',
    Rejected: 'var(--status-rejected-bg)',
    Accepted: 'var(--status-accepted-bg)',
    Withdrawn: 'var(--status-withdrawn-bg)',
  };
  return map[status] ?? 'var(--surface-3)';
}

export function isOverdue(dueDate: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(dueDate) < today;
}

export function isDueToday(dueDate: string): boolean {
  const today = new Date();
  const due = new Date(dueDate);
  return (
    today.getFullYear() === due.getFullYear() &&
    today.getMonth() === due.getMonth() &&
    today.getDate() === due.getDate()
  );
}

export function getDaysUntil(dueDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  const diff = due.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function computeStats(applications: Application[]) {
  const total = applications.length;
  const interviews = applications.filter(
    (a) =>
      a.status === 'Interview Scheduled' || a.status === 'Interview Completed'
  ).length;
  const offers = applications.filter(
    (a) => a.status === 'Offer Received' || a.status === 'Accepted'
  ).length;
  const rejections = applications.filter((a) => a.status === 'Rejected').length;
  const accepted = applications.filter((a) => a.status === 'Accepted').length;
  const successRate = total > 0 ? Math.round((accepted / total) * 100) : 0;
  const offerRate = total > 0 ? Math.round((offers / total) * 100) : 0;
  const rejectionRate = total > 0 ? Math.round((rejections / total) * 100) : 0;
  const interviewConversion =
    total > 0 ? Math.round((interviews / total) * 100) : 0;

  return {
    total,
    interviews,
    offers,
    rejections,
    accepted,
    successRate,
    offerRate,
    rejectionRate,
    interviewConversion,
  };
}

export function groupByStatus(applications: Application[]) {
  const groups: Record<string, Application[]> = {};
  for (const app of applications) {
    if (!groups[app.status]) groups[app.status] = [];
    groups[app.status].push(app);
  }
  return groups;
}

export function sortApplications(
  apps: Application[],
  field: string,
  direction: 'asc' | 'desc'
): Application[] {
  return [...apps].sort((a, b) => {
    const aVal = (a as unknown as Record<string, string>)[field] ?? '';
    const bVal = (b as unknown as Record<string, string>)[field] ?? '';
    const cmp = aVal.localeCompare(bVal);
    return direction === 'asc' ? cmp : -cmp;
  });
}

export function filterApplications(
  apps: Application[],
  query: string,
  statusFilter: string,
  dateFrom: string,
  dateTo: string
): Application[] {
  return apps.filter((app) => {
    const q = query.toLowerCase();
    const matchesQuery =
      !q ||
      app.companyName.toLowerCase().includes(q) ||
      app.jobTitle.toLowerCase().includes(q);

    const matchesStatus = !statusFilter || app.status === statusFilter;

    const matchesDateFrom =
      !dateFrom || app.applicationDate >= dateFrom;
    const matchesDateTo =
      !dateTo || app.applicationDate <= dateTo;

    return matchesQuery && matchesStatus && matchesDateFrom && matchesDateTo;
  });
}

export function getRecentActivity(
  applications: Application[],
  limit = 10
): Application[] {
  return [...applications]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit);
}

export function getApplicationTrend(
  applications: Application[]
): { month: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const app of applications) {
    const month = app.applicationDate.slice(0, 7); // YYYY-MM
    counts[month] = (counts[month] ?? 0) + 1;
  }
  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));
}

export function getMonthlyInterviews(
  applications: Application[]
): { month: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const app of applications) {
    if (
      app.status === 'Interview Scheduled' ||
      app.status === 'Interview Completed'
    ) {
      const month = app.applicationDate.slice(0, 7);
      counts[month] = (counts[month] ?? 0) + 1;
    }
  }
  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));
}

export function getPendingReminders(reminders: Reminder[]): Reminder[] {
  return reminders.filter((r) => !r.completed);
}

export function getOverdueReminders(reminders: Reminder[]): Reminder[] {
  return reminders.filter((r) => !r.completed && isOverdue(r.dueDate));
}
