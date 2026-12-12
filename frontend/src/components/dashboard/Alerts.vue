<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { computed } from 'vue';
import type { RiskAlert } from '../../types/dashboard';
import { rowEnter } from '../../composables/dashboard/rowEnter';
import { riskLevelTone, toneStyle, type KpiTone } from '../kpi/kpiTone';
import BaseCard from '../base/BaseCard.vue';
import EmptyState from '../feedback/EmptyState.vue';
import DashboardIcon from '../icons/DashboardIcons.vue';
import UiBadge from '../ui/UiBadge.vue';

const props = defineProps<{
  alerts: RiskAlert[];
}>();

const severityLabels: Record<RiskAlert['severity'], string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

/** Each severity has its own glyph, so the feed reads without relying on colour alone. */
const severityIcons: Record<RiskAlert['severity'], string> = {
  high: 'alert-octagon',
  medium: 'alert',
  low: 'info',
};

const severityRank: Record<RiskAlert['severity'], number> = { low: 0, medium: 1, high: 2 };

/** The counter takes the tone of the most severe alert in the feed. */
const headerTone = computed<KpiTone>(() => {
  let top: RiskAlert['severity'] | null = null;
  for (const alert of props.alerts) {
    if (top === null || severityRank[alert.severity] > severityRank[top]) top = alert.severity;
  }
  return top === null ? 'neutral' : riskLevelTone(top);
});
</script>

<template>
  <BaseCard
    as="section"
    flush
    title="Recent risk alerts"
    subtitle="Last 24 hours"
    class="flex min-w-0 flex-col"
  >
    <template #icon>
      <DashboardIcon name="bell" :size="16" />
    </template>
    <template #header-actions>
      <UiBadge mono :tone="headerTone">
        {{ alerts.length }}
        <span class="sr-only">alerts</span>
      </UiBadge>
    </template>

    <EmptyState v-if="alerts.length === 0" title="No risk alerts to display." heading-level="3" />

    <!-- Every alert is listed; rows share the card height beside Allocation -->
    <ul v-else class="flex flex-1 flex-col divide-y divide-brand-border">
      <li
        v-for="(alert, index) in alerts"
        :key="alert.id"
        v-bind="rowEnter(index)"
        class="flex flex-1 items-start gap-3 px-4 py-3.5 transition-colors hover:bg-brand-surface-hover md:px-5"
      >
        <span
          class="kpi-tone-text mt-0.5 inline-flex shrink-0"
          :style="toneStyle(riskLevelTone(alert.severity))"
          aria-hidden="true"
        >
          <DashboardIcon :name="severityIcons[alert.severity]" :size="16" />
        </span>

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <h3 class="min-w-0 text-sm leading-snug font-semibold text-brand-primary">
              {{ alert.title }}
            </h3>
            <UiBadge :tone="riskLevelTone(alert.severity)">
              {{ severityLabels[alert.severity] }}
            </UiBadge>
          </div>
          <p class="mt-1 text-sm leading-relaxed text-brand-secondary">
            {{ alert.description }}
          </p>
          <p class="mt-1.5 font-mono text-xs tabular-nums text-brand-secondary">
            {{ alert.timeAgo }}
          </p>
        </div>
      </li>
    </ul>
  </BaseCard>
</template>
