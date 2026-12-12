/**
 * A report is described once, as plain data, and rendered twice: as a CSV file and as a
 * styled PDF. Builders for each screen live next to this file.
 */
export type ReportTone = 'low' | 'medium' | 'high' | 'gain' | 'loss' | 'neutral';

export type ReportCell = string | number | null | undefined;

export interface ReportKpi {
  label: string;
  value: string;
  /** Change or secondary figure, e.g. "+8.24%" */
  change?: string;
  note?: string;
  /** Small tag in the corner of the tile, e.g. the timeframe "1M" */
  badge?: string;
  tone?: ReportTone;
}

export interface ReportColumn {
  header: string;
  align?: 'left' | 'right' | 'center';
  /**
   * risk: High / Medium / Low get their colour; delta: a leading + or - is coloured;
   * strong: bold text.
   */
  kind?: 'text' | 'risk' | 'delta' | 'strong';
  /** Relative width; columns without one share what is left */
  width?: number;
}

export interface ReportSection {
  title: string;
  description?: string;
  kpis?: ReportKpi[];
  columns?: ReportColumn[];
  rows?: ReportCell[][];
  paragraphs?: string[];
}

export interface Report {
  /** Small caption in the page header, e.g. "Portfolio report" */
  kind: string;
  title: string;
  subtitle?: string;
  meta: { label: string; value: string }[];
  sections: ReportSection[];
  /** File name without extension */
  fileBase: string;
  generatedAt: Date;
}

export type ReportFormat = 'csv' | 'pdf';
