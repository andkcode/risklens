<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import type { RiskAlert } from '../../types/dashboard';
import { getRiskDotClass } from '../../utils/riskStyle';
import BaseCard from '../BaseCard.vue';

defineProps<{
  alerts: RiskAlert[];
}>();
</script>

<template>
  <BaseCard
    variant="standard"
    title="Recent risk alerts"
    subtitle="Last 24 hours"
    class="lg:col-span-3 flex flex-col"
  >
    <template #header-actions>
      <span
        class="size-5 rounded-full bg-market-danger/10 text-market-danger text-[10px] font-bold grid place-items-center"
      >
        {{ alerts.length }}
      </span>
    </template>

    <div
      v-if="alerts.length"
      class="alerts-list space-y-3"
      role="region"
      aria-label="Recent risk alerts"
      tabindex="0"
    >
      <div
        v-for="(alert, index) in alerts"
        :key="alert.id"
        class="dashboard-item-enter p-3 bg-brand-surface border border-brand-border rounded-lg space-y-2"
        :style="{ '--dashboard-item-index': Math.min(index, 8) }"
      >
        <div class="flex items-start justify-between gap-3">
          <span class="min-w-0 text-xs font-semibold text-white flex items-center gap-2">
            <span class="size-2 rounded-full" :class="getRiskDotClass(alert.severity)"></span>
            {{ alert.title }}
          </span>
          <span class="shrink-0 text-[9px] text-brand-muted-2">{{ alert.timeAgo }}</span>
        </div>
        <p class="pl-4 text-[11px] leading-relaxed text-brand-secondary">{{ alert.description }}</p>
      </div>
    </div>
    <p v-else class="py-8 text-center text-xs text-brand-secondary">No risk alerts to display.</p>

    <div class="mt-4 text-center">
      <button class="text-xs font-medium text-brand-accent hover:underline">
        View all alerts →
      </button>
    </div>
  </BaseCard>
</template>

<style src="./Alerts.css"></style>
