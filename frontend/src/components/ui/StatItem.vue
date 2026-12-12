<script setup lang="ts">
/**
 * Label / value pair for compact facts ("Drawdown 24.9%", "Qty 150").
 * Use inside a <dl> grid; values are monospace by default.
 */
withDefaults(
  defineProps<{
    label: string;
    value?: string | number;
    mono?: boolean;
    align?: 'start' | 'end';
  }>(),
  { value: undefined, mono: true, align: 'start' },
);
</script>

<template>
  <div class="min-w-0" :class="align === 'end' && 'text-right'">
    <dt class="text-xs text-brand-secondary">{{ label }}</dt>
    <dd
      class="mt-0.5 text-sm font-semibold text-brand-primary"
      :class="mono && 'font-mono tabular-nums whitespace-nowrap'"
    >
      <slot>{{ value }}</slot>
    </dd>
  </div>
</template>
