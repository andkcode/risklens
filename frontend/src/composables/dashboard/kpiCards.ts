import type { MetricCardData } from '../../types/dashboard';
import { riskLevelTone, trendTone, type KpiTone } from '../../components/kpi/kpiTone';

export type DashboardKpiIcon = 'wallet' | 'gauge' | 'trending-down' | 'activity';

/** View model for one dashboard KPI card, built from a MetricCardData record. */
export interface DashboardKpi {
  id: string;
  label: string;
  tone: KpiTone;
  icon: DashboardKpiIcon;
  /** Set for risk score metrics: the badge shows the level, the gauge shows the score */
  riskLevel?: string;
  gauge?: { value: number; max: number; caption: string };
  /** Set for line and bar metrics */
  value?: string;
  delta?: string;
  deltaDirection: 'up' | 'down' | null;
  deltaTone?: KpiTone;
  sparkline?: number[];
  bars?: number[];
  /** Footer text, always shown so every card has the same strip */
  subtitle: string;
  timeframe?: string;
}

/** Splits a score such as "50 /100" into its score and maximum (default max 100). */
export function parseRiskScore(value: string): { score: number; max: number } {
  const [scorePart, maxPart] = value.split('/');
  const score = Number.parseFloat(scorePart);
  const max = maxPart === undefined ? Number.NaN : Number.parseFloat(maxPart);
  return {
    score: Number.isFinite(score) ? score : 0,
    max: Number.isFinite(max) && max > 0 ? max : 100,
  };
}

/** Sign of a preformatted change such as "+8.24%" or "−0.74%". Unsigned changes return null. */
function changeDirection(change?: string): 'up' | 'down' | null {
  const text = change?.trim() ?? '';
  if (text.startsWith('+')) return 'up';
  if (/^[-−]/.test(text)) return 'down';
  return null;
}

function pickIcon(metric: MetricCardData): DashboardKpiIcon {
  if (metric.riskLevel) return 'gauge';
  if (metric.chartType === 'bars') return 'activity';
  if (metric.chartType === 'line' && metric.isPositive === false) return 'trending-down';
  return 'wallet';
}

/** Chart values are unitless series, so they are shown as plain numbers. */
export function formatChartValue(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value);
}

export function toDashboardKpi(metric: MetricCardData, index: number): DashboardKpi {
  const base = {
    id: `dashboard-kpi-${index}`,
    label: metric.title,
    icon: pickIcon(metric),
    subtitle: metric.subtitle,
    timeframe: metric.timeframe,
  };

  if (metric.riskLevel) {
    const { score, max } = parseRiskScore(metric.value);
    return {
      ...base,
      tone: riskLevelTone(metric.riskLevel),
      riskLevel: metric.riskLevel,
      gauge: { value: score, max, caption: `of ${max}` },
      deltaDirection: null,
    };
  }

  const isLine = metric.chartType === 'line';
  const hasTrend = metric.isPositive !== undefined;

  return {
    ...base,
    // Line cards always follow the trend; bar cards only when the trend is known
    tone: isLine || hasTrend ? trendTone(metric.isPositive) : 'accent',
    value: metric.value,
    delta: metric.change,
    deltaDirection: changeDirection(metric.change),
    deltaTone: hasTrend ? trendTone(metric.isPositive) : undefined,
    sparkline: isLine && metric.chartData?.length ? metric.chartData : undefined,
    bars: metric.chartType === 'bars' && metric.chartData?.length ? metric.chartData : undefined,
  };
}

export function buildDashboardKpis(metrics: MetricCardData[]): DashboardKpi[] {
  return metrics.map(toDashboardKpi);
}
