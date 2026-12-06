<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import BaseCard from '../BaseCard.vue';
import { getRiskBadgeClass } from '../../utils/riskStyle';

interface RiskTimelineItem {
  id: string;
  name: string;
  category: string;
  ticker: string;
  badgeLetter: string;
  liquidityScore: number;
  volatility: string;
  scheduleLabel: string;
  scheduleProgressPercent: number;
  riskLevel: string;
}

defineProps<{
  items: RiskTimelineItem[];
}>();
</script>

<template>
  <BaseCard variant="standard" class="risk-schedule-card">
    <div
      class="risk-module-item-enter schedule-toolbar table-toolbar flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4"
      style="--risk-item-delay: 0ms"
    >
      <div>
        <span class="text-sm font-bold text-white tracking-tight">
          Asset Risk Schedule &amp; Volatility Timeline
        </span>
        <p class="text-[11px] text-brand-secondary mt-0.5">
          Forward-looking liquidity, volatility, and lockup risk by position
        </p>
      </div>
      <span class="text-xs text-brand-secondary">Volatility period: 3M</span>
    </div>

    <div class="schedule-mobile-list hidden space-y-3">
      <article
        v-for="asset in items"
        :key="`mobile-${asset.id || asset.ticker}`"
        class="schedule-mobile-item rounded-lg border border-brand-border bg-brand-sidebar p-3"
      >
        <div class="flex min-w-0 items-start justify-between gap-2">
          <div class="flex min-w-0 items-center gap-2">
            <span
              class="grid size-8 shrink-0 place-items-center rounded border border-brand-border bg-brand-surface text-xs font-bold text-brand-accent"
            >
              {{ asset.badgeLetter || asset.ticker[0] }}
            </span>
            <div class="min-w-0">
              <strong class="block break-words text-xs text-white">{{ asset.ticker }}</strong>
              <span class="block break-words text-[10px] leading-snug text-brand-secondary">
                {{ asset.name }} · {{ asset.category }}
              </span>
            </div>
          </div>
          <span
            class="shrink-0 rounded px-2 py-1 text-[10px] font-semibold uppercase"
            :class="getRiskBadgeClass(asset.riskLevel)"
          >
            {{ asset.riskLevel }}
          </span>
        </div>

        <dl class="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-brand-border pt-3">
          <div>
            <dt class="text-[9px] uppercase tracking-wide text-brand-secondary">Liquidity</dt>
            <dd class="mt-0.5 font-mono text-xs font-semibold text-white">
              {{ asset.liquidityScore }}/100
            </dd>
          </div>
          <div class="min-w-0">
            <dt class="text-[9px] uppercase tracking-wide text-brand-secondary">Volatility · 3M</dt>
            <dd class="mt-0.5 break-words font-mono text-xs text-white">{{ asset.volatility }}</dd>
          </div>
          <div class="col-span-2 min-w-0">
            <dt class="text-[9px] uppercase tracking-wide text-brand-secondary">
              Expiry / lockup schedule
            </dt>
            <dd class="mt-0.5 break-words text-xs leading-snug text-white">
              {{ asset.scheduleLabel }}
            </dd>
          </div>
        </dl>
      </article>
    </div>

    <div class="schedule-table border border-brand-border rounded-lg overflow-x-auto">
      <div class="min-w-[700px]">
        <!-- Table header with a responsive grid -->
        <div
          class="risk-module-item-enter schedule-row schedule-head grid grid-cols-12 p-3 bg-brand-sidebar text-[10px] text-brand-secondary uppercase tracking-wider font-semibold gap-2"
          style="--risk-item-delay: 80ms"
        >
          <span class="col-span-3">Asset name</span>
          <span class="col-span-2">Liquidity</span>
          <span class="col-span-2">Volatility</span>
          <span class="col-span-3">Expiry / lockup schedule</span>
          <span class="col-span-2 text-right">Risk level</span>
        </div>

        <!-- Table rows -->
        <div
          v-for="(asset, index) in items"
          :key="asset.id || asset.ticker"
          class="risk-module-item-enter schedule-row grid grid-cols-12 p-3 items-center border-t border-brand-border hover:bg-brand-surface-hover text-xs transition-colors gap-2"
          :style="{ '--risk-item-delay': `${140 + Math.min(index, 6) * 55}ms` }"
        >
          <!-- Asset name and ticker -->
          <span class="col-span-3 flex items-center gap-2 min-w-0">
            <span
              class="size-6 shrink-0 rounded bg-brand-sidebar border border-brand-border flex items-center justify-center font-bold text-xs text-brand-accent"
            >
              {{ asset.badgeLetter || asset.ticker[0] }}
            </span>
            <span class="min-w-0 truncate">
              <strong class="text-white block truncate">{{ asset.ticker }}</strong>
              <small class="block text-[10px] text-brand-secondary truncate">
                {{ asset.name }} · {{ asset.category }}
              </small>
            </span>
          </span>

          <!-- Liquidity -->
          <span class="col-span-2 font-mono font-semibold text-white flex items-center gap-1.5">
            {{ asset.liquidityScore }}/100
          </span>

          <!-- Volatility -->
          <span class="col-span-2 font-mono text-brand-secondary truncate">
            {{ asset.volatility }} · 3M
          </span>

          <!-- Expiry and lockup schedule -->
          <span class="col-span-3 text-brand-secondary text-[11px] truncate">
            {{ asset.scheduleLabel }}
          </span>

          <!-- Risk level -->
          <span class="col-span-2 flex justify-end">
            <span
              class="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider inline-block text-center"
              :class="getRiskBadgeClass(asset.riskLevel)"
            >
              {{ asset.riskLevel }}
            </span>
          </span>
        </div>
      </div>
    </div>
  </BaseCard>
</template>
