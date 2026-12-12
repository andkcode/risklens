<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import type { WatchlistAsset } from '../../types/dashboard';
import { rowEnter } from '../../composables/dashboard/rowEnter';
import { riskLevelTone } from '../kpi/kpiTone';
import BaseCard from '../base/BaseCard.vue';
import EmptyState from '../feedback/EmptyState.vue';
import TrendValue from '../ui/TrendValue.vue';
import DashboardIcon from '../icons/DashboardIcons.vue';
import MeterBar from '../ui/MeterBar.vue';
import UiBadge from '../ui/UiBadge.vue';
import UiSegmented from '../ui/UiSegmented.vue';

const props = defineProps<{
  stocks: WatchlistAsset[];
  crypto: WatchlistAsset[];
}>();

type GroupKey = 'stocks' | 'crypto';
type SortKey = 'risk' | 'change' | 'name';

const groups: Record<GroupKey, { label: string; emptyText: string }> = {
  stocks: { label: 'Stocks', emptyText: 'No stocks to display.' },
  crypto: { label: 'Crypto', emptyText: 'No crypto assets to display.' },
};

const selected = ref<GroupKey>('stocks');
const sortKey = ref<SortKey>('risk');
const group = computed(() => groups[selected.value]);

const groupOptions = computed<{ value: GroupKey; label: string; count: number }[]>(() => [
  { value: 'stocks', label: groups.stocks.label, count: props.stocks.length },
  { value: 'crypto', label: groups.crypto.label, count: props.crypto.length },
]);

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'risk', label: 'Risk' },
  { value: 'change', label: '24h' },
  { value: 'name', label: 'A–Z' },
];

/** "+4.28%" or "−0.74%" to a plain number; null when the text is not a number. */
function parseChange(change: string): number | null {
  const value = Number.parseFloat(change.replace('−', '-'));
  return Number.isFinite(value) ? value : null;
}

const rows = computed(() => {
  const list = (selected.value === 'stocks' ? props.stocks : props.crypto).map((item) => ({
    ...item,
    change: parseChange(item.change24h),
    tone: riskLevelTone(item.riskLevel),
  }));
  const key = sortKey.value;
  return list.sort((a, b) => {
    if (key === 'name') return a.name.localeCompare(b.name);
    if (key === 'change') return (b.change ?? -Infinity) - (a.change ?? -Infinity);
    return b.riskScore - a.riskScore;
  });
});

/** Figures under the list, derived from the visible group. */
const summary = computed(() => {
  const list = rows.value;
  if (!list.length) return null;
  const avg = Math.round(list.reduce((sum, item) => sum + item.riskScore, 0) / list.length);
  const riskiest = list.reduce((top, item) => (item.riskScore > top.riskScore ? item : top));
  const movers = list.filter((item) => item.change !== null);
  const mover = movers.length
    ? movers.reduce((top, item) => (Math.abs(item.change!) > Math.abs(top.change!) ? item : top))
    : null;
  return { avg, avgTone: riskLevelTone(riskiest.riskLevel), riskiest, mover };
});
</script>

<template>
  <BaseCard
    as="section"
    flush
    title="Asset risk watchlist"
    subtitle="Highest-risk positions · Real-time"
    class="flex min-w-0 flex-col"
  >
    <template #icon>
      <DashboardIcon name="eye" :size="16" />
    </template>
    <template #header-actions>
      <UiSegmented v-model="selected" :options="groupOptions" label="Asset group" />
    </template>

    <EmptyState v-if="rows.length === 0" :title="group.emptyText" heading-level="3" />

    <template v-else>
      <!-- Toolbar: sorting -->
      <div
        class="flex items-center justify-between gap-3 border-b border-brand-border px-4 py-3 md:px-5"
      >
        <p class="text-xs text-brand-secondary" aria-live="polite">
          {{ rows.length }} {{ rows.length === 1 ? 'asset' : 'assets' }}
        </p>
        <div class="flex items-center gap-2">
          <span class="text-xs text-brand-secondary" aria-hidden="true">Sort by</span>
          <UiSegmented
            v-model="sortKey"
            :options="sortOptions"
            label="Sort watchlist"
            mode="radio"
          />
        </div>
      </div>

      <!-- Wide card: table. The card is a size container, so the switch follows its width -->
      <div class="hidden @2xl:block">
        <table class="w-full border-collapse text-left">
          <caption class="sr-only">
            {{
              group.label
            }}
            risk table
          </caption>
          <thead>
            <tr
              class="h-10 border-b border-brand-border bg-brand-surface-raised/40 text-xs font-semibold tracking-wider text-brand-secondary uppercase"
            >
              <th scope="col" class="w-12 pr-0 pl-5 text-left">
                <span class="sr-only">Rank</span>
              </th>
              <th scope="col" class="px-3 text-left">Asset</th>
              <th scope="col" class="px-3 text-right">Price</th>
              <th scope="col" class="px-3 text-right">24h</th>
              <th scope="col" class="py-2 pr-5 pl-8 text-left">Risk</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-brand-border">
            <tr
              v-for="(item, index) in rows"
              :key="item.id"
              v-bind="rowEnter(index)"
              class="h-14 transition-colors hover:bg-brand-surface-hover"
            >
              <td
                class="w-12 pr-0 pl-5 font-mono text-xs text-brand-muted-2 tabular-nums"
                aria-hidden="true"
              >
                {{ index + 1 }}
              </td>
              <td class="px-3 py-3 whitespace-nowrap">
                <span class="font-mono text-sm font-semibold text-brand-primary">
                  {{ item.name }}
                </span>
              </td>
              <td
                class="px-3 py-3 text-right font-mono text-sm whitespace-nowrap text-brand-primary tabular-nums"
              >
                {{ item.price }}
              </td>
              <td class="px-3 py-3 text-right text-sm whitespace-nowrap">
                <TrendValue v-if="item.change !== null" :value="item.change" />
                <span v-else class="text-brand-secondary">{{ item.change24h }}</span>
              </td>
              <td class="py-3 pr-5 pl-8">
                <div class="flex min-w-56 items-center gap-3">
                  <UiBadge :tone="item.tone" dot class="w-[4.75rem] justify-start">
                    {{ item.riskLevel }}
                  </UiBadge>
                  <div class="min-w-16 flex-1">
                    <MeterBar
                      :value="item.riskScore"
                      :tone="item.tone"
                      :label="`${item.name} risk score`"
                      size="xs"
                    />
                  </div>
                  <span
                    class="w-7 text-right font-mono text-sm font-semibold tabular-nums text-brand-primary"
                  >
                    {{ item.riskScore }}
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Narrow card: two-line rows. Line 1: ticker, badge, price. Line 2: risk meter, 24h -->
      <ul class="divide-y divide-brand-border @2xl:hidden">
        <li
          v-for="(item, index) in rows"
          :key="item.id"
          v-bind="rowEnter(index)"
          class="flex flex-col gap-2.5 px-4 py-3.5 transition-colors hover:bg-brand-surface-hover md:px-5"
        >
          <div class="flex items-center justify-between gap-3">
            <div class="flex min-w-0 items-center gap-2.5">
              <span class="font-mono text-sm font-semibold text-brand-primary">
                {{ item.name }}
              </span>
              <UiBadge :tone="item.tone" dot>{{ item.riskLevel }}</UiBadge>
            </div>
            <span
              class="shrink-0 font-mono text-base font-semibold whitespace-nowrap text-brand-primary tabular-nums"
            >
              {{ item.price }}
            </span>
          </div>

          <div class="flex items-center gap-3">
            <div class="flex min-w-0 flex-1 items-center gap-2.5">
              <div class="min-w-0 flex-1">
                <MeterBar
                  :value="item.riskScore"
                  :tone="item.tone"
                  :label="`${item.name} risk score`"
                  size="xs"
                />
              </div>
              <span
                class="w-6 shrink-0 text-right font-mono text-xs font-semibold tabular-nums text-brand-primary"
              >
                {{ item.riskScore }}
              </span>
            </div>
            <span class="shrink-0 text-sm">
              <TrendValue v-if="item.change !== null" :value="item.change" />
              <span v-else class="text-brand-secondary">{{ item.change24h }}</span>
            </span>
          </div>
        </li>
      </ul>

      <!-- Figures for the visible group -->
      <dl
        v-if="summary"
        class="mt-auto flex divide-x divide-brand-border border-t border-brand-border"
      >
        <div class="min-w-0 flex-1 px-4 py-3.5 md:px-5">
          <dt class="text-xs text-brand-secondary">Avg risk</dt>
          <dd class="mt-0.5 font-mono text-sm font-semibold text-brand-primary tabular-nums">
            {{ summary.avg }}<span class="font-normal text-brand-secondary"> / 100</span>
          </dd>
        </div>
        <div class="min-w-0 flex-1 px-4 py-3.5 md:px-5">
          <dt class="text-xs text-brand-secondary">Riskiest</dt>
          <dd class="mt-0.5 truncate font-mono text-sm font-semibold text-brand-primary">
            {{ summary.riskiest.name }}
            <span class="font-normal text-brand-secondary tabular-nums">
              {{ summary.riskiest.riskScore }}
            </span>
          </dd>
        </div>
        <div v-if="summary.mover" class="min-w-0 flex-1 px-4 py-3.5 md:px-5">
          <dt class="text-xs text-brand-secondary">Top mover</dt>
          <dd class="mt-0.5 flex items-baseline gap-2 font-mono text-sm font-semibold">
            <span class="truncate text-brand-primary">{{ summary.mover.name }}</span>
            <TrendValue :value="summary.mover.change!" class="text-xs" />
          </dd>
        </div>
      </dl>
    </template>
  </BaseCard>
</template>
