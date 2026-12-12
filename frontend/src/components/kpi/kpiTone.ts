/**
 * Semantic tone of a KPI card. The tone sets the CSS variable `--kpi-tone` on the card,
 * and every KPI visual (icon tile, accent line, sparkline, gauge, bars) inherits it.
 */
export type KpiTone = 'neutral' | 'accent' | 'gain' | 'loss' | 'low' | 'medium' | 'high';

export const KPI_TONE_VAR: Record<KpiTone, string> = {
  neutral: 'var(--color-text-muted)',
  accent: 'var(--color-focus)',
  gain: 'var(--app-color-gain)',
  loss: 'var(--app-color-loss)',
  low: 'var(--app-color-risk-low)',
  medium: 'var(--app-color-risk-medium)',
  high: 'var(--app-color-risk-high)',
};

/** Score boundaries of the risk levels: below the first is Low, below the second Medium, else High. */
export const RISK_LEVEL_BOUNDS: readonly [number, number] = [30, 70];

/** Risk level of a 0–100 score. The one place that knows the boundaries. */
export function riskLevelFromScore(score: number): 'Low' | 'Medium' | 'High' {
  if (score < RISK_LEVEL_BOUNDS[0]) return 'Low';
  if (score < RISK_LEVEL_BOUNDS[1]) return 'Medium';
  return 'High';
}

/** Maps a risk level label ("Low" | "Medium" | "High", any case) to a tone. */
export function riskLevelTone(level: string | undefined | null): KpiTone {
  switch ((level ?? '').toLowerCase()) {
    case 'low':
      return 'low';
    case 'medium':
      return 'medium';
    case 'high':
    case 'severe':
      return 'high';
    default:
      return 'neutral';
  }
}

/** Gain / loss tone from a signed number or a sign flag. */
export function trendTone(positive: boolean | undefined | null): KpiTone {
  if (positive === undefined || positive === null) return 'neutral';
  return positive ? 'gain' : 'loss';
}

/** Inline style that applies a tone to any element using the kpi-tone-* classes. */
export function toneStyle(tone: KpiTone): Record<string, string> {
  return { '--kpi-tone': KPI_TONE_VAR[tone] };
}
