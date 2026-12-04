export function downloadCsv(filename: string, rows: Record<string, unknown>[]): void {
  if (rows.length === 0) throw new Error('No data available to export.');

  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const escapeValue = (value: unknown): string => {
    const text =
      value === null || value === undefined
        ? ''
        : typeof value === 'object'
          ? JSON.stringify(value)
          : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };
  const content = [
    headers.map(escapeValue).join(','),
    ...rows.map((row) => headers.map((header) => escapeValue(row[header])).join(',')),
  ].join('\r\n');
  downloadBlob(new Blob([content], { type: 'text/csv;charset=utf-8' }), filename);
}

export function downloadBlob(blob: Blob, filename: string): void {
  if (blob.size === 0) throw new Error('The downloaded file is empty.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
