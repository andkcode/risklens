<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { usePortfolioDetails } from '../composables/portfolio/usePortfolioDetails';
import PortfolioHeader from '../components/portfolio/details/PortfolioHeader.vue';
import PortfolioMetrics from '../components/portfolio/details/PortfolioMetrics.vue';
import PortfolioPositionsTable from '../components/portfolio/details/PortfolioPositionsTable.vue';
import PortfolioAddForms from '../components/portfolio/details/PortfolioAddForms.vue';
import PortfolioCharts from '../components/portfolio/details/PortfolioCharts.vue';
import PositionDeleteDialog from '../components/portfolio/details/PositionDeleteDialog.vue';
import ErrorState from '../components/feedback/ErrorState.vue';
import SkeletonBlock from '../components/feedback/SkeletonBlock.vue';
import type { PortfolioPosition } from '../types/portfolios';

const {
  portfolio,
  isLoading,
  errorMessage,
  actionError,
  isSavingPosition,
  isExporting,
  exportingFormat,
  editingPositionId,
  stockForm,
  cryptoForm,
  reloadPortfolio,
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

const addFormsSection = ref<HTMLElement | null>(null);
const positionToDelete = ref<PortfolioPosition | null>(null);

async function editPosition(position: PortfolioPosition) {
  handleEditPosition(position);
  // Below lg the form opens as a sheet by itself; scrolling is only for the inline section
  if (window.matchMedia('(width < 64rem)').matches) return;
  await nextTick();
  addFormsSection.value?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });
}

async function confirmDeletePosition() {
  if (!positionToDelete.value) return;
  const deleted = await handleDeletePosition(positionToDelete.value);
  if (deleted) positionToDelete.value = null;
}
</script>

<template>
  <div
    class="mx-auto flex w-full min-w-0 max-w-[1680px] flex-col gap-4 p-4 max-lg:pb-24 md:gap-6 md:p-5 xl:p-6"
  >
    <!-- Loading State -->
    <div v-if="isLoading" class="flex flex-col gap-4 md:gap-6" role="status" aria-live="polite">
      <span class="sr-only">Loading portfolio…</span>
      <SkeletonBlock height="3.5rem" width="60%" />
      <div class="grid grid-cols-2 gap-4 md:gap-6 xl:grid-cols-4">
        <SkeletonBlock v-for="card in 4" :key="card" height="7.5rem" rounded="rounded-xl" />
      </div>
      <div class="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-2">
        <SkeletonBlock v-for="card in 2" :key="card" height="18rem" rounded="rounded-xl" />
      </div>
    </div>

    <!-- Error State -->
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="reloadPortfolio" />

    <!-- Content -->
    <template v-else-if="portfolio">
      <ErrorState v-if="actionError" :message="actionError" :retryable="false" />

      <!-- Below lg the positions come right after the KPIs and the charts follow (order-1/2). -->
      <!-- One entrance per top-level section, staggered by 60ms (max 180ms) -->
      <PortfolioHeader
        :portfolio="portfolio"
        :is-exporting="isExporting"
        :exporting-format="exportingFormat"
        class="ui-enter"
        style="--enter-delay: 0ms"
        @export="handleExport"
        @run-analysis="handleRunAnalysis"
      />
      <PortfolioMetrics :portfolio="portfolio" class="ui-enter" style="--enter-delay: 60ms" />
      <PortfolioCharts
        :positions="portfolio.positions"
        class="ui-enter max-lg:order-1"
        style="--enter-delay: 120ms"
      />
      <PortfolioPositionsTable
        :portfolio="portfolio"
        :is-saving="isSavingPosition"
        class="ui-enter"
        style="--enter-delay: 180ms"
        @edit="editPosition"
        @delete="positionToDelete = $event"
      />
      <div ref="addFormsSection" class="min-w-0 scroll-mt-4 max-lg:order-2">
        <PortfolioAddForms
          :stock-form="stockForm"
          :crypto-form="cryptoForm"
          :editing-asset-type="editingAssetType"
          :is-saving="isSavingPosition"
          @add-stock="handleAddStock"
          @add-crypto="handleAddCrypto"
          @cancel-edit="cancelEditPosition"
        />
      </div>
      <PositionDeleteDialog
        :position="positionToDelete"
        :is-submitting="isSavingPosition"
        :error="actionError"
        @close="positionToDelete = null"
        @confirm="confirmDeletePosition"
      />
    </template>
  </div>
</template>
