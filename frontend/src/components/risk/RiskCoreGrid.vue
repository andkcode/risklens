<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, toRef } from 'vue';
import { useRiskCoreGrid } from '../../composables/risk/useRiskCoreGrid';
import type { RiskLevel, RiskMetricsData } from '../../types/risk';
import BaseCard from '../BaseCard.vue';
import { getRiskBadgeClass, getRiskDotClass, getTrendColorClass } from '../../utils/riskStyle';

const props = defineProps<{
  metrics: RiskMetricsData;
}>();

const { dialDashOffset } = useRiskCoreGrid(toRef(props, 'metrics'));
const heatmapGrid = ref<HTMLElement | null>(null);
const heatmapWidth = ref(0);
let heatmapObserver: ResizeObserver | undefined;

const heatmapCells = computed(() =>
  props.metrics.heatmapStats.flatMap((stat) =>
    Array.from({ length: stat.count }, (_, index) => ({
      key: `${stat.level}-${index}`,
      level: stat.level,
    })),
  ),
);

const heatmapColumns = computed(() => {
  const total = heatmapCells.value.length;
  if (total === 0) return 1;

  const minimumColumns = Math.min(4, total);
  const maximumColumns = Math.min(
    total,
    Math.max(minimumColumns, Math.floor((heatmapWidth.value + 6) / 30)),
  );

  for (let columns = maximumColumns; columns >= minimumColumns; columns -= 1) {
    const lastRowCount = total % columns;
    if (lastRowCount === 0 || lastRowCount >= Math.ceil(columns / 2)) return columns;
  }

  return minimumColumns;
});

const heatmapRows = computed(() => {
  const cells = heatmapCells.value;
  const columns = heatmapColumns.value;
  const rows: Array<Array<{ key: string; level: RiskLevel | null }>> = [];

  for (let index = 0; index < cells.length; index += columns) {
    const row: Array<{ key: string; level: RiskLevel | null }> = cells.slice(
      index,
      index + columns,
    );
    if (index + columns >= cells.length && row.length < columns) {
      const emptySlots = columns - row.length;
      const leadingSlots = Math.floor(emptySlots / 2);
      row.unshift(
        ...Array.from({ length: leadingSlots }, (_, slot) => ({
          key: `empty-start-${slot}`,
          level: null,
        })),
      );
      row.push(
        ...Array.from({ length: emptySlots - leadingSlots }, (_, slot) => ({
          key: `empty-end-${slot}`,
          level: null,
        })),
      );
    }
    rows.push(row);
  }

  return rows;
});

onMounted(() => {
  heatmapObserver = new ResizeObserver(([entry]) => {
    heatmapWidth.value = entry.contentRect.width;
  });
  if (heatmapGrid.value) heatmapObserver.observe(heatmapGrid.value);
});

onBeforeUnmount(() => heatmapObserver?.disconnect());
</script>

<template>
  <div class="risk-core-grid grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <!-- Overall Risk Score -->
    <BaseCard
      variant="standard"
      class="metric-card core-risk-card overall-risk-card flex flex-col justify-between"
      style="--metric-index: 0"
    >
      <div
        class="risk-module-item-enter core-risk-label flex items-center justify-between"
        style="--risk-item-delay: 0ms"
      >
        <span class="text-xs text-brand-secondary uppercase tracking-wider"
          >Overall risk score</span
        >
        <small class="font-semibold" :class="getTrendColorClass('+live')">LIVE</small>
      </div>

      <!-- Extra spacing prevents content from overlapping the gauge. -->
      <div
        class="risk-module-item-enter risk-dial flex items-center justify-center pt-4 pb-2 relative"
        style="--risk-item-delay: 100ms"
      >
        <svg viewBox="0 0 100 60" class="risk-dial-chart w-full max-w-40">
          <path
            d="M12 52 A38 38 0 0 1 88 52"
            stroke="var(--color-border-strong)"
            stroke-width="8"
            fill="none"
          />
          <path
            class="dial-value risk-kpi-gauge"
            :class="getRiskBadgeClass(metrics.overallLevel)"
            :style="{ '--risk-gauge-offset': dialDashOffset }"
            d="M12 52 A38 38 0 0 1 88 52"
            stroke="currentColor"
            stroke-width="8"
            fill="none"
            stroke-dasharray="120"
            :stroke-dashoffset="dialDashOffset"
          />
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center text-center pt-3">
          <strong class="text-2xl font-bold text-white">{{ metrics.overallScore }}</strong>
          <span class="text-xs text-brand-secondary">/100</span>
        </div>
      </div>

      <div
        class="risk-module-item-enter core-risk-footer flex items-center justify-between text-xs pt-2 border-t border-brand-border"
        style="--risk-item-delay: 200ms"
      >
        <span
          class="px-2 py-0.5 rounded text-[10px] font-semibold uppercase"
          :class="getRiskBadgeClass(metrics.overallLevel)"
        >
          {{ metrics.overallLevel }}
        </span>
        <small
          class="text-xs"
          :class="
            getTrendColorClass(
              metrics.scoreChange > 0 ? `+${metrics.scoreChange}` : `${metrics.scoreChange}`,
            )
          "
        >
          {{ metrics.scoreChange > 0 ? `+${metrics.scoreChange}` : metrics.scoreChange }} pts this
          week
        </small>
      </div>
    </BaseCard>

    <!-- VaR Card -->
    <BaseCard
      variant="standard"
      class="metric-card core-risk-card var-card flex flex-col justify-between"
      style="--metric-index: 1"
    >
      <div
        class="risk-module-item-enter core-risk-label flex items-center justify-between"
        style="--risk-item-delay: 0ms"
      >
        <span class="text-xs text-brand-secondary uppercase tracking-wider"
          >Value at Risk (VaR)</span
        >
        <small class="text-[10px] text-brand-secondary">95% CONF. · 1 DAY</small>
      </div>
      <div class="risk-module-item-enter my-2" style="--risk-item-delay: 100ms">
        <strong class="risk-metric-value text-2xl font-bold text-white font-mono">{{
          metrics.varAmount
        }}</strong>
        <div class="var-rate flex items-center gap-2 mt-1 flex-wrap">
          <span class="text-xs font-semibold" :class="getTrendColorClass('-loss')">
            {{ metrics.varPercentage }}
          </span>
          <small class="text-[10px] text-brand-secondary">potential maximum loss</small>
        </div>
      </div>
      <div
        class="risk-module-item-enter core-risk-footer text-[10px] text-brand-secondary pt-2 border-t border-brand-border"
        style="--risk-item-delay: 200ms"
      >
        Historical simulation · 500 observations
      </div>
    </BaseCard>

    <!-- Stress Test Simulation -->
    <BaseCard
      variant="standard"
      class="metric-card core-risk-card stress-simulation-card flex flex-col justify-between"
      style="--metric-index: 2"
    >
      <div
        class="risk-module-item-enter core-risk-label flex items-center justify-between"
        style="--risk-item-delay: 0ms"
      >
        <span class="text-xs text-brand-secondary uppercase tracking-wider"
          >Stress test simulation</span
        >
        <small
          class="font-semibold uppercase px-1.5 py-0.5 rounded text-[10px]"
          :class="getRiskBadgeClass('High')"
          >SEVERE</small
        >
      </div>
      <div class="risk-module-item-enter my-2" style="--risk-item-delay: 100ms">
        <div class="scenario-name flex items-center gap-1.5 text-xs text-brand-secondary mb-1">
          <span class="size-2 rounded-full shrink-0" :class="getRiskDotClass('Medium')"></span>
          <span>{{ metrics.stressCrashPercent }} Market Crash</span>
        </div>
        <strong class="risk-metric-value text-2xl font-bold text-white font-mono">{{
          metrics.stressAmount
        }}</strong>
        <div
          class="scenario-stats flex items-center justify-between text-[11px] text-brand-secondary mt-1"
        >
          <span>Drawdown {{ metrics.stressDrawdown }}</span>
          <span class="text-white font-medium"
            >Recovery {{ metrics.stressRecoveryMonths }} mo.</span
          >
        </div>
      </div>
      <div
        class="risk-module-item-enter core-risk-footer text-[10px] text-brand-secondary pt-2 border-t border-brand-border"
        style="--risk-item-delay: 200ms"
      >
        Based on 2008 / 2020 stress conditions
      </div>
    </BaseCard>

    <!-- Heatmap Card -->
    <BaseCard
      variant="standard"
      class="metric-card core-risk-card heatmap-card flex flex-col justify-between"
      style="--metric-index: 3"
    >
      <div
        class="risk-module-item-enter core-risk-label flex items-center justify-between"
        style="--risk-item-delay: 0ms"
      >
        <span class="text-xs text-brand-secondary uppercase tracking-wider"
          >Asset risk heatmap</span
        >
        <small class="text-[10px] text-brand-secondary uppercase"
          >{{ metrics.heatmapAssetsCount }} ASSETS</small
        >
      </div>

      <div
        ref="heatmapGrid"
        class="risk-module-item-enter heatmap-blocks my-3"
        :style="{ '--heatmap-columns': heatmapColumns }"
        style="--risk-item-delay: 100ms"
      >
        <div v-for="(row, rowIndex) in heatmapRows" :key="rowIndex" class="heatmap-row">
          <span
            v-for="cell in row"
            :key="cell.key"
            class="heatmap-cell rounded opacity-60 transition-all"
            :class="cell.level ? getRiskDotClass(cell.level) : 'invisible'"
          ></span>
        </div>
      </div>

      <div
        class="risk-module-item-enter heatmap-legend flex flex-wrap items-center text-[10px] text-brand-secondary pt-2 border-t border-brand-border gap-x-3 gap-y-1"
        style="--risk-item-delay: 200ms"
      >
        <span
          v-for="stat in metrics.heatmapStats"
          :key="stat.level"
          class="flex items-center gap-1"
        >
          <b :class="getTrendColorClass(stat.level === 'High' ? '-high' : '+medium')">{{
            stat.level
          }}</b>
          <span>{{ stat.percentage }}%</span>
        </span>
      </div>
    </BaseCard>
  </div>
</template>

<style src="./RiskCoreGrid.css"></style>
