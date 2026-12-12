<script setup lang="ts">
import { computed } from 'vue';
import { toneStyle, type KpiTone } from '../kpi/kpiTone';

/**
 * Thin horizontal meter for scores, shares and progress (liquidity 92/100, weight 11.3%).
 * Fills from the left on mount; the label is announced to screen readers.
 */
const props = withDefaults(
  defineProps<{
    value: number;
    max?: number;
    tone?: KpiTone;
    /** Accessible description, e.g. "Liquidity score" */
    label: string;
    size?: 'xs' | 'sm';
  }>(),
  { max: 100, tone: 'accent', size: 'sm' },
);

const percent = computed(() => Math.min(Math.max((props.value / props.max) * 100, 0), 100));
</script>

<template>
  <div
    class="w-full overflow-hidden rounded-full bg-brand-surface-raised"
    :class="size === 'xs' ? 'h-1' : 'h-1.5'"
    role="meter"
    :aria-label="label"
    :aria-valuenow="value"
    aria-valuemin="0"
    :aria-valuemax="max"
    :style="toneStyle(tone)"
  >
    <div class="ui-meter-fill h-full rounded-full" :style="{ width: `${percent}%` }" />
  </div>
</template>

<style>
.ui-meter-fill {
  background: var(--kpi-tone);
  transform-origin: left;
  animation: ui-meter-grow 700ms var(--app-easing-standard) both;
  animation-delay: calc(var(--enter-delay, 0ms) + 200ms);
}

@keyframes ui-meter-grow {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}
</style>
