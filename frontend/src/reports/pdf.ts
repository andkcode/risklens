import type { jsPDF } from 'jspdf';
import { formatGenerated, signTone } from './format';
import type {
  Report,
  ReportCell,
  ReportColumn,
  ReportKpi,
  ReportSection,
  ReportTone,
} from './types';

type Rgb = [number, number, number];

const COLOR = {
  navy: [16, 26, 39] as Rgb,
  accent: [44, 103, 220] as Rgb,
  text: [28, 38, 52] as Rgb,
  muted: [107, 120, 138] as Rgb,
  line: [220, 226, 234] as Rgb,
  zebra: [247, 249, 252] as Rgb,
  tile: [241, 245, 250] as Rgb,
  white: [255, 255, 255] as Rgb,
};

const TONE: Record<ReportTone, Rgb> = {
  low: [18, 143, 98],
  gain: [18, 143, 98],
  medium: [190, 120, 8],
  high: [208, 56, 72],
  loss: [208, 56, 72],
  neutral: COLOR.text,
};

const PAGE = { width: 210, height: 297, margin: 14, footer: 14 };
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2;

/** The built-in PDF fonts only cover Latin-1: swap symbols that are outside it. */
function safe(value: ReportCell): string {
  return String(value ?? '')
    .replace(/[▲↑]/g, '+')
    .replace(/[▼↓]/g, '-')
    .replace(/−/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/→/g, '->')
    .replace(/[^\u0009\u000A -ÿ–—…•]/g, '?');
}

function riskTone(value: string): ReportTone {
  const key = value.toLowerCase();
  return key === 'high' ? 'high' : key === 'medium' ? 'medium' : key === 'low' ? 'low' : 'neutral';
}

interface Cursor {
  doc: jsPDF;
  y: number;
}

function setFill(doc: jsPDF, color: Rgb) {
  doc.setFillColor(color[0], color[1], color[2]);
}
function setText(doc: jsPDF, color: Rgb) {
  doc.setTextColor(color[0], color[1], color[2]);
}
function setDraw(doc: jsPDF, color: Rgb) {
  doc.setDrawColor(color[0], color[1], color[2]);
}

function ensureSpace(cursor: Cursor, height: number) {
  if (cursor.y + height > PAGE.height - PAGE.footer - 4) {
    cursor.doc.addPage();
    cursor.y = PAGE.margin + 4;
  }
}

function drawCover(cursor: Cursor, report: Report) {
  const { doc } = cursor;
  setFill(doc, COLOR.navy);
  doc.rect(0, 0, PAGE.width, 26, 'F');
  setFill(doc, COLOR.accent);
  doc.rect(0, 26, PAGE.width, 1.2, 'F');

  // Wordmark: accent square with a bar chart glyph, then the name
  setFill(doc, COLOR.accent);
  doc.roundedRect(PAGE.margin, 8.5, 9, 9, 2, 2, 'F');
  setFill(doc, COLOR.white);
  doc.rect(PAGE.margin + 2, 13, 1.3, 3, 'F');
  doc.rect(PAGE.margin + 4, 10.8, 1.3, 5.2, 'F');
  doc.rect(PAGE.margin + 6, 12, 1.3, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  setText(doc, COLOR.white);
  doc.text('RiskLens', PAGE.margin + 12, 15.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, [160, 175, 195]);
  doc.text(safe(report.kind).toUpperCase(), PAGE.width - PAGE.margin, 12.5, { align: 'right' });
  doc.setFontSize(7.5);
  setText(doc, [120, 138, 162]);
  doc.text(`Generated ${formatGenerated(report.generatedAt)}`, PAGE.width - PAGE.margin, 17.5, {
    align: 'right',
  });

  let y = 40;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  setText(doc, COLOR.navy);
  const titleLines = doc.splitTextToSize(safe(report.title), CONTENT_WIDTH) as string[];
  doc.text(titleLines, PAGE.margin, y);
  y += titleLines.length * 8;

  if (report.subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    setText(doc, COLOR.muted);
    const lines = doc.splitTextToSize(safe(report.subtitle), CONTENT_WIDTH) as string[];
    doc.text(lines, PAGE.margin, y);
    y += lines.length * 4.6;
  }
  y += 3;

  // Meta grid: label above value, four per row
  const items = report.meta;
  const perRow = 4;
  const cellWidth = CONTENT_WIDTH / perRow;
  for (let index = 0; index < items.length; index += perRow) {
    items.slice(index, index + perRow).forEach((item, column) => {
      const x = PAGE.margin + column * cellWidth;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      setText(doc, COLOR.muted);
      doc.text(safe(item.label).toUpperCase(), x, y);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      setText(doc, COLOR.text);
      const value = doc.splitTextToSize(safe(item.value), cellWidth - 3) as string[];
      doc.text(value[0] ?? '', x, y + 4.6);
    });
    y += 11;
  }

  setDraw(doc, COLOR.line);
  doc.setLineWidth(0.3);
  doc.line(PAGE.margin, y - 3, PAGE.width - PAGE.margin, y - 3);
  cursor.y = y + 4;
}

function drawSectionHeading(cursor: Cursor, section: ReportSection) {
  const { doc } = cursor;
  // Keep the heading together with the start of its content (tile row, or table head and rows)
  const content = section.kpis?.length ? 30 : section.rows?.length ? 34 : 16;
  ensureSpace(cursor, content + (section.description ? 6 : 0));
  setFill(doc, COLOR.accent);
  doc.roundedRect(PAGE.margin, cursor.y - 4.2, 1.3, 5.4, 0.6, 0.6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  setText(doc, COLOR.navy);
  doc.text(safe(section.title), PAGE.margin + 4, cursor.y);
  cursor.y += 2;
  if (section.description) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    setText(doc, COLOR.muted);
    const lines = doc.splitTextToSize(safe(section.description), CONTENT_WIDTH - 4) as string[];
    cursor.y += 4.2;
    doc.text(lines, PAGE.margin + 4, cursor.y);
    cursor.y += (lines.length - 1) * 3.8;
  }
  cursor.y += 5;
}

function drawKpis(cursor: Cursor, kpis: ReportKpi[]) {
  const { doc } = cursor;
  const perRow = Math.min(4, kpis.length);
  const gap = 3;
  const width = (CONTENT_WIDTH - gap * (perRow - 1)) / perRow;
  const height = 22;

  for (let index = 0; index < kpis.length; index += perRow) {
    ensureSpace(cursor, height + 2);
    kpis.slice(index, index + perRow).forEach((kpi, column) => {
      const x = PAGE.margin + column * (width + gap);
      const y = cursor.y;
      setFill(doc, COLOR.tile);
      doc.roundedRect(x, y, width, height, 2, 2, 'F');
      const tone = kpi.tone ?? 'neutral';
      if (tone !== 'neutral') {
        setFill(doc, TONE[tone]);
        doc.roundedRect(x, y + 3, 0.9, height - 6, 0.4, 0.4, 'F');
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      setText(doc, COLOR.muted);
      const badgeWidth = kpi.badge ? doc.getTextWidth(safe(kpi.badge)) + 3 : 0;
      doc.text(
        (doc.splitTextToSize(safe(kpi.label), width - 8 - badgeWidth) as string[])[0] ?? '',
        x + 4,
        y + 6,
      );
      if (kpi.badge) {
        doc.setFontSize(7);
        setText(doc, COLOR.accent);
        doc.text(safe(kpi.badge), x + width - 4, y + 6, { align: 'right' });
        doc.setFontSize(7.5);
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      setText(doc, tone === 'neutral' ? COLOR.navy : TONE[tone]);
      doc.text(
        (doc.splitTextToSize(safe(kpi.value), width - 8) as string[])[0] ?? '',
        x + 4,
        y + 13.5,
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      if (kpi.change) {
        setText(doc, TONE[signTone(kpi.change)]);
        doc.text(safe(kpi.change), x + 4, y + 18.5);
      }
      if (kpi.note) {
        setText(doc, COLOR.muted);
        const offset = kpi.change ? doc.getTextWidth(safe(kpi.change)) + 2 : 0;
        const room = width - 8 - offset;
        const note = (doc.splitTextToSize(safe(kpi.note), Math.max(room, 12)) as string[])[0] ?? '';
        doc.text(note, x + 4 + offset, y + 18.5);
      }
    });
    cursor.y += height + gap;
  }
  cursor.y += 5;
}

/** Columns that carry nothing (all blank or a dash) only take room away from real ones. */
function withoutEmptyColumns(columns: ReportColumn[], rows: ReportCell[][]) {
  const keep = columns.map((_, index) =>
    rows.some((row) => {
      const cell = String(row[index] ?? '').trim();
      return cell !== '' && cell !== '-';
    }),
  );
  return {
    columns: columns.filter((_, index) => keep[index]),
    rows: rows.map((row) => row.filter((_, index) => keep[index])),
  };
}

async function drawTable(
  cursor: Cursor,
  allColumns: ReportColumn[],
  allRows: ReportCell[][],
): Promise<void> {
  const { columns, rows } = withoutEmptyColumns(allColumns, allRows);
  const { default: autoTable } = await import('jspdf-autotable');
  const { doc } = cursor;
  // Every column has a weight; the ones without an explicit width count as 20
  const weights = columns.map((column) => column.width ?? 20);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  autoTable(doc, {
    startY: cursor.y,
    margin: { left: PAGE.margin, right: PAGE.margin, bottom: PAGE.footer + 4, top: PAGE.margin },
    head: [columns.map((column) => safe(column.header))],
    body: rows.map((row) => row.map(safe)),
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      textColor: COLOR.text,
      cellPadding: { top: 2.4, bottom: 2.4, left: 2.6, right: 2.6 },
      lineColor: COLOR.line,
      lineWidth: { top: 0, right: 0, left: 0, bottom: 0.15 },
      overflow: 'linebreak',
      valign: 'middle',
    },
    headStyles: {
      fillColor: COLOR.navy,
      textColor: COLOR.white,
      fontStyle: 'bold',
      fontSize: 7.8,
      lineWidth: 0,
    },
    alternateRowStyles: { fillColor: COLOR.zebra },
    columnStyles: Object.fromEntries(
      columns.map((column, index) => [
        index,
        {
          halign: column.align ?? 'left',
          cellWidth: (CONTENT_WIDTH * weights[index]) / totalWeight,
        },
      ]),
    ),
    didParseCell(data) {
      const column = columns[data.column.index];
      if (!column) return;
      if (data.section === 'head') {
        data.cell.styles.halign = column.align ?? 'left';
        return;
      }
      const text = String(data.cell.raw ?? '');
      if (column.kind === 'risk') {
        data.cell.styles.textColor = TONE[riskTone(text)];
        data.cell.styles.fontStyle = 'bold';
      } else if (column.kind === 'delta') {
        data.cell.styles.textColor = TONE[signTone(text)];
      } else if (column.kind === 'strong') {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.textColor = COLOR.navy;
      }
    },
  });
  cursor.y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
}

function drawParagraphs(cursor: Cursor, paragraphs: string[]) {
  const { doc } = cursor;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  for (const paragraph of paragraphs) {
    const lines = doc.splitTextToSize(safe(paragraph), CONTENT_WIDTH - 8) as string[];
    const height = lines.length * 4.6 + 8;
    ensureSpace(cursor, height);
    setFill(doc, COLOR.tile);
    doc.roundedRect(PAGE.margin, cursor.y, CONTENT_WIDTH, height, 2, 2, 'F');
    setFill(doc, COLOR.accent);
    doc.roundedRect(PAGE.margin, cursor.y + 3, 0.9, height - 6, 0.4, 0.4, 'F');
    setText(doc, COLOR.text);
    doc.text(lines, PAGE.margin + 5, cursor.y + 6.2);
    cursor.y += height + 4;
  }
}

function drawEmpty(cursor: Cursor) {
  const { doc } = cursor;
  ensureSpace(cursor, 12);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  setText(doc, COLOR.muted);
  doc.text('No data available.', PAGE.margin + 4, cursor.y);
  cursor.y += 10;
}

function drawFooters(doc: jsPDF, report: Report) {
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    setDraw(doc, COLOR.line);
    doc.setLineWidth(0.3);
    doc.line(
      PAGE.margin,
      PAGE.height - PAGE.footer,
      PAGE.width - PAGE.margin,
      PAGE.height - PAGE.footer,
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    setText(doc, COLOR.muted);
    doc.text(
      `RiskLens  |  ${safe(report.kind)}  |  ${formatGenerated(report.generatedAt)}`,
      PAGE.margin,
      PAGE.height - PAGE.footer + 5,
    );
    doc.text(`Page ${page} of ${pages}`, PAGE.width - PAGE.margin, PAGE.height - PAGE.footer + 5, {
      align: 'right',
    });
  }
}

/** Renders the report as a styled A4 PDF. jsPDF is loaded on demand, not with the app. */
export async function reportToPdf(report: Report): Promise<Blob> {
  const { jsPDF: PdfDocument } = await import('jspdf');
  const doc = new PdfDocument({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  doc.setProperties({
    title: safe(report.title),
    subject: safe(report.kind),
    author: 'RiskLens',
    creator: 'RiskLens',
  });

  const cursor: Cursor = { doc, y: 0 };
  drawCover(cursor, report);

  for (const section of report.sections) {
    drawSectionHeading(cursor, section);
    let drawn = false;
    if (section.kpis?.length) {
      drawKpis(cursor, section.kpis);
      drawn = true;
    }
    if (section.paragraphs?.length) {
      drawParagraphs(cursor, section.paragraphs);
      drawn = true;
    }
    if (section.columns && section.rows?.length) {
      await drawTable(cursor, section.columns, section.rows);
      drawn = true;
    }
    if (!drawn) drawEmpty(cursor);
    cursor.y += 2;
  }

  drawFooters(doc, report);
  return doc.output('blob');
}
