<script setup lang="ts">
import { computed } from 'vue';

// `value` for the 'percent' format is in percentage points (1.25 renders as "1.25%").
const props = withDefaults(
  defineProps<{
    value: number;
    format?: 'percent' | 'currency' | 'number';
    currency?: string;
    decimals?: number;
    /** 'triangle' (default) for amounts; 'trend' draws a rising or falling line, used beside percentages */
    icon?: 'triangle' | 'trend';
  }>(),
  { format: 'percent', currency: 'USD', decimals: 2, icon: 'triangle' },
);

const formatter = computed(() => {
  const digits = { minimumFractionDigits: props.decimals, maximumFractionDigits: props.decimals };
  if (props.format === 'currency') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: props.currency,
      ...digits,
    });
  }
  if (props.format === 'percent') {
    return new Intl.NumberFormat('en-US', { style: 'unit', unit: 'percent', ...digits });
  }
  return new Intl.NumberFormat('en-US', { style: 'decimal', ...digits });
});

const direction = computed(() => (props.value > 0 ? 'up' : props.value < 0 ? 'down' : ''));

const text = computed(() => {
  const formatted = formatter.value.format(Math.abs(props.value));
  if (props.value > 0) return `+${formatted}`;
  if (props.value < 0) return `−${formatted}`;
  return formatted;
});

const colorClass = computed(() => {
  if (props.value > 0) return 'text-market-gain';
  if (props.value < 0) return 'text-market-loss';
  return 'text-brand-secondary';
});
</script>

<template>
  <span class="inline-flex items-center gap-1 font-mono tabular-nums" :class="colorClass">
    <template v-if="direction">
      <svg
        v-if="icon === 'trend'"
        viewBox="0 0 16 16"
        class="size-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path v-if="direction === 'up'" d="M2.5 11.5 6.5 7.5l2.5 2.5 4.5-4.5M10 5.5h3.5V9" />
        <path v-else d="M2.5 4.5l4 4 2.5-2.5 4.5 4.5M10 10.5h3.5V7" />
      </svg>
      <span v-else aria-hidden="true">{{ direction === 'up' ? '▲' : '▼' }}</span>
    </template>
    <span v-if="direction" class="sr-only">{{ direction }}</span>
    <span>{{ text }}</span>
  </span>
</template>
