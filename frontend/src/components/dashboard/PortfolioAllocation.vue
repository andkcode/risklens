<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import type { PortfolioAllocationData } from '../../types/dashboard';
import BaseCard from '../base/BaseCard.vue';
import EmptyState from '../feedback/EmptyState.vue';
import DashboardIcon from '../icons/DashboardIcons.vue';
import AllocationDonut from '../ui/AllocationDonut.vue';

const props = defineProps<{
  allocation: PortfolioAllocationData;
}>();

/** Legend row or ring segment that is hovered or focused; both highlight together. */
const activeIndex = ref<number | null>(null);

// Segments take their colours from the allocation palette (design tokens), in order
const PALETTE = [
  'var(--app-color-alloc-1)',
  'var(--app-color-alloc-2)',
  'var(--app-color-alloc-3)',
  'var(--app-color-alloc-4)',
  'var(--app-color-alloc-5)',
];

const slices = computed(() =>
  props.allocation.items.map((item, index) => ({
    id: item.label,
    label: item.label,
    percent: item.percentage,
    amount: item.amount,
    color: PALETTE[index % PALETTE.length],
  })),
);

const chartSummary = computed(() => {
  const parts = props.allocation.items.map((item) => `${item.label} ${item.percentage}%`);
  const total = props.allocation.totalValue ? `, total ${props.allocation.totalValue}` : '';
  return `Portfolio allocation${total}: ${parts.join(', ')}`;
});
</script>

<template>
  <BaseCard
    as="section"
    title="Portfolio allocation"
    subtitle="By asset class"
    class="flex min-w-0 flex-col"
  >
    <template #icon>
      <DashboardIcon name="pie" :size="16" />
    </template>

    <EmptyState
      v-if="allocation.items.length === 0"
      title="No allocation data is available."
      heading-level="3"
    />

    <div v-else class="flex flex-1 flex-col gap-6">
      <!-- Thick ring; the centre shows the total, or the hovered segment -->
      <div class="mx-auto w-full max-w-56 shrink-0">
        <AllocationDonut v-model:active="activeIndex" :slices="slices" :label="chartSummary">
          <template #default="{ slice }">
            <template v-if="slice">
              <span
                class="font-mono text-xl font-semibold tracking-tight text-brand-primary tabular-nums"
              >
                {{ slice.amount }}
              </span>
              <span class="mt-1.5 flex items-center gap-1.5 text-xs text-brand-secondary">
                <span class="size-2 rounded-full" :style="{ backgroundColor: slice.color }" />
                {{ slice.label }} · {{ slice.percent }}%
              </span>
            </template>
            <template v-else>
              <span
                class="font-mono text-xl font-semibold tracking-tight text-brand-primary tabular-nums"
              >
                {{ allocation.totalValue }}
              </span>
              <span class="mt-1.5 text-xs text-brand-secondary">Total value</span>
            </template>
          </template>
        </AllocationDonut>
      </div>

      <!-- Legend pinned to the card bottom. Narrow: share bar on its own line; wide: one row -->
      <ul class="mt-auto space-y-1 text-sm">
        <li
          v-for="(item, index) in allocation.items"
          :key="item.label"
          tabindex="0"
          class="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg px-2 py-2 transition-colors hover:bg-brand-surface-hover focus-visible:bg-brand-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-focus @md:flex-nowrap"
          :class="activeIndex === index && 'bg-brand-surface-hover'"
          @mouseenter="activeIndex = index"
          @mouseleave="activeIndex = null"
          @focus="activeIndex = index"
          @blur="activeIndex = null"
        >
          <span
            class="size-2.5 shrink-0 rounded-full"
            :style="{ backgroundColor: slices[index].color }"
            aria-hidden="true"
          />
          <span class="min-w-16 flex-1 text-brand-secondary @md:w-24 @md:min-w-0 @md:flex-none">
            {{ item.label }}
          </span>

          <!-- Share bar in the segment colour: same markup and motion as MeterBar (.ui-meter-fill) -->
          <div
            class="order-last ml-5.5 h-1.5 shrink-0 basis-[calc(100%-1.375rem)] overflow-hidden rounded-full bg-brand-surface-raised @md:order-none @md:ml-0 @md:flex-1 @md:basis-auto"
            aria-hidden="true"
          >
            <div
              class="ui-meter-fill h-full rounded-full"
              :style="{ width: `${item.percentage}%`, background: slices[index].color }"
            />
          </div>

          <span
            class="shrink-0 text-right font-mono text-xs tabular-nums text-brand-secondary @md:w-24"
          >
            {{ item.amount }}
          </span>
          <span
            class="w-14 shrink-0 text-right font-mono font-semibold tabular-nums text-brand-primary"
          >
            {{ item.percentage }}%
          </span>
        </li>
      </ul>
    </div>
  </BaseCard>
</template>
