'use client';

import { create } from 'zustand';
import {
  Application,
  ApplicationStatus,
  Reminder,
  SortDirection,
  SortField,
  ActiveView,
} from '@/lib/types';
import {
  getApplications,
  saveApplication,
  deleteApplication as dbDeleteApplication,
  getReminders,
  saveReminder,
  deleteReminder as dbDeleteReminder,
} from '@/lib/db';
import { generateId, sortApplications, filterApplications } from '@/lib/utils';

interface AppState {
  // Data
  applications: Application[];
  reminders: Reminder[];
  isLoaded: boolean;

  // Navigation
  activeView: ActiveView;

  // Filters
  searchQuery: string;
  statusFilter: ApplicationStatus | '';
  dateFrom: string;
  dateTo: string;
  sortField: SortField;
  sortDirection: SortDirection;

  // UI state
  selectedApplicationId: string | null;
  isFormOpen: boolean;
  editingApplicationId: string | null;

  // Actions — Data loading
  loadData: () => Promise<void>;

  // Actions — Applications
  addApplication: (
    data: Omit<Application, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  updateApplication: (
    id: string,
    data: Partial<Omit<Application, 'id' | 'createdAt'>>
  ) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
  updateStatus: (id: string, status: ApplicationStatus) => Promise<void>;

  // Actions — Reminders
  addReminder: (
    data: Omit<Reminder, 'id' | 'createdAt'>
  ) => Promise<void>;
  updateReminder: (
    id: string,
    data: Partial<Omit<Reminder, 'id' | 'createdAt'>>
  ) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  toggleReminderComplete: (id: string) => Promise<void>;

  // Actions — Filters & navigation
  setSearchQuery: (q: string) => void;
  setStatusFilter: (s: ApplicationStatus | '') => void;
  setDateFrom: (d: string) => void;
  setDateTo: (d: string) => void;
  setSortField: (f: SortField) => void;
  setSortDirection: (d: SortDirection) => void;
  setActiveView: (v: ActiveView) => void;
  setSelectedApplication: (id: string | null) => void;
  openAddForm: () => void;
  openEditForm: (id: string) => void;
  closeForm: () => void;

  // Derived
  getFilteredApplications: () => Application[];
  getApplicationById: (id: string) => Application | undefined;
  getOverdueReminderCount: () => number;
}

export const useAppStore = create<AppState>((set, get) => ({
  applications: [],
  reminders: [],
  isLoaded: false,
  activeView: 'dashboard',
  searchQuery: '',
  statusFilter: '',
  dateFrom: '',
  dateTo: '',
  sortField: 'applicationDate',
  sortDirection: 'desc',
  selectedApplicationId: null,
  isFormOpen: false,
  editingApplicationId: null,

  loadData: async () => {
    try {
      const [applications, reminders] = await Promise.all([
        getApplications(),
        getReminders(),
      ]);
      set({ applications, reminders, isLoaded: true });
    } catch (e) {
      console.error('Failed to load data from IndexedDB:', e);
      set({ isLoaded: true });
    }
  },

  addApplication: async (data) => {
    const now = new Date().toISOString();
    const app: Application = {
      ...data,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    await saveApplication(app);
    set((s) => ({ applications: [...s.applications, app] }));
  },

  updateApplication: async (id, data) => {
    const existing = get().applications.find((a) => a.id === id);
    if (!existing) return;
    const updated: Application = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await saveApplication(updated);
    set((s) => ({
      applications: s.applications.map((a) => (a.id === id ? updated : a)),
    }));
  },

  deleteApplication: async (id) => {
    await dbDeleteApplication(id);
    set((s) => ({
      applications: s.applications.filter((a) => a.id !== id),
      reminders: s.reminders.filter((r) => r.applicationId !== id),
    }));
  },

  updateStatus: async (id, status) => {
    await get().updateApplication(id, { status });
  },

  addReminder: async (data) => {
    const reminder: Reminder = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    await saveReminder(reminder);
    set((s) => ({ reminders: [...s.reminders, reminder] }));
  },

  updateReminder: async (id, data) => {
    const existing = get().reminders.find((r) => r.id === id);
    if (!existing) return;
    const updated: Reminder = { ...existing, ...data };
    await saveReminder(updated);
    set((s) => ({
      reminders: s.reminders.map((r) => (r.id === id ? updated : r)),
    }));
  },

  deleteReminder: async (id) => {
    await dbDeleteReminder(id);
    set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) }));
  },

  toggleReminderComplete: async (id) => {
    const reminder = get().reminders.find((r) => r.id === id);
    if (!reminder) return;
    await get().updateReminder(id, { completed: !reminder.completed });
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setDateFrom: (dateFrom) => set({ dateFrom }),
  setDateTo: (dateTo) => set({ dateTo }),
  setSortField: (sortField) => set({ sortField }),
  setSortDirection: (sortDirection) => set({ sortDirection }),
  setActiveView: (activeView) => set({ activeView }),
  setSelectedApplication: (selectedApplicationId) =>
    set({ selectedApplicationId }),
  openAddForm: () => set({ isFormOpen: true, editingApplicationId: null }),
  openEditForm: (id) => set({ isFormOpen: true, editingApplicationId: id }),
  closeForm: () =>
    set({ isFormOpen: false, editingApplicationId: null }),

  getFilteredApplications: () => {
    const { applications, searchQuery, statusFilter, dateFrom, dateTo, sortField, sortDirection } =
      get();
    const filtered = filterApplications(
      applications,
      searchQuery,
      statusFilter,
      dateFrom,
      dateTo
    );
    return sortApplications(filtered, sortField, sortDirection);
  },

  getApplicationById: (id) => get().applications.find((a) => a.id === id),

  getOverdueReminderCount: () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return get().reminders.filter(
      (r) => !r.completed && new Date(r.dueDate) < today
    ).length;
  },
}));
