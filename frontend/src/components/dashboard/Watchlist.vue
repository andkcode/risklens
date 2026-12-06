<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import type { WatchlistAsset } from '../../types/dashboard';
import { getRiskBadgeClass, getTrendColorClass } from '../../utils/riskStyle';
import BaseCard from '../BaseCard.vue';
import BaseButton from '../BaseButton.vue';

defineProps<{
  stocks: WatchlistAsset[];
  crypto: WatchlistAsset[];
}>();
</script>

<template>
  <BaseCard
    variant="standard"
    title="Asset risk watchlist"
    subtitle="Highest-risk positions · Real-time"
    class="watchlist-card xl:col-span-6 flex flex-col"
  >
    <template #header-actions>
      <BaseButton variant="ghost" size="sm" class="min-h-11 px-2 text-[10px] text-brand-accent">
        View scanner →
      </BaseButton>
    </template>

    <!-- Mobile cards -->
    <div class="watchlist-mobile-view flex flex-col space-y-3 xl:hidden min-[768px]:max-[1024px]:hidden">
      <div>
        <div class="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-brand-secondary">
          <span>Stocks</span>
          <span class="shrink-0 whitespace-nowrap">{{ stocks.length }} monitored</span>
        </div>
        <div v-if="stocks.length" class="space-y-2">
          <article
            v-for="stock in stocks"
            :key="`mobile-stock-${stock.id}`"
            class="rounded-lg border border-brand-border bg-brand-sidebar p-3"
          >
            <div class="flex min-w-0 items-center justify-between gap-3">
              <div class="flex min-w-0 items-center gap-2">
                <span
                  class="grid size-8 shrink-0 place-items-center rounded-lg border border-brand-border bg-brand-surface-raised text-xs font-bold text-market-success"
                >
                  {{ stock.name[0] }}
                </span>
                <span class="min-w-0 truncate text-sm font-semibold text-brand-primary">
                  {{ stock.name }}
                </span>
              </div>
              <span
                class="shrink-0 rounded px-2 py-1 text-xs font-semibold"
                :class="getRiskBadgeClass(stock.riskLevel)"
              >
                {{ stock.riskScore }}
              </span>
            </div>
            <dl class="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-xs">
              <div class="min-w-0">
                <dt class="text-brand-muted-2">Price</dt>
                <dd class="mt-1 whitespace-nowrap font-medium text-brand-secondary">{{ stock.price }}</dd>
              </div>
              <div class="min-w-0 text-right">
                <dt class="text-brand-muted-2">24h</dt>
                <dd
                  class="mt-1 font-medium"
                  :class="getTrendColorClass(stock.change24h)"
                >
                  {{ stock.change24h }}
                </dd>
              </div>
            </dl>
          </article>
        </div>
        <p v-else class="py-4 text-center text-xs text-brand-secondary">No stocks to display.</p>
      </div>

      <div>
        <div class="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-brand-secondary">
          <span>Crypto assets</span>
          <span class="shrink-0 whitespace-nowrap">{{ crypto.length }} monitored</span>
        </div>
        <div v-if="crypto.length" class="space-y-2">
          <article
            v-for="cryptoItem in crypto"
            :key="`mobile-crypto-${cryptoItem.id}`"
            class="rounded-lg border border-brand-border bg-brand-sidebar p-3"
          >
            <div class="flex min-w-0 items-center justify-between gap-3">
              <div class="flex min-w-0 items-center gap-2">
                <span
                  class="grid size-8 shrink-0 place-items-center rounded-lg border border-brand-border bg-brand-surface-raised text-xs font-bold text-market-warning"
                >
                  {{ cryptoItem.name[0] }}
                </span>
                <span class="min-w-0 truncate text-sm font-semibold text-brand-primary">
                  {{ cryptoItem.name }}
                </span>
              </div>
              <span
                class="shrink-0 rounded px-2 py-1 text-xs font-semibold"
                :class="getRiskBadgeClass(cryptoItem.riskLevel)"
              >
                {{ cryptoItem.riskScore }}
              </span>
            </div>
            <dl class="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-xs">
              <div class="min-w-0">
                <dt class="text-brand-muted-2">Price</dt>
                <dd class="mt-1 whitespace-nowrap font-medium text-brand-secondary">
                  {{ cryptoItem.price }}
                </dd>
              </div>
              <div class="min-w-0 text-right">
                <dt class="text-brand-muted-2">24h</dt>
                <dd
                  class="mt-1 font-medium"
                  :class="getTrendColorClass(cryptoItem.change24h)"
                >
                  {{ cryptoItem.change24h }}
                </dd>
              </div>
            </dl>
          </article>
        </div>
        <p v-else class="py-4 text-center text-xs text-brand-secondary">
          No crypto assets to display.
        </p>
      </div>
    </div>

    <!-- Desktop tables -->
    <div class="watchlist-table-view hidden flex-col space-y-3 xl:flex min-[768px]:max-[1024px]:flex">
      <!-- Stocks Table -->
      <div>
        <div class="text-[10px] font-semibold text-brand-secondary mb-2 flex justify-between">
          <span>Stocks</span>
          <span>{{ stocks.length }} monitored</span>
        </div>
        <div
          class="watchlist-table border border-brand-border rounded-lg overflow-x-auto overscroll-x-contain"
          role="region"
          aria-label="Stocks risk table"
          tabindex="0"
        >
          <table class="w-full text-left text-xs min-[768px]:max-[1024px]:table-fixed">
            <thead class="bg-brand-sidebar text-brand-muted-2 text-[8px] uppercase">
              <tr>
                <th class="py-2 px-2 min-[768px]:max-[1024px]:w-[40%]">Asset</th>
                <th class="py-2 px-2 min-[768px]:max-[1024px]:w-[24%]">Price</th>
                <th class="py-2 px-2 min-[768px]:max-[1024px]:w-[16%]">Risk</th>
                <th class="py-2 px-2 text-right min-[768px]:max-[1024px]:w-[20%]">24h</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-brand-border">
              <tr v-if="stocks.length === 0">
                <td colspan="4" class="py-4 text-center text-brand-secondary">
                  No stocks to display.
                </td>
              </tr>
              <tr
                v-for="(stock, index) in stocks"
                :key="stock.id"
                class="dashboard-item-enter hover:bg-brand-surface-hover"
                :style="{ '--dashboard-item-index': Math.min(index, 8) }"
              >
                <td class="py-2 px-2 font-semibold text-brand-primary whitespace-nowrap">
                  <span class="flex min-w-0 items-center gap-1.5">
                    <span
                      class="size-5 rounded bg-brand-surface-raised grid place-items-center text-[9px] text-market-success shrink-0"
                    >
                      {{ stock.name[0] }}
                    </span>
                    <span class="truncate">{{ stock.name }}</span>
                  </span>
                </td>
                <td class="py-2 px-2 text-brand-secondary whitespace-nowrap">{{ stock.price }}</td>
                <td class="py-2 px-2 whitespace-nowrap">
                  <!-- Dynamic risk badge styling based on riskLevel -->
                  <span
                    class="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                    :class="getRiskBadgeClass(stock.riskLevel)"
                  >
                    {{ stock.riskScore }}
                  </span>
                </td>
                <!-- Dynamic trend color for stocks change -->
                <td
                  class="py-2 px-2 text-right whitespace-nowrap"
                  :class="getTrendColorClass(stock.change24h)"
                >
                  {{ stock.change24h }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Crypto Table -->
      <div>
        <div class="text-[10px] font-semibold text-brand-secondary mb-2 flex justify-between">
          <span>Crypto assets</span>
          <span>{{ crypto.length }} monitored</span>
        </div>
        <div
          class="watchlist-table border border-brand-border rounded-lg overflow-x-auto overscroll-x-contain"
          role="region"
          aria-label="Crypto risk table"
          tabindex="0"
        >
          <table class="w-full text-left text-xs min-[768px]:max-[1024px]:table-fixed">
            <thead class="bg-brand-sidebar text-brand-muted-2 text-[8px] uppercase">
              <tr>
                <th class="py-2 px-2 min-[768px]:max-[1024px]:w-[40%]">Asset</th>
                <th class="py-2 px-2 min-[768px]:max-[1024px]:w-[24%]">Price</th>
                <th class="py-2 px-2 min-[768px]:max-[1024px]:w-[16%]">Risk</th>
                <th class="py-2 px-2 text-right min-[768px]:max-[1024px]:w-[20%]">24h</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-brand-border">
              <tr v-if="crypto.length === 0">
                <td colspan="4" class="py-4 text-center text-brand-secondary">
                  No crypto assets to display.
                </td>
              </tr>
              <tr
                v-for="(cryptoItem, index) in crypto"
                :key="cryptoItem.id"
                class="dashboard-item-enter hover:bg-brand-surface-hover"
                :style="{ '--dashboard-item-index': Math.min(stocks.length + index, 8) }"
              >
                <td class="py-2 px-2 font-semibold text-brand-primary whitespace-nowrap">
                  <span class="flex min-w-0 items-center gap-1.5">
                    <span
                      class="size-5 rounded bg-brand-surface-raised grid place-items-center text-[9px] text-market-warning shrink-0"
                    >
                      {{ cryptoItem.name[0] }}
                    </span>
                    <span class="truncate">{{ cryptoItem.name }}</span>
                  </span>
                </td>
                <td class="py-2 px-2 text-brand-secondary whitespace-nowrap">
                  {{ cryptoItem.price }}
                </td>
                <td class="py-2 px-2 whitespace-nowrap">
                  <!-- Dynamic risk badge styling based on riskLevel -->
                  <span
                    class="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                    :class="getRiskBadgeClass(cryptoItem.riskLevel)"
                  >
                    {{ cryptoItem.riskScore }}
                  </span>
                </td>
                <!-- Dynamic trend color for crypto change -->
                <td
                  class="py-2 px-2 text-right whitespace-nowrap"
                  :class="getTrendColorClass(cryptoItem.change24h)"
                >
                  {{ cryptoItem.change24h }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </BaseCard>
</template>

<style src="./Watchlist.css"></style>
