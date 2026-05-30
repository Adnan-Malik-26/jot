'use client';

import { useMemo } from 'react';
import { Calendar, dateFnsLocalizer, Event } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useAppStore } from '@/store/useAppStore';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

interface CalEvent extends Event {
  type: 'application' | 'interview' | 'reminder';
  id: string;
}

const EVENT_COLORS: Record<string, string> = {
  application: 'var(--status-applied)',
  interview: 'var(--status-interview-scheduled)',
  reminder: 'var(--color-primary)',
};

function EventComponent({ event }: { event: CalEvent }) {
  const colors: Record<string, string> = {
    application: '#0EA5E9',
    interview: '#F59E0B',
    reminder: '#6C47FF',
  };
  return (
    <div
      style={{
        background: colors[event.type] ?? '#6C47FF',
        borderRadius: 4,
        padding: '1px 6px',
        fontSize: '0.72rem',
        fontWeight: 600,
        color: 'white',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}
    >
      {event.title as string}
    </div>
  );
}

export default function CalendarPage() {
  const { applications, reminders } = useAppStore();

  const events = useMemo<CalEvent[]>(() => {
    const evs: CalEvent[] = [];

    for (const app of applications) {
      if (app.applicationDate) {
        evs.push({
          id: `app-${app.id}`,
          title: `📋 ${app.companyName} — ${app.jobTitle}`,
          start: new Date(app.applicationDate + 'T00:00:00'),
          end: new Date(app.applicationDate + 'T23:59:59'),
          allDay: true,
          type: 'application',
        });
      }
      if (
        app.status === 'Interview Scheduled' ||
        app.status === 'Interview Completed'
      ) {
        evs.push({
          id: `int-${app.id}`,
          title: `🎤 Interview: ${app.companyName}`,
          start: new Date(app.applicationDate + 'T00:00:00'),
          end: new Date(app.applicationDate + 'T23:59:59'),
          allDay: true,
          type: 'interview',
        });
      }
    }

    for (const rem of reminders) {
      if (!rem.completed && rem.dueDate) {
        evs.push({
          id: `rem-${rem.id}`,
          title: `🔔 ${rem.title}`,
          start: new Date(rem.dueDate + 'T00:00:00'),
          end: new Date(rem.dueDate + 'T23:59:59'),
          allDay: true,
          type: 'reminder',
        });
      }
    }

    return evs;
  }, [applications, reminders]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Calendar</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Application dates, interviews, and reminders
          </p>
        </div>
        {/* Legend */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {[
            { color: '#0EA5E9', label: 'Applied' },
            { color: '#F59E0B', label: 'Interview' },
            { color: '#6C47FF', label: 'Reminder' },
          ].map((l) => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: l.color, flexShrink: 0 }} />
              {l.label}
            </div>
          ))}
        </div>
      </div>

      <div style={{ height: 'calc(100vh - 220px)', minHeight: 500 }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          components={{ event: EventComponent as never }}
          style={{ height: '100%' }}
          views={['month', 'week', 'agenda']}
          defaultView="month"
          popup
          tooltipAccessor={(e) => (e as CalEvent).title as string}
        />
      </div>
    </div>
  );
}
