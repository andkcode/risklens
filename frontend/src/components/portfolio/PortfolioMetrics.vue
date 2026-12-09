<script setup lang="ts">
import type { PortfolioDetailData } from '../../types/portfolios';
import BaseCard from '../BaseCard.vue';
import { getRiskBadgeClass, isPositiveChange } from '../../utils/riskStyle';

defineProps<{
  portfolio: PortfolioDetailData;
}>();
</script>

<template>
  <div class="portfolio-metrics-grid my-4 grid min-w-0 grid-cols-2 gap-2 sm:my-5 sm:gap-4">
    <!-- Total Value Card -->
    <BaseCard
      variant="standard"
      class="portfolio-metric-card metric-card min-w-0"
      style="--metric-index: 0"
    >
      <div class="portfolio-metric-content">
        <div
          class="portfolio-metric-label text-[10px] text-brand-secondary font-semibold uppercase tracking-wider"
        >
          Total value
        </div>
        <div
          class="portfolio-metric-value break-words text-xl font-bold text-white font-mono tracking-tight sm:text-2xl"
        >
          {{ portfolio.totalValue }}
        </div>
        <div
          class="portfolio-metric-footer text-[11px] font-semibold flex items-center gap-1"
          :class="
            isPositiveChange(portfolio.valueChangeToday)
              ? 'text-market-success'
              : 'text-market-danger'
          "
        >
          <span>{{ isPositiveChange(portfolio.valueChangeToday) ? '↗' : '↘' }}</span>
          {{ portfolio.valueChangeToday }}
        </div>
      </div>
    </BaseCard>

    <!-- Performance YTD Card -->
    <BaseCard
      variant="standard"
      class="portfolio-metric-card metric-card min-w-0"
      style="--metric-index: 1"
    >
      <div class="portfolio-metric-content">
        <div
          class="portfolio-metric-label text-[10px] text-brand-secondary font-semibold uppercase tracking-wider"
        >
          Performance YTD
        </div>
        <div
          class="portfolio-metric-value break-words text-xl font-bold font-mono tracking-tight sm:text-2xl"
          :class="
            isPositiveChange(portfolio.performanceYtd)
              ? 'text-market-success'
              : 'text-market-danger'
          "
        >
          {{ portfolio.performanceYtd }}
        </div>
        <div class="portfolio-metric-footer text-[11px] text-brand-secondary font-medium">
          {{ portfolio.performanceComparison }}
        </div>
      </div>
    </BaseCard>

    <!-- Risk Score Card -->
    <BaseCard
      variant="standard"
      class="portfolio-metric-card metric-card min-w-0"
      style="--metric-index: 2"
    >
      <div class="portfolio-metric-content">
        <div
          class="portfolio-metric-label text-[10px] text-brand-secondary font-semibold uppercase tracking-wider"
        >
          Risk score
        </div>
        <div
          class="portfolio-metric-value flex min-w-0 flex-wrap items-baseline justify-center gap-1 sm:gap-2"
        >
          <span
            class="portfolio-metric-value-number break-words text-xl font-bold text-white font-mono tracking-tight sm:text-2xl"
          >
            {{ portfolio.riskScore }}
          </span>
          <span class="text-xs text-brand-secondary">/100</span>
          <span
            :class="[
              'portfolio-metric-risk-badge rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider sm:px-2 sm:text-[10px]',
              getRiskBadgeClass(portfolio.riskLevel),
            ]"
          >
            {{ portfolio.riskLevel }}
          </span>
        </div>
        <div class="portfolio-metric-footer text-[11px] text-brand-secondary font-medium">
          Comprehensive risk rating
        </div>
      </div>
    </BaseCard>

    <!-- Last Analyzed Card -->
    <BaseCard
      variant="standard"
      class="portfolio-metric-card metric-card min-w-0"
      style="--metric-index: 3"
    >
      <div class="portfolio-metric-content">
        <div
          class="portfolio-metric-label text-[10px] text-brand-secondary font-semibold uppercase tracking-wider"
        >
          Last analyzed
        </div>
        <div
          class="portfolio-metric-value break-words text-xl font-bold text-white tracking-tight sm:text-2xl"
        >
          {{ portfolio.lastAnalyzed }}
        </div>
        <div class="portfolio-metric-footer" aria-hidden="true"></div>
      </div>
    </BaseCard>
  </div>
</template>
