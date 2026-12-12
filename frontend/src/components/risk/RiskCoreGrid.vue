<script setup lang="ts">
import { toRef } from 'vue';
import { useRiskCoreGrid } from '../../composables/risk/useRiskCoreGrid';
import type { RiskMetricsData } from '../../types/risk';
import KpiCard from '../kpi/KpiCard.vue';
import KpiValue from '../kpi/KpiValue.vue';
import KpiDelta from '../kpi/KpiDelta.vue';
import KpiGauge from '../kpi/KpiGauge.vue';
import KpiSegmentBar from '../kpi/KpiSegmentBar.vue';
import KpiMeter from '../kpi/KpiMeter.vue';
import KpiStats from '../kpi/KpiStats.vue';
import { KPI_TONE_VAR } from '../kpi/kpiTone';
import RiskIcons from '../icons/RiskIcons.vue';

// Each card runs its own entrance (ui-enter with a stagger). The parent view puts ui-enter
// on this root; it is deliberately not forwarded so the grid does not animate twice.
defineOptions({ inheritAttrs: false });

const props = defineProps<{
  metrics: RiskMetricsData;
}>();

const {
  overallTone,
  varStats,
  varCaption,
  scoreChange,
  heatmapTone,
  heatmapFooter,
  heatmapSegments,
  varShare,
  stressShare,
} = useRiskCoreGrid(toRef(props, 'metrics'));
</script>

<template>
  <div class="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 md:gap-6 xl:grid-cols-4">
    <!-- Overall risk score -->
    <KpiCard
      id="risk-kpi-score"
      class="ui-enter"
      style="--enter-delay: 0ms"
      label="Overall risk score"
      :tone="overallTone"
    >
      <template #icon>
        <RiskIcons name="shield" :size="16" aria-hidden="true" />
      </template>
      <template #badge>
        <span class="kpi-tone-chip rounded-md px-1.5 py-0.5 text-xs font-semibold">
          {{ metrics.overallLevel }}
        </span>
      </template>

      <template #visual>
        <KpiGauge :value="metrics.overallScore" label="Overall risk score" caption="of 100" />
      </template>

      <template #footer>
        <p
          class="kpi-tone-text font-mono tabular-nums"
          :style="{ '--kpi-tone': KPI_TONE_VAR[scoreChange.tone] }"
        >
          <span v-if="scoreChange.direction" aria-hidden="true">
            {{ scoreChange.direction === 'up' ? '▲' : '▼' }}
          </span>
          {{ scoreChange.text }}
        </p>
      </template>
    </KpiCard>

    <!-- Value at risk -->
    <KpiCard
      id="risk-kpi-var"
      class="ui-enter"
      style="--enter-delay: 60ms"
      label="Value at risk (VaR)"
      tone="loss"
    >
      <template #icon>
        <RiskIcons name="alert-triangle" :size="16" aria-hidden="true" />
      </template>
      <!-- Confidence and horizon are shown in the stat grid below -->
      <template #badge>
        <KpiDelta :value="metrics.varPercentage" tone="loss" direction="down" />
      </template>

      <KpiValue :value="metrics.varAmount" :caption="varCaption" />

      <template #visual>
        <KpiMeter
          v-if="varShare !== null"
          :value="varShare"
          label="Value at risk as a share of portfolio value"
          caption="of portfolio value"
        />
        <KpiStats v-if="varStats.length" :items="varStats" />
      </template>

      <template v-if="metrics.varMethodology" #footer>{{ metrics.varMethodology }}</template>
    </KpiCard>

    <!-- Stress test -->
    <KpiCard
      id="risk-kpi-stress"
      class="ui-enter"
      style="--enter-delay: 120ms"
      label="Stress test simulation"
      tone="high"
    >
      <template #icon>
        <RiskIcons name="activity" :size="16" aria-hidden="true" />
      </template>
      <template #badge>
        <KpiDelta
          v-if="stressShare !== null"
          :value="metrics.stressCrashPercent"
          tone="loss"
          direction="down"
        />
      </template>

      <KpiValue :value="metrics.stressAmount" :caption="metrics.stressScenario" />

      <template #visual>
        <KpiMeter
          v-if="stressShare !== null"
          :value="stressShare"
          label="Stress loss as a share of portfolio value"
          caption="of portfolio value"
        />
        <KpiStats
          :items="[
            { label: 'Drawdown', value: metrics.stressDrawdown },
            { label: 'Recovery', value: `${metrics.stressRecoveryMonths} mo.` },
          ]"
        />
      </template>

      <template v-if="metrics.stressSeverity" #footer>{{ metrics.stressSeverity }}</template>
    </KpiCard>

    <!-- Asset risk distribution -->
    <KpiCard
      id="risk-kpi-heatmap"
      class="ui-enter"
      style="--enter-delay: 180ms"
      label="Asset risk distribution"
      :tone="heatmapTone"
    >
      <template #icon>
        <RiskIcons name="grid" :size="16" aria-hidden="true" />
      </template>

      <KpiValue :value="String(metrics.heatmapAssetsCount)" unit="assets" caption="By risk level" />

      <template #visual>
        <KpiSegmentBar
          v-if="heatmapSegments.length"
          :segments="heatmapSegments"
          label="Asset risk distribution"
        />
      </template>

      <template #footer>{{ heatmapFooter }}</template>
    </KpiCard>
  </div>
</template>
