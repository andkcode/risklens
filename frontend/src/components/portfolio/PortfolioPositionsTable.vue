<script setup lang="ts">
import { toRef } from 'vue';
import { usePortfolioPositionsTable } from '../../composables/portfolio/usePortfolioPositionsTable';
import type { PortfolioDetailData } from '../../types/portfolios';
import BaseCard from '../BaseCard.vue';
import BaseTable from '../BaseTable.vue';
import BaseInput from '../BaseInput.vue';
import BaseIcon from '../icons/PortfolioIcons.vue';
import { getRiskBadgeClass } from '../../utils/riskStyle';
import { formatPercentage } from '../../utils/formatPercentage';

const props = defineProps<{
  portfolio: PortfolioDetailData;
  isSaving: boolean;
}>();

const { searchQuery, filteredPositions } = usePortfolioPositionsTable(toRef(props, 'portfolio'));
defineEmits<{
  (event: 'edit', position: PortfolioDetailData['positions'][number]): void;
  (event: 'delete', position: PortfolioDetailData['positions'][number]): void;
}>();

const compactNumberFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  compactDisplay: 'short',
  maximumFractionDigits: 1,
});

function formatCompactProfitLoss(value: string): string {
  const match = value.match(/^([+-]?)\s*([^0-9\s]*)\s*([\d,]+(?:\.\d+)?)\s*([^0-9]*)$/);
  if (!match) return value;

  const [, sign, currency, amount] = match;
  const numericAmount = Number(amount.replaceAll(',', ''));
  if (!Number.isFinite(numericAmount) || numericAmount < 1000) return value;

  return `${sign}${currency}${compactNumberFormatter.format(numericAmount)}`;
}
</script>

<template>
  <BaseCard
    variant="standard"
    :title="`Comprehensive positions`"
    :subtitle="`${portfolio.positions?.length || 0} positions · Market values and allocation`"
    class="my-4 min-w-0 sm:my-5"
  >
    <!-- Header Actions (Search Input) -->
    <template #header-actions>
      <div class="relative w-full min-w-0 shrink-0 sm:w-72 sm:max-w-[45%]">
        <span
          class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-brand-muted"
        >
          <BaseIcon name="search" />
        </span>
        <BaseInput
          v-model="searchQuery"
          type="text"
          placeholder="Search positions..."
          aria-label="Search positions"
          class="portfolio-position-search-input w-full"
        />
      </div>
    </template>

    <!-- BaseTable Component -->
    <BaseTable class="portfolio-table-desktop portfolio-positions-table">
      <template #header>
        <th class="p-3">Asset name</th>
        <th class="p-3">Ticker</th>
        <th class="p-3" title="Quantity">Qty</th>
        <th class="p-3" title="Average purchase price" aria-label="Average purchase price">
          Avg. price
        </th>
        <th class="p-3" title="Current market value" aria-label="Current market value">
          Market value
        </th>
        <th class="p-3">Allocation</th>
        <th class="p-3" title="Risk rating">Risk</th>
        <th class="p-3 text-right">P/L</th>
        <th class="p-3 text-right">Actions</th>
      </template>

      <template #body>
        <tr
          v-for="(pos, index) in filteredPositions"
          :key="pos.id"
          class="dashboard-item-enter hover:bg-brand-surface-hover text-xs transition-colors group"
          :style="{ '--dashboard-item-index': Math.min(index, 8) }"
        >
          <!-- Asset Name -->
          <td class="p-3">
            <div class="flex min-w-0 items-center gap-2">
              <span
                class="flex size-6 shrink-0 items-center justify-center rounded border border-brand-border bg-brand-sidebar text-xs font-bold text-brand-accent"
              >
                {{ pos.ticker.charAt(0) }}
              </span>
              <span class="min-w-0">
                <strong class="block truncate text-white">{{ pos.ticker }}</strong>
                <small
                  class="block whitespace-normal break-words text-[10px] leading-snug text-brand-secondary"
                >
                  {{ pos.name }} · {{ pos.assetType === 'crypto' ? 'Crypto' : 'Stock' }}
                </small>
              </span>
            </div>
          </td>
          <!-- Ticker -->
          <td class="p-3 font-mono font-medium text-white">{{ pos.ticker }}</td>
          <!-- Quantity -->
          <td class="p-3 font-mono text-white">{{ pos.quantity }}</td>
          <!-- Avg Purchase Price -->
          <td class="p-3 font-mono text-brand-secondary">{{ pos.avgPurchasePrice }}</td>
          <!-- Current Market Value -->
          <td class="p-3 font-mono font-semibold text-white">
            {{ pos.currentMarketValue }}
          </td>
          <!-- Allocation Progress Bar -->
          <td class="p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="min-w-[3.5rem] shrink-0 whitespace-nowrap font-mono text-[11px] text-white"
              >
                {{ formatPercentage(pos.allocationPercent) }}%
              </span>
              <div class="h-1.5 min-w-[3rem] flex-1 overflow-hidden rounded-full bg-brand-border">
                <div
                  class="h-full bg-brand-accent rounded-full"
                  :style="{ width: `${Math.min(pos.allocationPercent, 100)}%` }"
                ></div>
              </div>
            </div>
          </td>
          <!-- Risk Rating Badge -->
          <td class="p-3">
            <span
              :class="[
                'px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider',
                getRiskBadgeClass(pos.riskRating),
              ]"
            >
              {{ pos.riskRating }}
            </span>
          </td>
          <!-- P/L -->
          <td
            class="p-3 text-right font-mono font-semibold"
            :class="pos.isPositive ? 'text-market-success' : 'text-market-danger'"
            :title="pos.profitLoss"
          >
            {{ formatCompactProfitLoss(pos.profitLoss) }}
          </td>
          <td class="p-3 text-right whitespace-nowrap">
            <div class="inline-flex gap-2">
              <button
                type="button"
                class="inline-flex min-h-8 items-center justify-center rounded-md border border-brand-border bg-brand-surface-raised px-2.5 text-[11px] font-medium text-brand-accent transition-colors hover:border-brand-accent hover:bg-brand-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-50"
                :aria-label="`Edit ${pos.name}`"
                :disabled="isSaving"
                @click="$emit('edit', pos)"
              >
                Edit
              </button>
              <button
                type="button"
                class="inline-flex min-h-8 items-center justify-center rounded-md border border-market-danger/30 bg-market-danger/10 px-2.5 text-[11px] font-medium text-market-danger transition-colors hover:border-market-danger hover:bg-market-danger/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-market-danger disabled:cursor-not-allowed disabled:opacity-50"
                :aria-label="`Delete ${pos.name}`"
                :disabled="isSaving"
                @click="$emit('delete', pos)"
              >
                Delete
              </button>
            </div>
          </td>
        </tr>
        <tr v-if="filteredPositions.length === 0">
          <td colspan="9" class="py-8 text-center text-brand-secondary text-xs">
            {{
              portfolio.positions.length
                ? 'No matching positions found.'
                : 'No positions yet. Add your first position below.'
            }}
          </td>
        </tr>
      </template>
    </BaseTable>

    <div class="portfolio-position-cards space-y-3">
      <article
        v-for="(pos, index) in filteredPositions"
        :key="pos.id"
        class="dashboard-item-enter min-w-0 rounded-lg border border-brand-border bg-brand-surface p-3 sm:p-4"
        :style="{ '--dashboard-item-index': Math.min(index, 8) }"
      >
        <div class="flex min-w-0 items-start justify-between gap-3">
          <div class="flex min-w-0 items-center gap-2">
            <span
              class="flex size-8 shrink-0 items-center justify-center rounded border border-brand-border bg-brand-sidebar text-xs font-bold text-brand-accent"
            >
              {{ pos.ticker.charAt(0) }}
            </span>
            <div class="min-w-0">
              <h3 class="break-words text-sm font-semibold text-white">{{ pos.name }}</h3>
              <p class="truncate text-xs text-brand-secondary">
                {{ pos.ticker }} · {{ pos.assetType === 'crypto' ? 'Crypto' : 'Stock' }}
              </p>
            </div>
          </div>
          <span
            :class="[
              'shrink-0 rounded px-2 py-1 text-[9px] font-semibold uppercase tracking-wide',
              getRiskBadgeClass(pos.riskRating),
            ]"
          >
            {{ pos.riskRating }}
          </span>
        </div>

        <dl class="mt-3 grid min-w-0 grid-cols-2 gap-x-3 gap-y-3 min-[480px]:gap-x-5">
          <div class="min-w-0">
            <dt class="text-[9px] font-semibold uppercase tracking-wide text-brand-muted-2">
              Quantity
            </dt>
            <dd class="mt-0.5 truncate font-mono text-xs text-brand-primary">{{ pos.quantity }}</dd>
          </div>
          <div class="min-w-0">
            <dt class="text-[9px] font-semibold uppercase tracking-wide text-brand-muted-2">
              Avg. purchase price
            </dt>
            <dd class="mt-0.5 truncate font-mono text-xs text-brand-secondary">
              {{ pos.avgPurchasePrice }}
            </dd>
          </div>
          <div class="min-w-0">
            <dt class="text-[9px] font-semibold uppercase tracking-wide text-brand-muted-2">
              Market value
            </dt>
            <dd class="mt-0.5 truncate font-mono text-xs font-semibold text-brand-primary">
              {{ pos.currentMarketValue }}
            </dd>
          </div>
          <div class="min-w-0">
            <dt class="text-[9px] font-semibold uppercase tracking-wide text-brand-muted-2">
              Allocation
            </dt>
            <dd class="mt-1 flex min-w-0 flex-wrap items-center gap-2">
              <span
                class="min-w-[3.5rem] shrink-0 whitespace-nowrap font-mono text-[11px] text-brand-primary"
              >
                {{ formatPercentage(pos.allocationPercent) }}%
              </span>
              <span class="h-1.5 min-w-[3rem] flex-1 overflow-hidden rounded-full bg-brand-border">
                <span
                  class="block h-full rounded-full bg-brand-accent"
                  :style="{ width: `${Math.min(pos.allocationPercent, 100)}%` }"
                ></span>
              </span>
            </dd>
          </div>
          <div class="col-span-2 min-w-0">
            <dt class="text-[9px] font-semibold uppercase tracking-wide text-brand-muted-2">
              Profit / loss
            </dt>
            <dd
              class="mt-0.5 truncate font-mono text-xs font-semibold"
              :class="pos.isPositive ? 'text-market-success' : 'text-market-danger'"
            >
              {{ pos.profitLoss }}
            </dd>
          </div>
        </dl>

        <div class="mt-3 flex gap-2 border-t border-brand-border pt-3">
          <button
            type="button"
            class="inline-flex min-h-9 flex-1 items-center justify-center rounded-md border border-brand-border bg-brand-surface-raised px-3 text-xs font-medium text-brand-accent transition-colors hover:border-brand-accent hover:bg-brand-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-50"
            :aria-label="`Edit ${pos.name}`"
            :disabled="isSaving"
            @click="$emit('edit', pos)"
          >
            Edit
          </button>
          <button
            type="button"
            class="inline-flex min-h-9 flex-1 items-center justify-center rounded-md border border-market-danger/30 bg-market-danger/10 px-3 text-xs font-medium text-market-danger transition-colors hover:border-market-danger hover:bg-market-danger/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-market-danger disabled:cursor-not-allowed disabled:opacity-50"
            :aria-label="`Delete ${pos.name}`"
            :disabled="isSaving"
            @click="$emit('delete', pos)"
          >
            Delete
          </button>
        </div>
      </article>
      <p
        v-if="filteredPositions.length === 0"
        class="rounded-lg border border-brand-border bg-brand-surface px-3 py-6 text-center text-xs text-brand-secondary"
      >
        {{
          portfolio.positions.length
            ? 'No matching positions found.'
            : 'No positions yet. Add your first position below.'
        }}
      </p>
    </div>

    <!-- Table Footer Summary -->
    <div
      class="mt-4 pt-4 border-t border-brand-border flex flex-col sm:flex-row items-center justify-between text-xs text-brand-secondary gap-2"
    >
      <div>
        Portfolio cost basis:
        <span class="font-mono font-semibold text-white">{{ portfolio.costBasis }}</span>
      </div>
      <div>
        Unrealized profit:
        <span
          class="font-mono font-semibold"
          :class="
            portfolio.unrealizedProfit.startsWith('+')
              ? 'text-market-success'
              : 'text-market-danger'
          "
          >{{ portfolio.unrealizedProfit }}</span
        >
      </div>
    </div>
  </BaseCard>
</template>

<style src="./PortfolioPositionsTable.css"></style>
