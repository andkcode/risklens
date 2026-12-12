<script setup lang="ts">
import { computed, toRef } from 'vue';
import {
  returnPercent,
  usePortfolioPositionsTable,
  type PositionSort,
  type RiskFilter,
} from '../../../composables/portfolio/usePortfolioPositionsTable';
import { parseTrend } from '../../../utils/parseTrend';
import type { PortfolioDetailData, PortfolioPosition } from '../../../types/portfolios';
import { riskLevelTone, toneStyle } from '../../kpi/kpiTone';
import BaseButton from '../../base/BaseButton.vue';
import BaseCard from '../../base/BaseCard.vue';
import BaseTable from '../../base/BaseTable.vue';
import BaseInput from '../../base/BaseInput.vue';
import TrendValue from '../../ui/TrendValue.vue';
import MeterBar from '../../ui/MeterBar.vue';
import UiBadge from '../../ui/UiBadge.vue';
import UiSegmented from '../../ui/UiSegmented.vue';
import BaseIcon from '../../icons/PortfolioIcons.vue';
import { formatPercentage } from '../../../utils/formatPercentage';

const props = defineProps<{
  portfolio: PortfolioDetailData;
  isSaving: boolean;
}>();

const emit = defineEmits<{
  (event: 'edit', position: PortfolioPosition): void;
  (event: 'delete', position: PortfolioPosition): void;
}>();

const { searchQuery, riskFilter, sortKey, riskCounts, filteredPositions } =
  usePortfolioPositionsTable(toRef(props, 'portfolio'));

const filterOptions = computed<{ value: RiskFilter; label: string; count: number }[]>(() => [
  { value: 'all', label: 'All', count: riskCounts.value.all },
  { value: 'High', label: 'High', count: riskCounts.value.High },
  { value: 'Medium', label: 'Medium', count: riskCounts.value.Medium },
  { value: 'Low', label: 'Low', count: riskCounts.value.Low },
]);

const sortOptions: { value: PositionSort; label: string }[] = [
  { value: 'value', label: 'Value' },
  { value: 'weight', label: 'Weight' },
  { value: 'pl', label: 'P/L' },
  { value: 'risk', label: 'Risk' },
];

function assetLabel(position: PortfolioPosition): string {
  return position.assetType === 'crypto' ? 'Crypto' : 'Stock';
}

/** Weight bars are scaled to the largest holding so differences stay readable. */
const weightScale = computed(() =>
  Math.max(1, ...props.portfolio.positions.map((pos) => pos.allocationPercent)),
);

const portfolioReturn = computed(() => {
  const profit = parseTrend(props.portfolio.unrealizedProfit)?.value;
  const cost = parseTrend(props.portfolio.costBasis)?.value;
  return profit !== undefined && cost ? (profit / cost) * 100 : null;
});

/*
 * Table vs. list is decided by the card's own width (@[50rem]). The card is flush and
 * the table runs edge to edge; quantity and average price get their own columns, so
 * the eight columns fit in about 50rem. Narrower cards get compact two-line rows.
 */
</script>

<template>
  <BaseCard
    title="Comprehensive positions"
    :subtitle="`${portfolio.positions?.length || 0} positions · Market values and allocation`"
    flush
    class="min-w-0"
  >
    <template #icon>
      <BaseIcon name="layers" size="md" />
    </template>

    <template #header-actions>
      <BaseInput
        v-model="searchQuery"
        type="search"
        placeholder="Search positions"
        aria-label="Search positions"
        auto-complete="off"
        class="w-full @lg:w-64"
      >
        <template #prefix>
          <span class="shrink-0 text-brand-muted-2" aria-hidden="true">
            <BaseIcon name="search" />
          </span>
        </template>
      </BaseInput>
    </template>

    <!-- Toolbar: risk filter with counts on the left, sort on the right -->
    <div
      v-if="portfolio.positions.length"
      class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-brand-border px-4 py-3 md:px-5"
    >
      <UiSegmented
        v-model="riskFilter"
        :options="filterOptions"
        label="Filter positions by risk"
        mode="radio"
        class="flex w-full *:flex-1 @lg:inline-flex @lg:w-auto @lg:*:flex-none"
      />
      <div class="flex w-full items-center gap-2 @lg:w-auto">
        <span class="text-xs text-brand-secondary" aria-hidden="true">Sort by</span>
        <UiSegmented
          v-model="sortKey"
          :options="sortOptions"
          label="Sort positions"
          mode="radio"
          class="flex min-w-0 flex-1 *:flex-1 @lg:inline-flex @lg:flex-none @lg:*:flex-none"
        />
      </div>
    </div>

    <div v-if="!filteredPositions.length" class="p-4 md:p-5">
      <p
        class="rounded-lg border border-dashed border-brand-border px-3 py-8 text-center text-sm text-brand-secondary"
      >
        {{
          portfolio.positions.length
            ? 'No matching positions found.'
            : 'No positions yet. Add your first position below.'
        }}
      </p>
    </div>

    <!-- Wide card: edge-to-edge table -->
    <BaseTable
      v-else
      caption="Portfolio positions"
      min-width="50rem"
      bare
      class="hidden @[50rem]:block"
    >
      <template #header>
        <th scope="col" class="pr-2 pl-4 text-left md:pl-5">Asset</th>
        <th scope="col" class="px-2 text-right">Quantity</th>
        <th scope="col" class="px-2 text-right">Avg price</th>
        <th scope="col" class="px-2 text-right">Market value</th>
        <th scope="col" class="px-2 text-left">Weight</th>
        <th scope="col" class="px-2 text-right">P/L</th>
        <th scope="col" class="px-2 text-left">Risk</th>
        <th scope="col" class="pr-4 pl-2 text-right md:pr-5">
          <span class="sr-only">Actions</span>
        </th>
      </template>

      <template #body>
        <tr v-for="pos in filteredPositions" :key="pos.id">
          <td class="min-w-40 py-3.5 pr-2 pl-4 align-middle md:pl-5">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-mono text-sm font-semibold whitespace-nowrap text-brand-primary">
                  {{ pos.ticker }}
                </span>
                <span
                  class="text-[0.625rem] font-semibold tracking-wider text-brand-muted-2 uppercase"
                >
                  {{ assetLabel(pos) }}
                </span>
              </div>
              <p class="line-clamp-1 text-xs leading-5 text-brand-secondary" :title="pos.name">
                {{ pos.name }}
              </p>
            </div>
          </td>
          <td
            class="px-2 py-3.5 text-right font-mono text-sm whitespace-nowrap text-brand-primary tabular-nums"
          >
            {{ pos.quantity }}
          </td>
          <td
            class="px-2 py-3.5 text-right font-mono text-sm whitespace-nowrap text-brand-secondary tabular-nums"
          >
            {{ pos.avgPurchasePrice }}
          </td>
          <td
            class="px-2 py-3.5 text-right font-mono text-sm font-semibold whitespace-nowrap text-brand-primary tabular-nums"
          >
            {{ pos.currentMarketValue }}
          </td>
          <td class="px-2 py-3.5">
            <div class="flex w-20 items-center gap-2">
              <div class="min-w-0 flex-1">
                <MeterBar
                  :value="pos.allocationPercent"
                  :max="weightScale"
                  tone="accent"
                  :label="`Weight of ${pos.ticker}`"
                  size="xs"
                />
              </div>
              <span class="shrink-0 text-right font-mono text-xs text-brand-primary tabular-nums">
                {{ formatPercentage(pos.allocationPercent) }}%
              </span>
            </div>
          </td>
          <td class="px-2 py-3.5 text-right font-mono whitespace-nowrap tabular-nums">
            <div class="text-sm">
              <TrendValue v-if="parseTrend(pos.profitLoss)" v-bind="parseTrend(pos.profitLoss)!" />
              <span v-else class="font-semibold">{{ pos.profitLoss }}</span>
            </div>
            <div v-if="returnPercent(pos) !== null" class="text-xs">
              <TrendValue
                :value="returnPercent(pos)!"
                format="percent"
                :decimals="1"
                icon="trend"
              />
            </div>
          </td>
          <td class="px-2 py-3.5 whitespace-nowrap">
            <UiBadge :tone="riskLevelTone(pos.riskRating)" dot>{{ pos.riskRating }}</UiBadge>
          </td>
          <td class="py-3.5 pr-4 pl-2 md:pr-5">
            <div class="flex justify-end gap-0.5">
              <BaseButton
                variant="ghost"
                size="icon"
                :aria-label="`Edit ${pos.name}`"
                :title="`Edit ${pos.name}`"
                :disabled="isSaving"
                @click="emit('edit', pos)"
              >
                <BaseIcon name="edit" />
              </BaseButton>
              <BaseButton
                variant="ghost"
                size="icon"
                class="hover:text-market-danger"
                :aria-label="`Delete ${pos.name}`"
                :title="`Delete ${pos.name}`"
                :disabled="isSaving"
                @click="emit('delete', pos)"
              >
                <BaseIcon name="trash" />
              </BaseButton>
            </div>
          </td>
        </tr>
      </template>
    </BaseTable>

    <!-- Narrow card: compact two-line rows with the actions on the right -->
    <ul
      v-if="filteredPositions.length"
      class="flex flex-col divide-y divide-brand-border @[50rem]:hidden"
      aria-label="Portfolio positions"
    >
      <li
        v-for="pos in filteredPositions"
        :key="pos.id"
        class="flex items-center gap-1 py-2 pr-2 pl-4 transition-colors hover:bg-brand-surface-hover md:pl-5"
      >
        <div class="min-w-0 flex-1">
          <!-- Line 1: ticker, name, market value -->
          <div class="flex items-baseline justify-between gap-3">
            <p class="flex min-w-0 items-baseline gap-2">
              <span
                class="shrink-0 self-center size-1.5 rounded-full"
                :style="toneStyle(riskLevelTone(pos.riskRating))"
                style="background: var(--kpi-tone)"
                :title="`${pos.riskRating} risk`"
                role="img"
                :aria-label="`${pos.riskRating} risk`"
              />
              <span class="font-mono text-sm font-semibold text-brand-primary">{{
                pos.ticker
              }}</span>
              <span class="truncate text-xs text-brand-secondary" :title="pos.name">
                {{ pos.name }}
              </span>
            </p>
            <span class="shrink-0 font-mono text-sm font-semibold text-brand-primary tabular-nums">
              {{ pos.currentMarketValue }}
            </span>
          </div>
          <!-- Line 2: holding and weight, return -->
          <div class="mt-0.5 flex items-baseline justify-between gap-3 text-xs">
            <span class="min-w-0 truncate font-mono text-brand-secondary tabular-nums">
              {{ pos.quantity
              }}<span class="hidden @xs:inline"> × {{ pos.avgPurchasePrice }}</span> ·
              {{ formatPercentage(pos.allocationPercent) }}%
            </span>
            <span v-if="returnPercent(pos) !== null" class="shrink-0 font-mono tabular-nums">
              <TrendValue
                :value="returnPercent(pos)!"
                format="percent"
                :decimals="1"
                icon="trend"
              />
            </span>
          </div>
        </div>
        <div class="flex shrink-0 items-center">
          <BaseButton
            variant="ghost"
            size="icon"
            :aria-label="`Edit ${pos.name}`"
            :title="`Edit ${pos.name}`"
            :disabled="isSaving"
            @click="emit('edit', pos)"
          >
            <BaseIcon name="edit" />
          </BaseButton>
          <BaseButton
            variant="ghost"
            size="icon"
            class="hover:text-market-danger"
            :aria-label="`Delete ${pos.name}`"
            :title="`Delete ${pos.name}`"
            :disabled="isSaving"
            @click="emit('delete', pos)"
          >
            <BaseIcon name="trash" />
          </BaseButton>
        </div>
      </li>
    </ul>

    <!-- Totals of the whole portfolio, not of the filtered list -->
    <dl
      class="mt-auto grid grid-cols-2 border-t border-brand-border @sm:flex @sm:divide-x @sm:divide-brand-border"
    >
      <div class="min-w-0 flex-1 border-r border-brand-border px-4 py-3.5 @sm:border-r-0 md:px-5">
        <dt class="text-xs text-brand-secondary">Market value</dt>
        <dd class="mt-0.5 truncate font-mono text-sm font-semibold text-brand-primary tabular-nums">
          {{ portfolio.totalValue }}
        </dd>
      </div>
      <div class="min-w-0 flex-1 px-4 py-3.5 md:px-5">
        <dt class="text-xs text-brand-secondary">Cost basis</dt>
        <dd class="mt-0.5 truncate font-mono text-sm font-semibold text-brand-primary tabular-nums">
          {{ portfolio.costBasis }}
        </dd>
      </div>
      <div
        class="col-span-2 min-w-0 flex-1 border-t border-brand-border px-4 py-3.5 @sm:col-span-1 @sm:border-t-0 md:px-5"
      >
        <dt class="text-xs text-brand-secondary">Unrealized profit</dt>
        <dd
          class="mt-0.5 flex flex-wrap items-baseline gap-x-2 font-mono text-sm font-semibold tabular-nums"
        >
          <TrendValue
            v-if="parseTrend(portfolio.unrealizedProfit)"
            v-bind="parseTrend(portfolio.unrealizedProfit)!"
          />
          <span v-else class="text-brand-primary">{{ portfolio.unrealizedProfit }}</span>
          <span v-if="portfolioReturn !== null" class="text-xs font-medium">
            <TrendValue :value="portfolioReturn" format="percent" :decimals="1" icon="trend" />
          </span>
        </dd>
      </div>
    </dl>
  </BaseCard>
</template>
