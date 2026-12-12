<script setup lang="ts">
import { KPI_TONE_VAR, type KpiTone } from './kpiTone';

/**
 * Change chip for the top-right corner of a KPI card (the #badge slot).
 * Same shape as the risk level chips; the colour comes from `tone` or the card tone.
 */
defineProps<{
  /** Pre-formatted change, e.g. "+8.24%" */
  value: string;
  tone?: KpiTone;
  direction?: 'up' | 'down' | null;
}>();
</script>

<template>
  <span
    class="kpi-tone-chip inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-xs font-semibold whitespace-nowrap tabular-nums"
    :style="tone ? { '--kpi-tone': KPI_TONE_VAR[tone] } : undefined"
  >
    <span v-if="direction" aria-hidden="true">{{ direction === 'up' ? '▲' : '▼' }}</span>
    <span v-if="direction" class="sr-only">{{ direction === 'up' ? 'up' : 'down' }}</span>
    {{ value }}
  </span>
</template>
