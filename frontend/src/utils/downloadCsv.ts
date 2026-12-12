export type CsvRow = Record<string, unknown>;

export interface CsvSection {
  /** Printed above the section, e.g. "Positions". Omitted for a single-table file. */
  title?: string;
  rows: CsvRow[];
}

/** UTF-8 byte order mark: without it Excel opens non-ASCII text as garbage. */
const BOM = '﻿';

export function csvCell(value: unknown): string {
  let text =
    value === null || value === undefined
      ? ''
      : Array.isArray(value)
        ? value.join(' ')
        : typeof value === 'object'
          ? JSON.stringify(value)
          : String(value);
  // A cell that starts like a formula would run in a spreadsheet; mark it as plain text.
  // Signed amounts such as "-14.5%" or "+$1,200" stay untouched.
  if (/^[=@\t\r]/.test(text) || /^[+-][A-Za-z(=@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function tableToLines(rows: CsvRow[]): string[] {
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return [
    headers.map(csvCell).join(','),
    ...rows.map((row) => headers.map((header) => csvCell(row[header])).join(',')),
  ];
}

/** Builds the CSV text. Empty sections are skipped; sections are separated by a blank line. */
export function buildCsv(sections: CsvSection[]): string {
  const filled = sections.filter((section) => section.rows.length > 0);
  if (filled.length === 0) throw new Error('No data available to export.');

  const blocks = filled.map((section) => {
    const lines = tableToLines(section.rows);
    return section.title ? [csvCell(section.title), ...lines].join('\r\n') : lines.join('\r\n');
  });
  return BOM + blocks.join('\r\n\r\n') + '\r\n';
}

export function downloadCsv(filename: string, rows: CsvRow[]): void {
  downloadCsvSections(filename, [{ rows }]);
}

/** One file, several tables: each with its own title and column set. */
export function downloadCsvSections(filename: string, sections: CsvSection[]): void {
  downloadBlob(new Blob([buildCsv(sections)], { type: 'text/csv;charset=utf-8' }), filename);
}

export function downloadBlob(blob: Blob, filename: string): void {
  if (blob.size === 0) throw new Error('The downloaded file is empty.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
  // Revoke later: some browsers start the download after the click handler returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** File name from a Content-Disposition header, or the fallback. */
export function filenameFromDisposition(header: unknown, fallback: string): string {
  if (typeof header !== 'string') return fallback;
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header)?.[1];
  const plain = /filename="?([^";]+)"?/i.exec(header)?.[1];
  try {
    const name = (encoded ? decodeURIComponent(encoded) : plain)?.trim();
    // Never trust a path from the server
    return name ? name.replace(/[\\/]/g, '_') : fallback;
  } catch {
    return fallback;
  }
}
