<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { computed } from 'vue';
import type { RiskTimelineItem } from '../../types/risk';
import { rowEnterStyle } from '../../utils/riskFormat';
import BaseCard from '../base/BaseCard.vue';
import EmptyState from '../feedback/EmptyState.vue';
import RiskIcons from '../icons/RiskIcons.vue';
import { riskLevelTone, toneStyle } from '../kpi/kpiTone';
import MeterBar from '../ui/MeterBar.vue';
import UiBadge from '../ui/UiBadge.vue';

const props = defineProps<{
  items: RiskTimelineItem[];
}>();

/** "68.4%" to 68.4; 0 when the text is not a number. */
function parseVolatility(text: string): number {
  const value = Number.parseFloat(text);
  return Number.isFinite(value) ? value : 0;
}

/** Most volatile first: the chart reads as a ranking. */
const rows = computed(() =>
  props.items
    .map((item) => ({ ...item, vol: parseVolatility(item.volatility) }))
    .sort((a, b) => b.vol - a.vol),
);

/** Axis maximum in steps of 40, so the four gridlines fall on round numbers (20, 40, 60, 80). */
const axisMax = computed(() => {
  const top = Math.max(...rows.value.map((row) => row.vol), 0);
  return Math.max(40, Math.ceil(top / 40) * 40);
});
const ticks = computed(() => [0, 1, 2, 3, 4].map((step) => (axisMax.value / 4) * step));

const barWidth = (vol: number) => `${Math.max((vol / axisMax.value) * 100, vol > 0 ? 1 : 0)}%`;

const summary = computed(() => {
  if (!rows.value.length) return null;
  const average = rows.value.reduce((sum, row) => sum + row.vol, 0) / rows.value.length;
  const leastLiquid = rows.value.reduce((low, row) =>
    row.liquidityScore < low.liquidityScore ? row : low,
  );
  return { top: rows.value[0], average, leastLiquid };
});

const chartSummary = computed(
  () =>
    `Volatility by position: ${rows.value.map((row) => `${row.ticker} ${row.volatility}`).join(', ')}`,
);
</script>

<template>
  <BaseCard
    as="section"
    flush
    title="Asset risk schedule & volatility timeline"
    subtitle="Forward-looking liquidity, volatility and lockup risk by position"
    aria-label="Asset risk schedule and volatility timeline"
    class="flex flex-col"
  >
    <template #icon>
      <RiskIcons name="clock" :size="16" aria-hidden="true" />
    </template>
    <template #header-actions>
      <UiBadge tone="neutral">Volatility period: 3M</UiBadge>
    </template>

    <EmptyState
      v-if="!items.length"
      title="No positions to show"
      description="Add positions to the portfolio to see their schedule and volatility."
    />

    <template v-else>
      <!-- Column labels and the volatility axis; wide card only -->
      <div
        class="hidden grid-cols-[6.5rem_minmax(0,1fr)_7rem_11rem] items-end gap-x-5 border-b border-brand-border bg-brand-surface-raised/40 px-4 py-2.5 text-xs font-semibold tracking-wider text-brand-secondary uppercase @2xl:grid md:px-5"
        aria-hidden="true"
      >
        <span>Asset</span>
        <span class="relative block h-4">
          <span class="absolute inset-y-0 left-0">Volatility · 3M</span>
        </span>
        <span>Liquidity</span>
        <span>Lockup schedule</span>
      </div>

      <ol class="flex flex-col px-4 md:px-5" role="img" :aria-label="chartSummary">
        <li
          v-for="(asset, index) in rows"
          :key="asset.id || asset.ticker"
          class="border-b border-brand-border py-3.5 last:border-b-0"
          :class="index < 6 && 'ui-enter'"
          :style="{ ...rowEnterStyle(index), ...toneStyle(riskLevelTone(asset.riskLevel)) }"
        >
          <div
            class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2.5 @2xl:grid-cols-[6.5rem_minmax(0,1fr)_7rem_11rem]"
          >
            <!-- Asset -->
            <div class="min-w-0">
              <p class="flex items-center gap-2">
                <span class="font-mono text-sm font-semibold text-brand-primary">
                  {{ asset.ticker }}
                </span>
                <UiBadge :tone="riskLevelTone(asset.riskLevel)" dot class="@2xl:hidden">
                  {{ asset.riskLevel }}
                </UiBadge>
              </p>
              <p class="truncate text-xs text-brand-secondary">
                {{ asset.name }} · {{ asset.category }}
              </p>
            </div>

            <!-- Volatility value: next to the asset on narrow cards, after the bar on wide ones -->
            <span
              class="justify-self-end font-mono text-sm font-semibold tabular-nums text-brand-primary @2xl:hidden"
            >
              {{ asset.volatility }}
            </span>

            <!-- Volatility bar on a gridded track -->
            <div
              class="col-span-2 flex items-center gap-3 @2xl:col-span-1 @2xl:col-start-2 @2xl:row-start-1"
            >
              <div
                class="relative h-3 min-w-0 flex-1 rounded-sm bg-brand-surface-raised/60"
                aria-hidden="true"
              >
                <span
                  v-for="step in 3"
                  :key="step"
                  class="absolute -inset-y-1 w-px bg-brand-border"
                  :style="{ left: `${step * 25}%` }"
                />
                <span
                  class="ui-meter-fill absolute inset-y-0 left-0 rounded-r-sm"
                  :style="{ width: barWidth(asset.vol) }"
                />
              </div>
              <span
                class="hidden w-14 shrink-0 text-right font-mono text-sm font-semibold tabular-nums text-brand-primary @2xl:block"
              >
                {{ asset.volatility }}
              </span>
            </div>

            <!-- Liquidity and lockup: two halves under the bar on narrow cards, own columns on wide -->
            <div class="col-span-2 grid grid-cols-2 gap-x-5 @2xl:contents">
              <div class="min-w-0 @2xl:col-start-3 @2xl:row-start-1">
                <p class="flex justify-between text-xs text-brand-secondary @2xl:hidden">
                  <span>Liquidity</span>
                  <span class="font-mono tabular-nums text-brand-primary">{{
                    asset.liquidityScore
                  }}</span>
                </p>
                <div class="mt-1.5 flex items-center gap-2.5 @2xl:mt-0">
                  <div class="min-w-0 flex-1">
                    <MeterBar
                      :value="asset.liquidityScore"
                      :label="`Liquidity score for ${asset.ticker}`"
                      size="xs"
                    />
                  </div>
                  <span
                    class="hidden w-8 shrink-0 text-right font-mono text-xs tabular-nums text-brand-secondary @2xl:block"
                  >
                    {{ asset.liquidityScore }}
                  </span>
                </div>
              </div>

              <div class="min-w-0 @2xl:col-start-4 @2xl:row-start-1">
                <p class="truncate text-xs text-brand-secondary">{{ asset.scheduleLabel }}</p>
                <div class="mt-1.5">
                  <MeterBar
                    :value="asset.scheduleProgressPercent"
                    :label="`Schedule progress for ${asset.ticker}`"
                    size="xs"
                  />
                </div>
              </div>
            </div>
          </div>
        </li>
      </ol>

      <!-- Axis under the chart (wide) -->
      <div
        class="relative -mt-1 mb-3 hidden grid-cols-[6.5rem_minmax(0,1fr)_7rem_11rem] gap-x-5 px-4 @2xl:grid md:px-5"
        aria-hidden="true"
      >
        <span
          class="col-start-2 flex justify-between pr-[4.25rem] font-mono text-[10px] text-brand-muted-2 tabular-nums"
        >
          <span v-for="tick in ticks" :key="tick">{{ tick }}%</span>
        </span>
      </div>

      <!-- Figures for the whole portfolio -->
      <dl
        v-if="summary"
        class="mt-auto grid grid-cols-2 border-t border-brand-border @sm:flex @sm:divide-x @sm:divide-brand-border"
      >
        <div class="min-w-0 flex-1 border-r border-brand-border px-4 py-3.5 @sm:border-r-0 md:px-5">
          <dt class="text-xs text-brand-secondary">Most volatile</dt>
          <dd class="mt-0.5 flex flex-wrap items-baseline gap-x-2 font-mono text-sm font-semibold">
            <span class="text-brand-primary">{{ summary.top.ticker }}</span>
            <span class="text-xs font-medium text-brand-secondary tabular-nums">
              {{ summary.top.volatility }}
            </span>
          </dd>
        </div>
        <div class="min-w-0 flex-1 px-4 py-3.5 md:px-5">
          <dt class="text-xs text-brand-secondary">Average volatility</dt>
          <dd class="mt-0.5 font-mono text-sm font-semibold text-brand-primary tabular-nums">
            {{ summary.average.toFixed(1) }}%
          </dd>
        </div>
        <div
          class="col-span-2 min-w-0 flex-1 border-t border-brand-border px-4 py-3.5 @sm:col-span-1 @sm:border-t-0 md:px-5"
        >
          <dt class="text-xs text-brand-secondary">Least liquid</dt>
          <dd class="mt-0.5 flex flex-wrap items-baseline gap-x-2 font-mono text-sm font-semibold">
            <span class="text-brand-primary">{{ summary.leastLiquid.ticker }}</span>
            <span class="text-xs font-medium text-brand-secondary tabular-nums">
              {{ summary.leastLiquid.liquidityScore }}/100
            </span>
          </dd>
        </div>
      </dl>
    </template>
  </BaseCard>
</template>
