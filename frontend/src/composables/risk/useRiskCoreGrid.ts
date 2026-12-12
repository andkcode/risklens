import { computed, type Ref } from 'vue';
import type { RiskMetricsData, HeatmapStat } from '../../types/risk';
import { riskLevelTone, type KpiTone } from '../../components/kpi/kpiTone';

/** Fixed legend order for the asset risk distribution bar */
const LEVEL_ORDER: Record<string, number> = { High: 0, Medium: 1, Low: 2 };

export interface ScoreChangeView {
  text: string;
  tone: KpiTone;
  direction: 'up' | 'down' | null;
}

/** Reads the size of a signed percentage such as "-3.8%" or "−20%"; null when it is not a number. */
export function parsePercentShare(text: string | undefined): number | null {
  const value = Number.parseFloat((text ?? '').replace('−', '-'));
  return Number.isFinite(value) ? Math.abs(value) : null;
}

export function useRiskCoreGrid(metrics: Readonly<Ref<RiskMetricsData>>) {
  const overallTone = computed<KpiTone>(() => riskLevelTone(metrics.value.overallLevel));

  // A rising risk score is bad news, so an increase uses the loss tone and a decrease the gain tone.
  const scoreChange = computed<ScoreChangeView>(() => {
    const change = metrics.value.scoreChange;
    if (change === 0) {
      return { text: 'No change this week', tone: 'neutral', direction: null };
    }
    const rising = change > 0;
    return {
      text: `${rising ? '+' : ''}${change} pts this week`,
      tone: rising ? 'loss' : 'gain',
      direction: rising ? 'up' : 'down',
    };
  });

  const topStat = computed<HeatmapStat | undefined>(() =>
    metrics.value.heatmapStats.reduce<HeatmapStat | undefined>(
      (best, stat) => (!best || stat.percentage > best.percentage ? stat : best),
      undefined,
    ),
  );

  const heatmapTone = computed<KpiTone>(() => riskLevelTone(topStat.value?.level));

  const heatmapFooter = computed(() => {
    const top = topStat.value;
    return top ? `Highest exposure: ${top.level} · ${top.percentage}%` : 'No assets to show';
  });

  const heatmapSegments = computed(() =>
    [...metrics.value.heatmapStats]
      .sort((a, b) => (LEVEL_ORDER[a.level] ?? 99) - (LEVEL_ORDER[b.level] ?? 99))
      .map((stat) => ({
        label: stat.level,
        value: stat.percentage,
        tone: riskLevelTone(stat.level),
        hint: `${stat.count} ${stat.count === 1 ? 'asset' : 'assets'}`,
      })),
  );

  const varShare = computed(() => parsePercentShare(metrics.value.varPercentage));
  const stressShare = computed(() => parsePercentShare(metrics.value.stressCrashPercent));

  const varStats = computed(() => {
    const { varConfidence, varHorizonDays } = metrics.value;
    const items: { label: string; value: string }[] = [];
    if (varConfidence !== undefined)
      items.push({ label: 'Confidence', value: `${varConfidence}%` });
    if (varHorizonDays !== undefined) {
      items.push({
        label: 'Horizon',
        value: `${varHorizonDays} ${varHorizonDays === 1 ? 'day' : 'days'}`,
      });
    }
    return items;
  });
  const varCaption = computed(() => {
    const days = metrics.value.varHorizonDays;
    return days === undefined ? 'Potential loss' : `Potential ${days}-day loss`;
  });

  return {
    overallTone,
    varStats,
    varCaption,
    scoreChange,
    heatmapTone,
    heatmapFooter,
    heatmapSegments,
    varShare,
    stressShare,
  };
}
