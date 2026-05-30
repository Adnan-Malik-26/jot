# Jot — Job Application Tracker: Implementation Plan

## Overview

**Jot** is a single-user, web-based job application tracker with a rich feature set including a Kanban board, calendar view, analytics, reminders, and export capabilities. The stack is chosen for free-tier hosting on Vercel with zero-cost persistence.

---

## Architecture Decision

| Concern | Choice | Rationale |
|---|---|---|
| Framework | **Next.js 14 (App Router)** | SSR/SSG + API routes in one project; ideal for Vercel deployment |
| Language | **TypeScript** | Type safety across models, API, and UI |
| Styling | **Vanilla CSS + CSS Variables** | Full design control; dark mode via `prefers-color-scheme` + toggle |
| State | **Zustand** | Lightweight global state for apps, filters, reminders |
| Persistence | **LocalStorage + IndexedDB** (via `idb`) | Fully client-side; no backend cost; works offline |
| Authentication | **Simple session via `localStorage` + hashed password** | Single-user; no OAuth/DB needed |
| Charts | **Recharts** | Lightweight, composable React charts |
| Kanban DnD | **`@dnd-kit/core`** | Modern, accessible drag-and-drop |
| Calendar | **`react-big-calendar`** | Full-featured calendar component |
| Export | **`xlsx` + `papaparse`** | Excel and CSV export |
| Deployment | **Vercel (free tier)** | CI/CD from GitHub; custom domain support |

> [!IMPORTANT]
> All data is stored **client-side** (IndexedDB). There is no backend server or database. This means data is tied to the browser, but it also means **zero hosting cost** and no API keys required. For the future, a Supabase (free tier) integration path is documented at the end.

---

## Open Questions

> [!NOTE]
> These are design decisions I've made on your behalf. Please review and flag any changes before I begin implementation.

1. **Persistence**: Data will be stored in **IndexedDB** (browser storage). This means if you clear browser data, applications will be lost. Would you like a **JSON backup/restore** feature as a safety net?
2. **Reminders**: Browser-native **Notification API** will be used for reminders (requires permission). Alternatively, reminders can be shown as in-app banners only. Which do you prefer?
3. **Auth**: Password is hashed with SHA-256 client-side and stored in `localStorage`. There is no server-side auth — this is suitable for a personal tool. Acceptable?
4. **Mobile Kanban**: On mobile, the Kanban board will stack columns vertically with drag-and-drop still enabled. Alternatively, I can add a toggle to switch to list view on mobile.

---

## Proposed Changes

### Phase 1 — Project Scaffolding

#### [NEW] Project Root (`/home/adnanmalik/Dev/projects/jot/`)

Bootstrap the Next.js application:

```
npx create-next-app@latest ./ --typescript --app --no-tailwind --src-dir --import-alias "@/*"
```

Install dependencies:
```
npm install zustand idb recharts @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities react-big-calendar xlsx papaparse date-fns
npm install -D @types/papaparse @types/react-big-calendar
```

---

### Phase 2 — Data Models & Storage Layer

#### [NEW] `src/lib/types.ts`
Central TypeScript definitions:

```ts
export type ApplicationStatus =
  | 'Wishlist' | 'Applied' | 'OA' | 'Interview Scheduled'
  | 'Interview Completed' | 'Offer Received' | 'Rejected'
  | 'Accepted' | 'Withdrawn';

export interface Application {
  id: string;                  // UUID
  companyName: string;
  jobTitle: string;
  applicationDate: string;     // ISO date string
  status: ApplicationStatus;
  location: string;
  salary?: string;
  jobPostingUrl: string;
  notes: string;
  contactPerson?: string;
  contactEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  applicationId: string;
  title: string;
  dueDate: string;
  type: 'follow-up' | 'interview' | 'oa-deadline' | 'application-deadline';
  completed: boolean;
}
```

#### [NEW] `src/lib/db.ts`
IndexedDB wrapper using `idb`:
- `getApplications()` — fetch all
- `saveApplication(app)` — upsert
- `deleteApplication(id)` — delete
- `getReminders()` — fetch all
- `saveReminder(reminder)` — upsert
- `deleteReminder(id)` — delete

#### [NEW] `src/lib/auth.ts`
- `hashPassword(password: string): Promise<string>` — SHA-256 via Web Crypto API
- `login(username, password): Promise<boolean>`
- `logout()`
- `isAuthenticated(): boolean`

Stored credentials: `{ username: "adnanmalik", passwordHash: "<sha256 of Adnan@123>" }`

#### [NEW] `src/store/useAppStore.ts`
Zustand store managing:
- `applications: Application[]`
- `reminders: Reminder[]`
- `searchQuery`, `statusFilter`, `dateFilter`, `sortField`, `sortDirection`
- `activeView: 'dashboard' | 'kanban' | 'calendar' | 'analytics' | 'reminders'`
- Actions: `addApplication`, `updateApplication`, `deleteApplication`, `setFilter`, `addReminder`, etc.

---

### Phase 3 — Design System

#### [NEW] `src/app/globals.css`
Full CSS custom property design system:

```css
:root {
  /* Brand palette */
  --color-primary: hsl(250, 84%, 60%);
  --color-primary-light: hsl(250, 84%, 75%);
  --color-accent: hsl(168, 76%, 48%);

  /* Surfaces */
  --surface-1: hsl(0, 0%, 100%);
  --surface-2: hsl(220, 20%, 97%);
  --surface-3: hsl(220, 18%, 93%);

  /* Text */
  --text-primary: hsl(220, 30%, 10%);
  --text-secondary: hsl(220, 15%, 40%);

  /* Status colors */
  --status-wishlist: hsl(220, 50%, 60%);
  --status-applied: hsl(200, 80%, 50%);
  --status-oa: hsl(280, 70%, 60%);
  --status-interview-scheduled: hsl(40, 90%, 55%);
  --status-interview-completed: hsl(35, 85%, 50%);
  --status-offer: hsl(145, 70%, 45%);
  --status-rejected: hsl(0, 70%, 55%);
  --status-accepted: hsl(155, 75%, 40%);
  --status-withdrawn: hsl(220, 20%, 55%);
}

[data-theme="dark"] {
  --surface-1: hsl(222, 25%, 10%);
  --surface-2: hsl(222, 22%, 14%);
  --surface-3: hsl(222, 20%, 18%);
  --text-primary: hsl(220, 20%, 92%);
  --text-secondary: hsl(220, 15%, 60%);
}
```

Typography: **Inter** from Google Fonts.

---

### Phase 4 — Page Structure (Next.js App Router)

```
src/app/
├── layout.tsx               # Root layout with ThemeProvider, AuthGuard
├── globals.css
├── page.tsx                 # Redirect to /dashboard or /login
├── login/
│   └── page.tsx             # Login page
└── dashboard/
    ├── layout.tsx           # Sidebar + Topbar shell
    ├── page.tsx             # Dashboard overview
    ├── kanban/
    │   └── page.tsx
    ├── calendar/
    │   └── page.tsx
    ├── analytics/
    │   └── page.tsx
    └── reminders/
        └── page.tsx
```

---

### Phase 5 — Components

#### Core UI Components (`src/components/ui/`)
| Component | Description |
|---|---|
| `Button` | Primary / secondary / ghost variants |
| `Badge` | Status badge with color coding |
| `Modal` | Accessible dialog with backdrop |
| `Input`, `Select`, `Textarea` | Styled form elements |
| `Card` | Surface card with optional hover |
| `Tooltip` | Hover tooltip |
| `ConfirmDialog` | "Are you sure?" confirmation |
| `EmptyState` | Illustrated empty state |
| `LoadingSpinner` | Animated loader |

#### Feature Components (`src/components/features/`)

**Dashboard**
- `StatsCard` — Single metric (total, interviews, offers, rejections, success rate)
- `StatusDistributionChart` — Donut chart (Recharts)
- `RecentActivity` — Timeline of last 10 changes

**Application Management**
- `ApplicationTable` — Sortable, filterable table with row actions
- `ApplicationCard` — Card variant for mobile
- `ApplicationForm` — Add/Edit form in a modal
- `SearchAndFilter` — Search input + status filter + date range + sort

**Kanban**
- `KanbanBoard` — 9-column board
- `KanbanColumn` — Droppable column with count badge
- `KanbanCard` — Draggable application card

**Calendar**
- `CalendarView` — `react-big-calendar` wrapper with custom event rendering
- `EventTooltip` — Event hover details

**Analytics**
- `TrendChart` — Line chart: applications over time
- `MonthlyInterviewsChart` — Bar chart
- `RatesGauge` — Offer rate & rejection rate
- `StatusPieChart` — Interactive pie chart

**Reminders**
- `ReminderList` — Grouped by due date
- `ReminderForm` — Create/edit reminder linked to an application
- `ReminderBell` — Topbar icon with overdue count badge

**Export**
- `ExportMenu` — Dropdown with CSV / Excel options

---

### Phase 6 — Feature Implementation Details

#### Authentication Flow
1. App loads → check `isAuthenticated()` in `localStorage`
2. If not authenticated → redirect to `/login`
3. Login page validates credentials against hardcoded hash
4. On success → set session flag → redirect to `/dashboard`
5. Topbar has a "Sign Out" button

#### Kanban Drag-and-Drop
- `@dnd-kit/core` with `DndContext` wrapping the board
- Each `KanbanColumn` is a `useDroppable` target
- Each `KanbanCard` is a `useDraggable` source
- On drop: update `application.status` → persist to IndexedDB → update Zustand store
- Smooth CSS transition on card movement

#### Calendar Events
Events shown:
- Application date (type: "Applied")
- Interviews (status = "Interview Scheduled" or "Interview Completed")
- Reminders (all active reminders with `dueDate`)

Color-coded by event type. Clicking opens the linked application or reminder.

#### Analytics Calculations
| Metric | Formula |
|---|---|
| Success Rate | `(Accepted / Total) × 100` |
| Offer Rate | `(Offer Received + Accepted) / Total × 100` |
| Rejection Rate | `Rejected / Total × 100` |
| Interview Conversion | `Interviews / Applied × 100` |

#### Export
- **CSV**: `papaparse` — serialize `Application[]` to CSV string → download
- **Excel**: `xlsx` — create workbook with a styled header row → download as `.xlsx`
- Fields exported: all Application fields

---

### Phase 7 — Responsive Layout

| Breakpoint | Layout |
|---|---|
| Desktop (≥1024px) | Sidebar navigation + full content area |
| Tablet (768–1023px) | Collapsible sidebar (icon-only) |
| Mobile (<768px) | Bottom tab navigation; Table → Card view; Kanban → scrollable horizontal |

---

### Phase 8 — Dark Mode

- CSS `[data-theme]` attribute on `<html>` element
- Toggle button in Topbar saves preference to `localStorage`
- Respects OS preference on first load (`prefers-color-scheme`)
- All components use CSS variables — zero per-component dark mode logic

---

### Phase 9 — Deployment on Vercel (Free Tier)

#### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "feat: initial Jot implementation"
git remote add origin https://github.com/YOUR_USERNAME/jot.git
git push -u origin main
```

#### Step 2 — Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) and sign up (free)
2. Click **"Add New Project"** → Import your GitHub repo
3. Vercel auto-detects Next.js — no config needed
4. Click **Deploy** → Live in ~2 minutes
5. Vercel assigns a free URL: `https://jot-YOUR_USERNAME.vercel.app`

#### Step 3 — Custom Domain (Optional, Free)
- In Vercel dashboard → Settings → Domains
- Add a domain you own (Vercel provides free SSL)
- Or use the free `*.vercel.app` subdomain

#### Step 4 — Continuous Deployment
- Every `git push` to `main` → Vercel auto-deploys
- Preview deployments on every PR/branch

> [!NOTE]
> Since all data is stored in the browser (IndexedDB), the Vercel deployment is purely a static/SSR host. There is no database to configure. The app works offline after first load.

---

## Project File Tree (Final)

```
jot/
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── dashboard/
│   │       ├── layout.tsx
│   │       ├── page.tsx
│   │       ├── kanban/page.tsx
│   │       ├── calendar/page.tsx
│   │       ├── analytics/page.tsx
│   │       └── reminders/page.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Tooltip.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   └── EmptyState.tsx
│   │   └── features/
│   │       ├── dashboard/
│   │       ├── applications/
│   │       ├── kanban/
│   │       ├── calendar/
│   │       ├── analytics/
│   │       ├── reminders/
│   │       └── export/
│   ├── lib/
│   │   ├── types.ts
│   │   ├── db.ts
│   │   ├── auth.ts
│   │   ├── export.ts
│   │   └── utils.ts
│   └── store/
│       └── useAppStore.ts
├── public/
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## Verification Plan

### Build Verification
```bash
npm run build   # Must complete with 0 errors
```

### Manual Verification Checklist
- [ ] Login with `adnanmalik` / `Adnan@123` succeeds; wrong credentials rejected
- [ ] Add, edit, delete an application — persists across page refresh
- [ ] All 9 status badges display correct colors
- [ ] Kanban: drag card from "Applied" to "Interview Scheduled" — updates status
- [ ] Calendar: application date appears as event; clicking opens details
- [ ] Analytics: charts render correctly with sample data
- [ ] Reminder: create reminder, overdue badge appears in topbar
- [ ] Export CSV and Excel — files download correctly
- [ ] Search by company name, filter by status — table filters in real-time
- [ ] Dark mode toggle persists across refresh
- [ ] Mobile layout: sidebar collapses, bottom nav appears
- [ ] Vercel deployment is live and functional

---

## Future Enhancements (Not in Scope)

- **Supabase backend** — multi-device sync via Supabase free tier (PostgreSQL + Auth)
- **Email reminders** — via Resend or Nodemailer on Vercel Edge Functions
- **Chrome extension** — one-click "Add to Jot" from job posting pages
- **AI suggestions** — GPT-powered cover letter drafts per application