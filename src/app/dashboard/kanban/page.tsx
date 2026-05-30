'use client';

import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
} from '@dnd-kit/core';
import { useDroppable } from '@dnd-kit/core';
import { useDraggable } from '@dnd-kit/core';
import { useAppStore } from '@/store/useAppStore';
import { ALL_STATUSES, Application, ApplicationStatus } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import ApplicationForm from '@/components/features/applications/ApplicationForm';

// ─── Kanban Card ────────────────────────────────────────────────
function KanbanCard({
  app,
  isDragging = false,
}: {
  app: Application;
  isDragging?: boolean;
}) {
  const { openEditForm } = useAppStore();
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: app.id,
    data: { app },
  });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`kanban-card${isDragging ? ' is-dragging' : ''}`}
      onClick={(e) => {
        // Only open edit if not dragging
        if (!transform) {
          e.stopPropagation();
          openEditForm(app.id);
        }
      }}
    >
      <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.35rem', lineHeight: 1.3 }}>
        {app.companyName}
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
        {app.jobTitle}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
          📅 {formatDate(app.applicationDate)}
        </span>
        {app.location && (
          <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            📍 {app.location}
          </span>
        )}
      </div>
      {app.salary && (
        <div style={{ fontSize: '0.7rem', color: 'var(--color-accent)', marginTop: '0.35rem', fontWeight: 600 }}>
          💰 {app.salary}
        </div>
      )}
    </div>
  );
}

// ─── Kanban Column ───────────────────────────────────────────────
const STATUS_COLORS: Record<string, string> = {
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

function KanbanColumn({
  status,
  apps,
  activeId,
}: {
  status: ApplicationStatus;
  apps: Application[];
  activeId: string | null;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: status });
  const color = STATUS_COLORS[status] ?? 'var(--color-primary)';

  return (
    <div
      ref={setNodeRef}
      className={`kanban-column${isOver ? ' is-over' : ''}`}
      style={{ minHeight: 200 }}
    >
      <div className="kanban-column-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              width: 8, height: 8, borderRadius: '50%',
              background: color, flexShrink: 0,
            }}
          />
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {status}
          </span>
        </div>
        <span
          style={{
            background: color,
            color: 'white',
            borderRadius: '999px',
            fontSize: '0.7rem',
            fontWeight: 700,
            padding: '2px 7px',
          }}
        >
          {apps.length}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        {apps.map((app) => (
          <KanbanCard key={app.id} app={app} isDragging={app.id === activeId} />
        ))}
        {apps.length === 0 && (
          <div
            style={{
              border: '2px dashed var(--border-default)',
              borderRadius: 'var(--radius-md)',
              padding: '1.5rem 1rem',
              textAlign: 'center',
              fontSize: '0.75rem',
              color: 'var(--text-tertiary)',
            }}
          >
            Drop here
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Board ───────────────────────────────────────────────────────
export default function KanbanPage() {
  const { applications, updateStatus, openAddForm } = useAppStore();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const grouped: Record<string, Application[]> = {};
  for (const status of ALL_STATUSES) {
    grouped[status] = applications.filter((a) => a.status === status);
  }

  const activeApp = activeId ? applications.find((a) => a.id === activeId) : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const app = applications.find((a) => a.id === active.id);
    if (!app) return;
    const newStatus = over.id as ApplicationStatus;
    if (app.status !== newStatus) {
      await updateStatus(app.id, newStatus);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Kanban Board</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Drag applications between statuses
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAddForm} id="kanban-add-btn">
          + Add Application
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="kanban-board">
          {ALL_STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              apps={grouped[status] ?? []}
              activeId={activeId}
            />
          ))}
        </div>

        <DragOverlay>
          {activeApp ? (
            <div
              className="kanban-card"
              style={{
                opacity: 1,
                boxShadow: 'var(--shadow-lg)',
                transform: 'rotate(2deg)',
                cursor: 'grabbing',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{activeApp.companyName}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{activeApp.jobTitle}</div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <ApplicationForm />
    </div>
  );
}
