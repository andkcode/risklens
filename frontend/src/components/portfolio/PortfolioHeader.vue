<script setup lang="ts">
import { toRef } from 'vue';
import { usePortfolioHeader } from '../../composables/portfolio/usePortfolioHeader';
import type { PortfolioDetailData } from '../../types/portfolios';
import BaseButton from '../BaseButton.vue';
import BaseIcon from '../icons/PortfolioIcons.vue';

const props = defineProps<{
  portfolio: PortfolioDetailData;
  isExporting: boolean;
}>();

const { portfolioName } = usePortfolioHeader(toRef(props, 'portfolio'));

defineEmits<{
  (e: 'export'): void;
  (e: 'run-analysis'): void;
}>();
</script>

<template>
  <div
    class="portfolio-details-header flex min-w-0 flex-col gap-3 border-b border-brand-border pb-4 sm:gap-4 sm:pb-5"
  >
    <div class="min-w-0">
      <div
        class="portfolio-header-breadcrumb text-[11px] font-semibold text-brand-accent tracking-[0.08em] uppercase mb-1"
      >
        Portfolios / {{ portfolio.code || 'PORTFOLIO' }}
      </div>
      <h1
        class="portfolio-header-title break-words text-xl font-bold text-white tracking-tight sm:text-2xl"
      >
        {{ portfolioName }}
      </h1>
      <p class="portfolio-header-description mt-1 break-words text-xs text-brand-secondary">
        {{ portfolio.description }}
      </p>
    </div>
    <div class="portfolio-header-actions grid w-full grid-cols-2 gap-2 sm:gap-3">
      <BaseButton
        variant="secondary"
        :loading="isExporting"
        :disabled="portfolio.positions.length === 0"
        class="portfolio-header-action w-full justify-center gap-2"
        @click="$emit('export')"
      >
        <BaseIcon name="export" />
        Export
      </BaseButton>
      <BaseButton
        variant="primary"
        class="portfolio-header-action w-full justify-center gap-2"
        @click="$emit('run-analysis')"
      >
        <BaseIcon name="analysis" />
        Run analysis
      </BaseButton>
    </div>
  </div>
</template>
