import { csvCell } from '../utils/downloadCsv';
import { formatGenerated } from './format';
import type { Report } from './types';

/**
 * CSV layout: a title block, then one titled table per section, separated by blank lines.
 * Highlights become a Metric / Value / Change / Note table, paragraphs become Note rows.
 */
export function reportToCsv(report: Report): string {
  const line = (...cells: (string | number | null | undefined)[]) => cells.map(csvCell).join(',');
  const out: string[] = [line('RiskLens', report.kind), line('Report', report.title)];
  if (report.subtitle) out.push(line('Description', report.subtitle));
  out.push(line('Generated', formatGenerated(report.generatedAt)));
  for (const item of report.meta) out.push(line(item.label, item.value));

  for (const section of report.sections) {
    out.push('', line(section.title.toUpperCase()));
    if (section.description) out.push(line(section.description));

    if (section.kpis?.length) {
      out.push(line('Metric', 'Value', 'Change', 'Note'));
      for (const kpi of section.kpis) {
        const note = [kpi.note, kpi.badge].filter(Boolean).join(' · ');
        out.push(line(kpi.label, kpi.value, kpi.change, note));
      }
    }
    if (section.columns && section.rows?.length) {
      out.push(line(...section.columns.map((column) => column.header)));
      for (const row of section.rows) out.push(line(...row));
    }
    if (section.paragraphs?.length) {
      for (const text of section.paragraphs) out.push(line(text));
    }
    if (!section.kpis?.length && !section.rows?.length && !section.paragraphs?.length) {
      out.push(line('No data available.'));
    }
  }
  // BOM so Excel reads the file as UTF-8
  return `﻿${out.join('\r\n')}\r\n`;
}
