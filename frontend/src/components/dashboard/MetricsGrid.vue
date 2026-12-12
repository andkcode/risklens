<script setup lang="ts">
import { computed } from 'vue';
import type { MetricCardData } from '../../types/dashboard';
import { buildDashboardKpis, formatChartValue } from '../../composables/dashboard/kpiCards';
import KpiCard from '../kpi/KpiCard.vue';
import KpiValue from '../kpi/KpiValue.vue';
import KpiDelta from '../kpi/KpiDelta.vue';
import KpiGauge from '../kpi/KpiGauge.vue';
import KpiSparkline from '../kpi/KpiSparkline.vue';
import KpiBars from '../kpi/KpiBars.vue';
import DashboardIcon from '../icons/DashboardIcons.vue';

const props = defineProps<{
  metrics: MetricCardData[];
}>();

const cards = computed(() => buildDashboardKpis(props.metrics));
</script>

<template>
  <div class="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 xl:grid-cols-4">
    <KpiCard
      v-for="(card, index) in cards"
      :id="card.id"
      :key="card.id"
      :label="card.label"
      :tone="card.tone"
      :bleed="Boolean(card.sparkline)"
      class="ui-enter"
      :style="{ '--enter-delay': `${index * 60}ms` }"
    >
      <template #icon>
        <DashboardIcon :name="card.icon" :size="16" />
      </template>

      <!-- Top-right corner: risk level, or the change of the metric -->
      <template v-if="card.riskLevel || card.delta" #badge>
        <span
          v-if="card.riskLevel"
          class="kpi-tone-chip rounded-md px-1.5 py-0.5 text-xs font-semibold"
        >
          {{ card.riskLevel }}
        </span>
        <KpiDelta
          v-else-if="card.delta"
          :value="card.delta"
          :tone="card.deltaTone"
          :direction="card.deltaDirection"
        />
      </template>

      <KpiValue v-if="card.value" :value="card.value" />

      <template v-if="card.gauge || card.sparkline || card.bars" #visual>
        <KpiGauge
          v-if="card.gauge"
          :value="card.gauge.value"
          :max="card.gauge.max"
          :label="card.label"
          :caption="card.gauge.caption"
        />
        <KpiSparkline
          v-else-if="card.sparkline"
          :data="card.sparkline"
          :label="card.label"
          :format="formatChartValue"
        />
        <KpiBars
          v-else-if="card.bars"
          :data="card.bars"
          :label="card.label"
          :format="formatChartValue"
        />
      </template>

      <template #footer>
        <div class="flex items-center justify-between gap-3">
          <span class="min-w-0">{{ card.subtitle }}</span>
          <span v-if="card.timeframe" class="shrink-0 font-mono font-semibold tabular-nums">
            {{ card.timeframe }}
          </span>
        </div>
      </template>
    </KpiCard>
  </div>
</template>
