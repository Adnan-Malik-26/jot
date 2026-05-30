'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { isAuthenticated, logout } from '@/lib/auth';
import { useAppStore } from '@/store/useAppStore';
import Link from 'next/link';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊', view: 'dashboard' },
  { href: '/dashboard/applications', label: 'Applications', icon: '📋', view: 'applications' },
  { href: '/dashboard/kanban', label: 'Kanban', icon: '🗂️', view: 'kanban' },
  { href: '/dashboard/calendar', label: 'Calendar', icon: '📅', view: 'calendar' },
  { href: '/dashboard/analytics', label: 'Analytics', icon: '📈', view: 'analytics' },
  { href: '/dashboard/reminders', label: 'Reminders', icon: '🔔', view: 'reminders' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { loadData, isLoaded, getOverdueReminderCount } = useAppStore();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Auth guard
  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login');
    }
  }, [router]);

  // Load data
  useEffect(() => {
    if (!isLoaded) loadData();
  }, [isLoaded, loadData]);

  // Theme init
  useEffect(() => {
    const saved = localStorage.getItem('jot_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const t = (saved as 'light' | 'dark') || (prefersDark ? 'dark' : 'light');
    setTheme(t);
    document.documentElement.setAttribute('data-theme', t);
  }, []);

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('jot_theme', next);
    document.documentElement.setAttribute('data-theme', next);
  }

  function handleLogout() {
    logout();
    router.replace('/login');
  }

  const overdueCount = getOverdueReminderCount();

  function getPageTitle() {
    const item = NAV_ITEMS.find((n) => pathname === n.href || pathname.startsWith(n.href + '/'));
    return item?.label ?? 'Dashboard';
  }

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className={`sidebar${sidebarCollapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">J</div>
          {!sidebarCollapsed && (
            <span className="sidebar-logo-label" style={{ fontWeight: 800, fontSize: '1.125rem', color: 'var(--text-primary)' }}>
              Jot
            </span>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}>
                <button
                  className={`nav-item${isActive ? ' active' : ''}`}
                  title={sidebarCollapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="nav-item-icon">{item.icon}</span>
                  {!sidebarCollapsed && (
                    <span className="nav-item-label">
                      {item.label}
                      {item.view === 'reminders' && overdueCount > 0 && (
                        <span
                          style={{
                            marginLeft: '0.5rem',
                            background: 'var(--color-error)',
                            color: 'white',
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            borderRadius: '999px',
                            padding: '1px 6px',
                          }}
                        >
                          {overdueCount}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            className="nav-item"
            onClick={handleLogout}
            title={sidebarCollapsed ? 'Sign Out' : undefined}
            id="logout-btn"
          >
            <span className="nav-item-icon">🚪</span>
            {!sidebarCollapsed && <span className="nav-item-label">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className={`main-content${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
        {/* Topbar */}
        <header className="topbar">
          <button
            className="btn btn-ghost btn-icon mobile-menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
            style={{ marginRight: '0.5rem' }}
          >
            ☰
          </button>
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            style={{ display: 'flex' }}
            id="sidebar-toggle"
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>

          <h1 className="topbar-title">{getPageTitle()}</h1>

          <div className="topbar-actions">
            {overdueCount > 0 && (
              <Link href="/dashboard/reminders">
                <button
                  className="reminder-bell-btn"
                  aria-label={`${overdueCount} overdue reminders`}
                  id="reminder-bell"
                >
                  🔔
                  <span className="reminder-badge">{overdueCount > 9 ? '9+' : overdueCount}</span>
                </button>
              </Link>
            )}

            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              id="theme-toggle"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </header>

        {/* Mobile overlay */}
        {mobileOpen && (
          <div
            onClick={() => setMobileOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'var(--surface-overlay)',
              zIndex: 99,
              backdropFilter: 'blur(2px)',
            }}
          />
        )}

        {/* Page */}
        <main className="page-content page-enter">
          {children}
        </main>

        {/* Mobile bottom nav */}
        <nav className="bottom-nav" aria-label="Mobile navigation">
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} style={{ flex: 1, display: 'contents' }}>
                <button className={`bottom-nav-item${isActive ? ' active' : ''}`}>
                  <span style={{ fontSize: '1.25rem' }}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
