<script setup lang="ts">
import { computed } from 'vue';
import { usePortfolioDetails } from '../composables/portfolio/usePortfolioDetails';
import PortfolioHeader from '../components/portfolio/PortfolioHeader.vue';
import PortfolioMetrics from '../components/portfolio/PortfolioMetrics.vue';
import PortfolioPositionsTable from '../components/portfolio/PortfolioPositionsTable.vue';
import PortfolioAddForms from '../components/portfolio/PortfolioAddForms.vue';
import PortfolioCharts from '../components/portfolio/PortfolioCharts.vue';

const {
  portfolio,
  isLoading,
  errorMessage,
  actionError,
  isSavingPosition,
  isExporting,
  editingPositionId,
  stockForm,
  cryptoForm,
  handleAddStock,
  handleAddCrypto,
  handleEditPosition,
  cancelEditPosition,
  handleDeletePosition,
  handleExport,
  handleRunAnalysis,
} = usePortfolioDetails();

const editingAssetType = computed(() => {
  if (!editingPositionId.value || !portfolio.value) return null;
  const position = portfolio.value.positions.find((item) => item.id === editingPositionId.value);
  return position?.assetType ?? 'stock';
});
</script>

<template>
  <div class="h-full overflow-y-auto p-6 space-y-6">
    <!-- Loading State -->
    <div v-if="isLoading" class="flex justify-center py-20">
      <div
        class="size-8 rounded-full border-2 border-brand-accent border-t-transparent animate-spin"
      ></div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="errorMessage"
      class="rounded-lg border border-rose-500/20 bg-rose-500/10 p-4 text-xs text-rose-400"
      role="alert"
    >
      {{ errorMessage }}
    </div>

    <!-- Content Components -->
    <template v-else-if="portfolio">
      <div
        v-if="actionError"
        class="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400"
        role="alert"
      >
        {{ actionError }}
      </div>
      <PortfolioHeader
        :portfolio="portfolio"
        :is-exporting="isExporting"
        @export="handleExport"
        @run-analysis="handleRunAnalysis"
      />
      <PortfolioMetrics :portfolio="portfolio" />
      <PortfolioCharts :positions="portfolio.positions" />
      <PortfolioPositionsTable
        :portfolio="portfolio"
        :is-saving="isSavingPosition"
        @edit="handleEditPosition"
        @delete="handleDeletePosition"
      />
      <PortfolioAddForms
        :stock-form="stockForm"
        :crypto-form="cryptoForm"
        :editing-asset-type="editingAssetType"
        :is-saving="isSavingPosition"
        @add-stock="handleAddStock"
        @add-crypto="handleAddCrypto"
        @cancel-edit="cancelEditPosition"
      />
    </template>
  </div>
</template>
