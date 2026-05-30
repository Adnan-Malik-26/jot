import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Application, Reminder } from './types';

interface JotDB extends DBSchema {
  applications: {
    key: string;
    value: Application;
    indexes: { 'by-status': string; 'by-date': string };
  };
  reminders: {
    key: string;
    value: Reminder;
    indexes: { 'by-application': string; 'by-date': string };
  };
}

let dbPromise: Promise<IDBPDatabase<JotDB>> | null = null;

function getDB(): Promise<IDBPDatabase<JotDB>> {
  if (!dbPromise) {
    dbPromise = openDB<JotDB>('jot-db', 1, {
      upgrade(db) {
        const appStore = db.createObjectStore('applications', { keyPath: 'id' });
        appStore.createIndex('by-status', 'status');
        appStore.createIndex('by-date', 'applicationDate');

        const remStore = db.createObjectStore('reminders', { keyPath: 'id' });
        remStore.createIndex('by-application', 'applicationId');
        remStore.createIndex('by-date', 'dueDate');
      },
    });
  }
  return dbPromise;
}

export async function getApplications(): Promise<Application[]> {
  const db = await getDB();
  return db.getAll('applications');
}

export async function saveApplication(app: Application): Promise<void> {
  const db = await getDB();
  await db.put('applications', app);
}

export async function deleteApplication(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('applications', id);
}

export async function getReminders(): Promise<Reminder[]> {
  const db = await getDB();
  return db.getAll('reminders');
}

export async function saveReminder(reminder: Reminder): Promise<void> {
  const db = await getDB();
  await db.put('reminders', reminder);
}

export async function deleteReminder(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('reminders', id);
}

export async function exportAllData(): Promise<{
  applications: Application[];
  reminders: Reminder[];
}> {
  const [applications, reminders] = await Promise.all([
    getApplications(),
    getReminders(),
  ]);
  return { applications, reminders };
}
