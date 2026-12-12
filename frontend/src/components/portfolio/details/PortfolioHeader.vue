<script setup lang="ts">
import { computed, toRef } from 'vue';
import { usePortfolioHeader } from '../../../composables/portfolio/usePortfolioHeader';
import type { PortfolioDetailData } from '../../../types/portfolios';
import BaseButton from '../../base/BaseButton.vue';
import PageHeader from '../../layout/PageHeader.vue';
import BaseIcon from '../../icons/PortfolioIcons.vue';
import { usePortfolioSidebar } from '../../../composables/portfolio/usePortfolioSidebar';
import PortfolioListToggle from '../list/PortfolioListToggle.vue';
import ExportMenu, { type ExportMenuItem } from '../../ui/ExportMenu.vue';
import type { ReportFormat } from '../../../reports/types';

const props = defineProps<{
  portfolio: PortfolioDetailData;
  isExporting: boolean;
  exportingFormat?: ReportFormat | null;
}>();

const exportItems: ExportMenuItem[] = [
  { key: 'pdf', label: 'Export PDF', description: 'Formatted report · .pdf' },
  { key: 'csv', label: 'Export CSV', description: 'Summary and positions · .csv' },
];

const { isOpen: isListOpen } = usePortfolioSidebar();
const { portfolioName } = usePortfolioHeader(toRef(props, 'portfolio'));

const description = computed(() =>
  [
    props.portfolio.description,
    props.portfolio.baseCurrency ? `Base currency ${props.portfolio.baseCurrency}` : '',
  ]
    .filter(Boolean)
    .join(' · '),
);

defineEmits<{
  (e: 'export', format: ReportFormat): void;
  (e: 'run-analysis'): void;
}>();
</script>

<template>
  <!-- Container query: actions show their label from @md of this header, not from the viewport -->
  <div class="@container flex min-w-0 flex-col gap-4 border-b border-brand-border pb-4 md:pb-5">
    <!-- One toolbar row: list controls on the left, actions on the right -->
    <div
      class="min-h-10 min-w-0 items-center gap-2"
      :class="isListOpen ? 'flex md:hidden' : 'flex'"
    >
      <PortfolioListToggle show-back />
    </div>

    <PageHeader
      :overline="`Portfolios / ${portfolio.code || 'Portfolio'}`"
      :title="portfolioName"
      :description="description"
      :divider="false"
    >
      <template #actions>
        <ExportMenu
          :items="exportItems"
          :loading="isExporting"
          :loading-label="`Preparing ${exportingFormat?.toUpperCase() ?? 'file'}…`"
          :disabled="portfolio.positions.length === 0"
          :title="portfolio.positions.length === 0 ? 'Add a position to export' : undefined"
          @select="(format) => $emit('export', format as ReportFormat)"
        />
        <BaseButton variant="primary" @click="$emit('run-analysis')">
          <BaseIcon name="analysis" />
          <span>Run analysis</span>
        </BaseButton>
      </template>
    </PageHeader>
  </div>
</template>
