import type { ReportTone } from './types';

const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatGenerated(date: Date): string {
  return dateTime.format(date);
}

export function formatIsoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatDateTimeText(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateTime.format(date);
}

export function levelTone(level: string): ReportTone {
  const key = level.toLowerCase();
  if (key === 'high') return 'high';
  if (key === 'medium') return 'medium';
  if (key === 'low') return 'low';
  return 'neutral';
}

/** Gain/loss tone from the sign of a formatted amount ("+$1,200", "-3.8%"). */
export function signTone(value: string | undefined): ReportTone {
  if (!value) return 'neutral';
  const trimmed = value.trim();
  if (trimmed.startsWith('+')) return 'gain';
  if (/^[-−]/.test(trimmed)) return 'loss';
  return 'neutral';
}

export function titleCase(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}
