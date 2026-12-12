<script setup lang="ts">
import { computed } from 'vue';

/**
 * Thin horizontal meter for a share of a whole (e.g. loss as a % of portfolio value).
 * The scale is always 0–100%, so the fill length is an honest picture of the number.
 */
const props = defineProps<{
  /** Share in percent, 0–100 */
  value: number;
  label: string;
  /** Text under the bar, e.g. "of portfolio value" */
  caption?: string;
}>();

const clamped = computed(() => Math.min(Math.max(props.value, 0), 100));
// Tiny values stay visible as a sliver instead of disappearing
const width = computed(() => (clamped.value === 0 ? 0 : Math.max(clamped.value, 1.5)));
</script>

<template>
  <div role="img" :aria-label="`${label}: ${clamped}%${caption ? ` ${caption}` : ''}`">
    <div class="relative h-1.5 overflow-hidden rounded-full bg-brand-border/40" aria-hidden="true">
      <span
        class="kpi-meter-fill absolute inset-y-0 left-0 rounded-full"
        :style="{ width: `${width}%`, background: 'var(--kpi-tone)' }"
      />
    </div>
    <p
      v-if="caption"
      class="mt-2 hidden justify-between gap-2 text-xs text-brand-secondary @min-[12rem]:flex"
      aria-hidden="true"
    >
      <span>{{ caption }}</span>
      <span class="font-mono tabular-nums">100%</span>
    </p>
  </div>
</template>
