import type { CSSProperties } from 'vue';
import { riskLevelTone, type KpiTone } from '../components/kpi/kpiTone';
import type { ImpactType, RiskLevel, RiskMethod } from '../types/risk';

/** Same thresholds as the risk store: below 30 Low, below 70 Medium, otherwise High. */
export function scoreLevel(score: number): RiskLevel {
  if (score < 30) return 'Low';
  if (score < 70) return 'Medium';
  return 'High';
}

/** Tone for a 0-100 risk score (meter and number). */
export function scoreTone(score: number): KpiTone {
  return riskLevelTone(scoreLevel(score));
}

const impactToneMap: Record<ImpactType, KpiTone> = {
  danger: 'high',
  warning: 'medium',
  success: 'low',
};

/** Tone for an insight impact: high impact is high, protective factors are low. */
export function impactTone(type: ImpactType): KpiTone {
  return impactToneMap[type] ?? 'neutral';
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateTimeFormatter.format(date);
}

export function formatMethod(method?: RiskMethod): string {
  return method === 'HISTORICAL_VAR' ? 'Historical VaR' : 'Scoring';
}

/**
 * Cascade for the first six rows of a list only. Later rows render without motion,
 * so the whole entrance never exceeds 150ms.
 */
export function rowEnterStyle(index: number): CSSProperties | undefined {
  if (index >= 6) return undefined;
  return { '--enter-delay': `${index * 30}ms` } as CSSProperties;
}
