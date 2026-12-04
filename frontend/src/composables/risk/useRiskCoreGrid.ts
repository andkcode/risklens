import { computed, type Ref } from 'vue';
import type { RiskMetricsData } from '../../types/risk';

export function useRiskCoreGrid(metrics: Readonly<Ref<RiskMetricsData>>) {
  const dialDashOffset = computed(() => {
    const maxScore = 100;
    const totalLength = 120;
    const clampedScore = Math.max(0, Math.min(metrics.value.overallScore, maxScore));
    return totalLength - (clampedScore / maxScore) * totalLength;
  });

  return { dialDashOffset };
}
