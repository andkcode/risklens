<script setup lang="ts">
import { computed } from 'vue';
import { parseFormattedNumber, useCountUp } from './useCountUp';

/**
 * Hero number of a KPI card: large mono value with an optional unit and caption.
 * The number counts up on load, keeping the original prefix, suffix and decimals
 * ("-$14,250.00", "$1.24M", "21.8%"). The change chip lives in the card's top-right corner.
 */
const props = defineProps<{
  value: string;
  /** Small suffix after the value, e.g. "/ 100" or "assets" */
  unit?: string;
  /** Secondary line under the value */
  caption?: string;
  /** Colour the value itself with the card tone (e.g. risk level words) */
  toned?: boolean;
}>();

// Only real quantities count up: currency, sign, %, and magnitude suffixes ("$1.24M", "-14.5%").
// Text values such as "2 hrs ago" are shown as is.
const parsed = computed(() => {
  const p = parseFormattedNumber(props.value);
  if (!p) return null;
  const numericPrefix = /^[\s+\-−$€£¥]*$/.test(p.prefix);
  const numericSuffix = /^\s*(%|[KMBT]|bn|pts?)?\s*$/i.test(p.suffix);
  return numericPrefix && numericSuffix ? p : null;
});
const target = computed(() => parsed.value?.value ?? 0);
// Starts together with the value row reveal in KpiCard
const animated = useCountUp(target, { duration: 900, delay: 200 });

const display = computed(() => {
  const p = parsed.value;
  if (!p) return props.value;
  if (animated.value === p.value) return props.value;
  const number = animated.value.toLocaleString('en-US', {
    minimumFractionDigits: p.decimals,
    maximumFractionDigits: p.decimals,
    useGrouping: p.grouping,
  });
  return `${p.prefix}${number}${p.suffix}`;
});
</script>

<template>
  <div class="min-w-0">
    <p
      class="font-mono text-xl font-semibold whitespace-nowrap tabular-nums tracking-tight @min-[12rem]:text-2xl @min-[16rem]:text-3xl"
      :class="toned ? 'kpi-tone-text' : 'text-brand-primary'"
      :aria-label="unit ? `${value} ${unit}` : value"
    >
      {{ display
      }}<span v-if="unit" class="ml-1 text-sm font-medium text-brand-secondary">{{ unit }}</span>
    </p>
    <p v-if="caption" class="mt-1 hidden text-sm text-brand-secondary @min-[12rem]:block">
      {{ caption }}
    </p>
  </div>
</template>
