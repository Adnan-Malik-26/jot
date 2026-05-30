export type ApplicationStatus =
  | 'Wishlist'
  | 'Applied'
  | 'OA'
  | 'Interview Scheduled'
  | 'Interview Completed'
  | 'Offer Received'
  | 'Rejected'
  | 'Accepted'
  | 'Withdrawn';

export const ALL_STATUSES: ApplicationStatus[] = [
  'Wishlist',
  'Applied',
  'OA',
  'Interview Scheduled',
  'Interview Completed',
  'Offer Received',
  'Rejected',
  'Accepted',
  'Withdrawn',
];

export interface Application {
  id: string;
  companyName: string;
  jobTitle: string;
  applicationDate: string; // ISO date string YYYY-MM-DD
  status: ApplicationStatus;
  location: string;
  salary?: string;
  jobPostingUrl: string;
  notes: string;
  contactPerson?: string;
  contactEmail?: string;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
}

export type ReminderType =
  | 'follow-up'
  | 'interview'
  | 'oa-deadline'
  | 'application-deadline';

export interface Reminder {
  id: string;
  applicationId: string;
  title: string;
  dueDate: string; // ISO date string
  type: ReminderType;
  completed: boolean;
  createdAt: string;
}

export type SortField =
  | 'companyName'
  | 'jobTitle'
  | 'applicationDate'
  | 'status'
  | 'updatedAt';

export type SortDirection = 'asc' | 'desc';

export type ActiveView =
  | 'dashboard'
  | 'applications'
  | 'kanban'
  | 'calendar'
  | 'analytics'
  | 'reminders';
