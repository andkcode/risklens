<script setup lang="ts">
import { computed, ref } from 'vue';

/**
 * Compact column chart in the card tone. History is a muted tint, the latest bar is solid.
 * Hover or arrow keys highlight a bar and show its value. An optional reference value
 * (e.g. a benchmark) is drawn as a dashed line.
 */
const props = withDefaults(
  defineProps<{
    data: number[];
    label: string;
    reference?: number;
    referenceLabel?: string;
    format?: (value: number) => string;
  }>(),
  {
    reference: undefined,
    referenceLabel: undefined,
    format: (value: number) => new Intl.NumberFormat('en-US').format(value),
  },
);

const max = computed(() => Math.max(...props.data, props.reference ?? 0, 0) || 1);
const bars = computed(() =>
  props.data.map((value, index) => ({
    value,
    height: Math.max((value / max.value) * 100, 4),
    isLast: index === props.data.length - 1,
  })),
);
const referenceTop = computed(() =>
  props.reference === undefined ? null : 100 - (props.reference / max.value) * 100,
);
const summary = computed(() => {
  const last = props.data[props.data.length - 1];
  const ref =
    props.reference === undefined
      ? ''
      : `, ${props.referenceLabel ?? 'reference'} ${props.format(props.reference)}`;
  return `${props.label}: latest ${last === undefined ? 'n/a' : props.format(last)}${ref}`;
});

const active = ref<number | null>(null);
const activeBar = computed(() => (active.value === null ? null : bars.value[active.value]));

function onKeydown(event: KeyboardEvent) {
  const count = bars.value.length;
  if (!count) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const current = active.value ?? count - 1;
    active.value = Math.min(Math.max(current + step, 0), count - 1);
  } else if (event.key === 'Escape') {
    active.value = null;
  }
}
</script>

<template>
  <div
    class="relative h-12 rounded-sm @min-[12rem]:h-20 outline-none focus-visible:ring-2 focus-visible:ring-brand-focus"
    role="img"
    :aria-label="summary"
    tabindex="0"
    @pointerleave="active = null"
    @focus="active = bars.length - 1"
    @blur="active = null"
    @keydown="onKeydown"
  >
    <!-- Baseline -->
    <span class="absolute inset-x-0 bottom-0 h-px bg-brand-border" aria-hidden="true" />
    <div class="relative flex h-full items-end gap-1 @min-[12rem]:gap-1.5" aria-hidden="true">
      <span
        v-for="(bar, index) in bars"
        :key="index"
        class="kpi-bar flex-1 rounded-t-[3px]"
        :data-last="bar.isLast"
        :data-active="active === index"
        :style="{ height: `${bar.height}%`, '--kpi-bar-index': index }"
        @pointerenter="active = index"
      />
    </div>
    <span
      v-if="referenceTop !== null"
      class="pointer-events-none absolute inset-x-0 border-t border-dashed border-brand-border-light"
      :style="{ top: `${referenceTop}%` }"
      aria-hidden="true"
    />
    <span
      v-if="activeBar"
      class="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full rounded-md border border-brand-border bg-brand-surface-raised px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap tabular-nums text-brand-primary shadow-card"
      :style="{
        left: `clamp(2rem, ${(((active ?? 0) + 0.5) / bars.length) * 100}%, calc(100% - 2rem))`,
      }"
      aria-live="polite"
    >
      {{ format(activeBar.value) }}
    </span>
  </div>
</template>
