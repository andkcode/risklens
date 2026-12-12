<script setup lang="ts">
import { computed } from 'vue';
import { toneStyle, type KpiTone } from '../kpi/kpiTone';

/**
 * The one badge of the app: risk levels, statuses, impact, counts.
 * Colour comes from the tone (see kpi/kpiTone.ts); `neutral` is a quiet outline badge.
 */
const props = withDefaults(
  defineProps<{
    tone?: KpiTone;
    /** Leading status dot */
    dot?: boolean;
    /** Monospace digits (scores, percentages) */
    mono?: boolean;
    size?: 'sm' | 'md';
  }>(),
  { tone: 'neutral', dot: false, mono: false, size: 'sm' },
);

const style = computed(() => toneStyle(props.tone));
</script>

<template>
  <span
    class="kpi-tone-chip inline-flex shrink-0 items-center gap-1.5 rounded-md font-semibold whitespace-nowrap"
    :class="[
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
      mono && 'font-mono tabular-nums',
    ]"
    :style="style"
  >
    <span v-if="dot" class="size-1.5 rounded-full bg-current" aria-hidden="true" />
    <slot />
  </span>
</template>
