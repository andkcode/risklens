import { downloadBlob } from '../utils/downloadCsv';
import { reportToCsv } from './csv';
import { reportToPdf } from './pdf';
import type { Report, ReportFormat } from './types';

export const REPORT_MIME: Record<ReportFormat, string> = {
  csv: 'text/csv; charset=utf-8',
  pdf: 'application/pdf',
};

export async function renderReport(report: Report, format: ReportFormat): Promise<Blob> {
  if (format === 'pdf') return reportToPdf(report);
  return new Blob([reportToCsv(report)], { type: REPORT_MIME.csv });
}

/** Renders the report and hands it to the browser; resolves to the saved file name. */
export async function downloadReport(report: Report, format: ReportFormat): Promise<string> {
  const filename = `${report.fileBase}.${format}`;
  downloadBlob(await renderReport(report, format), filename);
  return filename;
}
