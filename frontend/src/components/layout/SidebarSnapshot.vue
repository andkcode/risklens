<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useDashboardStore } from '../../stores/dashboard';
import { buildDashboardKpis, formatChartValue } from '../../composables/dashboard/kpiCards';
import { RISK_LEVEL_BOUNDS, toneStyle } from '../kpi/kpiTone';
import KpiDelta from '../kpi/KpiDelta.vue';
import KpiSparkline from '../kpi/KpiSparkline.vue';

/**
 * Compact overview for the expanded sidebar (xl and up): portfolio value with its trend,
 * the risk score and the number of active alerts. It reads the dashboard store, so the
 * numbers match the Dashboard, and stays hidden until there is data to show.
 */
const store = useDashboardStore();
const { metrics, alerts, isLoading } = storeToRefs(store);

onMounted(() => {
  const isWide = window.matchMedia('(min-width: 80rem)').matches;
  if (isWide && !metrics.value.length && !isLoading.value) void store.fetchDashboardData();
});

const kpis = computed(() => buildDashboardKpis(metrics.value));
const valueKpi = computed(() => kpis.value.find((kpi) => kpi.sparkline && kpi.value));
const riskKpi = computed(() => kpis.value.find((kpi) => kpi.gauge));
const riskShare = computed(() => {
  const gauge = riskKpi.value?.gauge;
  return gauge ? Math.min(Math.max((gauge.value / gauge.max) * 100, 0), 100) : 0;
});
/** Low / Medium / High sections of the zone scale, sized by their score range. */
const zones = computed(() => {
  const max = riskKpi.value?.gauge?.max ?? 100;
  const [low, medium] = RISK_LEVEL_BOUNDS;
  return [
    { name: 'Low', width: (low / max) * 100, color: 'var(--app-color-risk-low)' },
    { name: 'Medium', width: ((medium - low) / max) * 100, color: 'var(--app-color-risk-medium)' },
    { name: 'High', width: ((max - medium) / max) * 100, color: 'var(--app-color-risk-high)' },
  ];
});
const highAlerts = computed(() => alerts.value.filter((alert) => alert.severity === 'high').length);
const hasData = computed(() => Boolean(valueKpi.value || riskKpi.value || alerts.value.length));
</script>

<template>
  <section
    v-if="hasData"
    aria-label="Snapshot"
    class="sidebar-snapshot mx-3 mt-4 mb-3 flex-col overflow-hidden rounded-xl border border-brand-border bg-brand-surface/70"
  >
    <header class="flex items-center justify-between gap-2 px-3 pt-3">
      <p class="text-xs font-semibold tracking-wider text-brand-muted-2 uppercase">Snapshot</p>
      <RouterLink
        to="/dashboard"
        class="-mr-1 inline-flex size-6 items-center justify-center rounded-md text-brand-muted-2 transition-colors hover:bg-brand-surface-hover hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-focus"
        aria-label="Open dashboard"
        title="Open dashboard"
      >
        <svg
          viewBox="0 0 16 16"
          class="size-3.5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M5 11 11 5M6 5h5v5" />
        </svg>
      </RouterLink>
    </header>

    <!-- Portfolio value: number, change chip and the trend running to the card edges -->
    <div v-if="valueKpi" class="px-3 pt-2" :style="toneStyle(valueKpi.tone)">
      <p class="text-xs text-brand-secondary">Portfolio value</p>
      <div class="mt-1 flex items-center justify-between gap-2">
        <span
          class="font-mono text-xl font-semibold tracking-tight text-brand-primary tabular-nums"
        >
          {{ valueKpi.value }}
        </span>
        <KpiDelta
          v-if="valueKpi.delta"
          :value="valueKpi.delta"
          :tone="valueKpi.deltaTone"
          :direction="valueKpi.deltaDirection"
        />
      </div>
    </div>
    <div v-if="valueKpi" class="sidebar-snapshot-chart mt-1" :style="toneStyle(valueKpi.tone)">
      <KpiSparkline
        :data="valueKpi.sparkline!"
        :label="valueKpi.label"
        :format="formatChartValue"
      />
    </div>

    <!-- Risk score and alerts side by side -->
    <div class="grid grid-cols-2 divide-x divide-brand-border border-t border-brand-border">
      <div v-if="riskKpi" class="min-w-0 px-3 py-3" :style="toneStyle(riskKpi.tone)">
        <p class="text-xs text-brand-secondary">Risk score</p>
        <p
          class="mt-1 font-mono text-xl leading-none font-semibold tracking-tight text-brand-primary tabular-nums"
        >
          {{ riskKpi.gauge!.value }}
        </p>
        <!-- Zone scale: Low / Medium / High, with a pin at the score -->
        <div
          class="relative mt-2.5"
          role="img"
          :aria-label="`Risk score ${riskKpi.gauge!.value} of ${riskKpi.gauge!.max}, ${riskKpi.riskLevel}`"
        >
          <div class="flex h-1 gap-px overflow-hidden rounded-full" aria-hidden="true">
            <span
              v-for="zone in zones"
              :key="zone.name"
              class="h-full opacity-30 first:rounded-l-full last:rounded-r-full"
              :style="{ width: `${zone.width}%`, background: zone.color }"
            />
          </div>
          <span
            class="absolute top-1/2 h-2.5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-primary"
            :style="{ left: `${riskShare}%` }"
            aria-hidden="true"
          />
        </div>
        <p class="kpi-tone-text mt-1.5 text-xs font-semibold">{{ riskKpi.riskLevel }}</p>
      </div>

      <div v-if="alerts.length" class="min-w-0 px-3 py-3">
        <p class="text-xs text-brand-secondary">Active alerts</p>
        <p
          class="mt-1 font-mono text-xl leading-none font-semibold tracking-tight text-brand-primary tabular-nums"
        >
          {{ alerts.length }}
        </p>
        <p
          class="mt-3.5 flex items-center gap-1.5 text-xs"
          :class="highAlerts ? 'text-market-danger' : 'text-brand-secondary'"
        >
          <span
            class="size-1.5 rounded-full"
            :class="highAlerts ? 'bg-market-danger' : 'bg-brand-muted-2'"
            aria-hidden="true"
          />
          <span class="font-semibold">{{ highAlerts ? `${highAlerts} high` : 'None high' }}</span>
        </p>
      </div>
    </div>
  </section>
</template>

<style src="../kpi/kpi.css"></style>
<style>
/* Only the expanded sidebar has room for it, and only on screens tall enough */
.sidebar-snapshot {
  display: none;
}

@media (width >= 80rem) and (height >= 42rem) {
  .sidebar-snapshot {
    display: flex;
  }
}

/* The sparkline is shorter here than on the dashboard cards */
.sidebar-snapshot-chart > div {
  height: 3rem;
}
</style>
