'use client';

import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { exportToCSV, exportToExcel } from '@/lib/export';

export default function ExportMenu() {
  const { applications } = useAppStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div className="export-menu" ref={ref}>
      <button
        className="btn btn-secondary"
        onClick={() => setOpen((o) => !o)}
        id="export-menu-btn"
        aria-haspopup="true"
        aria-expanded={open}
      >
        ↓ Export
      </button>
      {open && (
        <div className="export-dropdown" role="menu">
          <button
            className="export-dropdown-item"
            role="menuitem"
            id="export-csv-btn"
            onClick={() => {
              exportToCSV(applications);
              setOpen(false);
            }}
          >
            📄 Export as CSV
          </button>
          <button
            className="export-dropdown-item"
            role="menuitem"
            id="export-excel-btn"
            onClick={() => {
              exportToExcel(applications);
              setOpen(false);
            }}
          >
            📊 Export as Excel
          </button>
        </div>
      )}
    </div>
  );
}
