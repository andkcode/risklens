<script setup lang="ts">
import { computed } from 'vue';

/**
 * Two (or more) thin bars on one shared scale: the subject of the card against a reference,
 * e.g. market value vs cost basis or portfolio vs benchmark. The longest bar fills the track,
 * the others are proportional, so the gap between the bars is the real gap between the numbers.
 * The primary row uses the card tone, reference rows stay neutral.
 */
const props = defineProps<{
  rows: { label: string; value: number; display: string; primary?: boolean }[];
  label: string;
}>();

const max = computed(() => Math.max(...props.rows.map((r) => Math.abs(r.value)), 0) || 1);
const width = (value: number) => {
  const share = (Math.abs(value) / max.value) * 100;
  return share === 0 ? 0 : Math.max(share, 2);
};
const summary = computed(
  () => `${props.label}: ${props.rows.map((r) => `${r.label} ${r.display}`).join(', ')}`,
);
</script>

<template>
  <div role="img" :aria-label="summary">
    <ul class="flex flex-col gap-3" aria-hidden="true">
      <li v-for="row in rows" :key="row.label" class="min-w-0">
        <div
          class="flex items-baseline justify-between gap-x-2 text-xs @max-[9rem]:flex-col @max-[9rem]:gap-y-0.5"
        >
          <span
            class="min-w-0 truncate @max-[9rem]:w-full"
            :class="row.primary ? 'text-brand-primary' : 'text-brand-secondary'"
          >
            {{ row.label }}
          </span>
          <span
            class="shrink-0 font-mono font-semibold tabular-nums"
            :class="row.primary ? 'text-brand-primary' : 'text-brand-secondary'"
          >
            {{ row.display }}
          </span>
        </div>
        <div class="relative mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-border/40">
          <span
            class="kpi-meter-fill absolute inset-y-0 left-0 rounded-full"
            :style="{
              width: `${width(row.value)}%`,
              background: row.primary ? 'var(--kpi-tone)' : 'var(--color-text-muted)',
              opacity: row.primary ? 1 : 0.55,
            }"
          />
        </div>
      </li>
    </ul>
  </div>
</template>
