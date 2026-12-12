<script setup lang="ts">
import { computed, ref } from 'vue';
import type { PortfolioPosition } from '../../../types/portfolios';
import BaseCard from '../../base/BaseCard.vue';
import PortfolioIcon from '../../icons/PortfolioIcons.vue';
import AllocationDonut from '../../ui/AllocationDonut.vue';
import PositionReturns from './PositionReturns.vue';
import { formatPercentage } from '../../../utils/formatPercentage';

const props = defineProps<{
  positions: PortfolioPosition[];
}>();

// Largest holdings get their own hue (never the gain/loss colours); the rest is grouped as "Other"
const TOP_SLICES = 5;
const sliceColors = [
  'var(--app-color-alloc-1)',
  'var(--app-color-alloc-2)',
  'var(--app-color-alloc-3)',
  'var(--app-color-alloc-4)',
  'var(--app-color-alloc-5)',
];
const otherColor = 'var(--app-color-alloc-other)';

// Segment highlighted from the legend or the ring (hover or focus)
const activeIndex = ref<number | null>(null);

function parseAmount(value: string): number {
  const amount = Number(value.replace(/[^\d.-]/g, ''));
  return Number.isFinite(amount) ? amount : 0;
}

interface AllocationSlice {
  id: string;
  label: string;
  /** Secondary line: company name, or how many positions are grouped */
  detail: string;
  value: number;
  percent: number;
  amount: string;
  color: string;
  /** Positions folded into a group slice ("Other"); shown when the row is expanded */
  children?: AllocationSlice[];
}

const allocationLegend = computed<AllocationSlice[]>(() => {
  const sorted = [...props.positions].sort(
    (a, b) => parseAmount(b.currentMarketValue) - parseAmount(a.currentMarketValue),
  );
  const toSlice = (position: PortfolioPosition, color: string): AllocationSlice => ({
    id: position.id,
    label: position.ticker,
    detail: position.name,
    value: parseAmount(position.currentMarketValue),
    percent: position.allocationPercent,
    amount: position.currentMarketValue,
    color,
  });
  const slices = sorted
    .slice(0, TOP_SLICES)
    .map((position, index) => toSlice(position, sliceColors[index]));
  const rest = sorted.slice(TOP_SLICES);
  if (rest.length === 1) {
    slices.push(toSlice(rest[0], otherColor));
  } else if (rest.length > 1) {
    const value = rest.reduce((sum, position) => sum + parseAmount(position.currentMarketValue), 0);
    const currency = sorted[0].currentMarketValue.match(/^[^\d-]*/)?.[0] ?? '';
    slices.push({
      id: 'other',
      label: 'Other',
      detail: `${rest.length} more`,
      value,
      percent: rest.reduce((sum, position) => sum + position.allocationPercent, 0),
      amount: `${currency}${Math.round(value).toLocaleString('en-US')}`,
      color: otherColor,
      children: rest.map((position) => toSlice(position, otherColor)),
    });
  }
  return slices;
});

const donutSlices = computed(() =>
  allocationLegend.value.map((slice) => ({
    id: slice.id,
    label: slice.label,
    percent: slice.percent,
    color: slice.color,
  })),
);

/** Clicking the grey segment (or its legend row) opens the positions folded into it. */
function toggleGroup(index: number) {
  if (allocationLegend.value[index]?.children) groupOpen.value = !groupOpen.value;
}

/** The "Other" group is expanded to list the positions it folds together. */
const groupOpen = ref(false);

const activeSlice = computed(() =>
  activeIndex.value === null ? null : (allocationLegend.value[activeIndex.value] ?? null),
);

// Inline bars in the legend are scaled to the largest holding, so the smallest stays visible
const largestAllocation = computed(() =>
  Math.max(...allocationLegend.value.map((slice) => slice.percent), 0),
);

function barShare(percent: number) {
  if (largestAllocation.value <= 0) return 0;
  return Math.min(Math.max((percent / largestAllocation.value) * 100, 0), 100);
}

const allocationSummary = computed(() => {
  const parts = allocationLegend.value.map(
    (slice) => `${slice.label} ${formatPercentage(slice.percent)}%`,
  );
  return `Position allocation: ${parts.join(', ')}`;
});

function highlight(index: number) {
  activeIndex.value = index;
}

function clearHighlight(index: number) {
  if (activeIndex.value === index) activeIndex.value = null;
}
</script>

<template>
  <!-- Container query: the two charts sit side by side from 48rem of this section, otherwise stack -->
  <div class="@container min-w-0">
    <div class="grid min-w-0 grid-cols-1 gap-4 @3xl:grid-cols-2 md:gap-6">
      <BaseCard title="Position allocation" subtitle="By current market value">
        <template #icon>
          <PortfolioIcon name="pie" size="md" />
        </template>

        <div v-if="positions.length" class="flex flex-1 flex-col gap-4">
          <div class="mx-auto w-full max-w-48 shrink-0 @sm:max-w-56">
            <AllocationDonut
              v-model:active="activeIndex"
              :slices="donutSlices"
              :label="allocationSummary"
              @select="toggleGroup"
            >
              <template #default="{ slice }">
                <template v-if="slice">
                  <span class="font-mono text-2xl font-semibold tabular-nums text-brand-primary">
                    {{ formatPercentage(slice.percent) }}%
                  </span>
                  <span class="mt-1.5 flex items-center gap-1.5 text-xs text-brand-secondary">
                    <span class="size-2 rounded-full" :style="{ backgroundColor: slice.color }" />
                    {{ slice.label }}
                  </span>
                </template>
                <template v-else>
                  <span class="font-mono text-2xl font-semibold tabular-nums text-brand-primary">
                    {{ positions.length }}
                  </span>
                  <span class="mt-1.5 text-xs text-brand-secondary">
                    {{ positions.length === 1 ? 'position' : 'positions' }}
                  </span>
                </template>
              </template>
            </AllocationDonut>
          </div>

          <ul class="flex flex-col gap-0.5 text-sm" aria-label="Allocation legend">
            <template v-for="(slice, index) in allocationLegend" :key="slice.id">
              <li
                :title="slice.detail"
                class="rounded-md transition-colors duration-150 hover:bg-brand-surface-hover focus-within:bg-brand-surface-hover"
                :class="activeIndex === index && 'bg-brand-surface-hover'"
                @mouseenter="highlight(index)"
                @mouseleave="clearHighlight(index)"
                @focusin="highlight(index)"
                @focusout="clearHighlight(index)"
              >
                <!-- A group row is a button that opens the list of its positions -->
                <component
                  :is="slice.children ? 'button' : 'div'"
                  :type="slice.children ? 'button' : undefined"
                  :aria-expanded="slice.children ? groupOpen : undefined"
                  :aria-controls="slice.children ? 'allocation-group' : undefined"
                  :tabindex="slice.children ? undefined : 0"
                  class="flex w-full min-w-0 items-center gap-2.5 rounded-md px-2 py-1.5 text-left focus-visible:outline-2 focus-visible:outline-brand-focus"
                  :class="slice.children ? 'cursor-pointer' : 'cursor-default'"
                  @click="slice.children && (groupOpen = !groupOpen)"
                >
                  <span
                    class="size-2 shrink-0 rounded-full"
                    :style="{ backgroundColor: slice.color }"
                    aria-hidden="true"
                  />
                  <span class="min-w-0 flex-1 truncate @sm:w-28 @sm:flex-none">
                    <span class="font-mono text-xs font-semibold text-brand-primary">
                      {{ slice.label }}
                    </span>
                    <span v-if="slice.children" class="ml-1.5 text-xs text-brand-secondary">
                      {{ slice.detail }}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    class="relative hidden h-1.5 min-w-8 flex-1 overflow-hidden rounded-full bg-brand-surface-raised @sm:block"
                  >
                    <span
                      class="absolute inset-y-0 left-0 rounded-full"
                      :style="{
                        width: `${barShare(slice.percent)}%`,
                        backgroundColor: slice.color,
                      }"
                    />
                  </span>
                  <span
                    class="hidden w-20 shrink-0 text-right font-mono text-xs tabular-nums text-brand-secondary @sm:block"
                  >
                    {{ slice.amount }}
                  </span>
                  <span
                    class="w-14 shrink-0 text-right font-mono text-sm font-semibold tabular-nums text-brand-primary"
                  >
                    {{ formatPercentage(slice.percent) }}%
                  </span>
                  <svg
                    v-if="slice.children"
                    viewBox="0 0 16 16"
                    class="size-3.5 shrink-0 text-brand-muted-2 transition-transform duration-150"
                    :class="groupOpen && 'rotate-180'"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </component>
              </li>

              <!-- Positions inside the group, indented under its row -->
              <li v-if="slice.children && groupOpen" id="allocation-group" class="pb-1 pl-6">
                <ul class="flex flex-col border-l border-brand-border pl-3">
                  <li
                    v-for="child in slice.children"
                    :key="child.id"
                    :title="child.detail"
                    class="flex min-w-0 items-center gap-2.5 rounded-md px-2 py-1.5 text-xs"
                  >
                    <span class="w-14 shrink-0 font-mono font-semibold text-brand-primary">
                      {{ child.label }}
                    </span>
                    <span class="min-w-0 flex-1 truncate text-brand-secondary">
                      {{ child.detail }}
                    </span>
                    <span
                      class="hidden shrink-0 font-mono text-brand-secondary tabular-nums @sm:block"
                    >
                      {{ child.amount }}
                    </span>
                    <span
                      class="w-12 shrink-0 text-right font-mono font-semibold tabular-nums text-brand-primary"
                    >
                      {{ formatPercentage(child.percent) }}%
                    </span>
                  </li>
                </ul>
              </li>
            </template>
          </ul>
        </div>
        <p v-else class="py-16 text-center text-sm text-brand-secondary">
          Add positions to see allocation.
        </p>
      </BaseCard>

      <PositionReturns :positions="positions" />
    </div>
  </div>
</template>
