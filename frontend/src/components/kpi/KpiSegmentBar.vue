<script setup lang="ts">
import { computed } from 'vue';
import { KPI_TONE_VAR, type KpiTone } from './kpiTone';

/**
 * Stacked horizontal bar with a legend, e.g. share of assets per risk level.
 * Each segment carries its own tone; widths are proportional to `value`.
 */
const props = defineProps<{
  segments: { label: string; value: number; tone: KpiTone; hint?: string }[];
  label: string;
  /** Formats the legend value; defaults to "42%" */
  format?: (value: number) => string;
}>();

const total = computed(() => props.segments.reduce((sum, s) => sum + Math.max(s.value, 0), 0) || 1);
const visibleSegments = computed(() => props.segments.filter((s) => s.value > 0));
const fmt = (value: number) => (props.format ? props.format(value) : `${value}%`);
const summary = computed(
  () => `${props.label}: ${props.segments.map((s) => `${s.label} ${fmt(s.value)}`).join(', ')}`,
);
</script>

<template>
  <div role="img" :aria-label="summary">
    <div class="kpi-segments flex h-1.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
      <!-- Empty segments are skipped so the gap does not leave a hole at the edge -->
      <span
        v-for="segment in visibleSegments"
        :key="segment.label"
        class="h-full rounded-full transition-[width] duration-500 ease-out first:rounded-l-full last:rounded-r-full"
        :style="{
          width: `${(Math.max(segment.value, 0) / total) * 100}%`,
          background: KPI_TONE_VAR[segment.tone],
        }"
        :title="`${segment.label}: ${fmt(segment.value)}`"
      />
    </div>
    <!-- Narrow card: one row per level (dot, label, value); wide card: three columns -->
    <ul
      class="mt-3 grid grid-cols-1 gap-1.5 @min-[12rem]:mt-4 @min-[12rem]:grid-cols-3 @min-[12rem]:gap-3"
      aria-hidden="true"
    >
      <li
        v-for="segment in segments"
        :key="segment.label"
        class="flex min-w-0 items-center justify-between gap-2 @min-[12rem]:block"
      >
        <span class="flex min-w-0 items-center gap-1.5 text-xs text-brand-secondary">
          <span
            class="size-1.5 shrink-0 rounded-full"
            :style="{ background: KPI_TONE_VAR[segment.tone] }"
          />
          <span class="truncate">{{ segment.label }}</span>
        </span>
        <span
          class="shrink-0 font-mono text-sm font-semibold tabular-nums text-brand-primary @min-[12rem]:mt-1 @min-[12rem]:block @min-[12rem]:text-base"
        >
          {{ fmt(segment.value) }}
        </span>
        <span v-if="segment.hint" class="hidden text-xs text-brand-secondary @min-[12rem]:block">{{
          segment.hint
        }}</span>
      </li>
    </ul>
  </div>
</template>
