import { Application } from '@/lib/types';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

const EXPORT_FIELDS: (keyof Application)[] = [
  'companyName',
  'jobTitle',
  'applicationDate',
  'status',
  'location',
  'salary',
  'jobPostingUrl',
  'notes',
  'contactPerson',
  'contactEmail',
  'createdAt',
  'updatedAt',
];

const HEADERS: Record<keyof Application, string> = {
  id: 'ID',
  companyName: 'Company Name',
  jobTitle: 'Job Title',
  applicationDate: 'Application Date',
  status: 'Status',
  location: 'Location',
  salary: 'Salary',
  jobPostingUrl: 'Job Posting URL',
  notes: 'Notes',
  contactPerson: 'Contact Person',
  contactEmail: 'Contact Email',
  createdAt: 'Created At',
  updatedAt: 'Updated At',
};

function toRows(applications: Application[]): Record<string, string>[] {
  return applications.map((app) => {
    const row: Record<string, string> = {};
    for (const field of EXPORT_FIELDS) {
      row[HEADERS[field]] = (app[field] as string) ?? '';
    }
    return row;
  });
}

export function exportToCSV(applications: Application[]): void {
  const rows = toRows(applications);
  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, 'jot-applications.csv');
}

export function exportToExcel(applications: Application[]): void {
  const rows = toRows(applications);
  const ws = XLSX.utils.json_to_sheet(rows);

  // Style header row
  const range = XLSX.utils.decode_range(ws['!ref'] ?? 'A1');
  for (let c = range.s.c; c <= range.e.c; c++) {
    const cell = XLSX.utils.encode_cell({ r: 0, c });
    if (ws[cell]) {
      ws[cell].s = {
        font: { bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '6C47FF' } },
        alignment: { horizontal: 'center' },
      };
    }
  }

  // Auto column widths
  ws['!cols'] = EXPORT_FIELDS.map((f) => ({
    wch: Math.max(HEADERS[f].length, 15),
  }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Applications');
  XLSX.writeFile(wb, 'jot-applications.xlsx');
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
