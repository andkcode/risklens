<script setup lang="ts">
import { computed } from 'vue';
import { toneStyle, type KpiTone } from '../kpi/kpiTone';

/**
 * Square tile with the first letters of a ticker or name (e.g. "BTC" -> "B", "Main Equity" -> "ME").
 * Tone usually encodes the asset class or the risk level.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    /** How many letters to show (1 for tickers, 2 for portfolio names) */
    letters?: 1 | 2;
    tone?: KpiTone;
    size?: 'sm' | 'md' | 'lg';
  }>(),
  { letters: 1, tone: 'accent', size: 'md' },
);

const text = computed(() => {
  const words = props.label.trim().split(/\s+/).filter(Boolean);
  if (props.letters === 2 && words.length > 1) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return props.label.trim().slice(0, props.letters).toUpperCase();
});
</script>

<template>
  <span
    class="kpi-tone-tile grid shrink-0 place-items-center rounded-lg font-mono font-bold"
    :class="{
      'size-7 text-xs': size === 'sm',
      'size-9 text-sm': size === 'md',
      'size-11 text-base': size === 'lg',
    }"
    :style="toneStyle(tone)"
    aria-hidden="true"
  >
    {{ text }}
  </span>
</template>
