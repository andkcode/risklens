<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { usePortfolioDetails } from '../composables/portfolio/usePortfolioDetails';
import PortfolioHeader from '../components/portfolio/PortfolioHeader.vue';
import PortfolioMetrics from '../components/portfolio/PortfolioMetrics.vue';
import PortfolioPositionsTable from '../components/portfolio/PortfolioPositionsTable.vue';
import PortfolioAddForms from '../components/portfolio/PortfolioAddForms.vue';
import PortfolioCharts from '../components/portfolio/PortfolioCharts.vue';
import PositionDeleteDialog from '../components/portfolio/PositionDeleteDialog.vue';
import type { PortfolioPosition } from '../types/portfolios';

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

const addFormsSection = ref<HTMLElement | null>(null);
const positionToDelete = ref<PortfolioPosition | null>(null);

async function editPosition(position: NonNullable<typeof portfolio.value>['positions'][number]) {
  handleEditPosition(position);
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
    class="portfolio-details-screen mx-auto h-full min-h-0 w-full max-w-[1600px] overflow-x-hidden overflow-y-auto px-3 pb-4 pt-4 text-brand-primary sm:px-4 sm:pb-6 sm:pt-5 lg:px-5 xl:px-6"
  >
    <!-- Loading State -->
    <div
      v-if="isLoading"
      class="flex min-h-[calc(100dvh-5rem)] items-start justify-center pt-6"
      role="status"
      aria-label="Loading portfolio"
    >
      <div
        class="size-8 rounded-full border-2 border-brand-accent border-t-transparent animate-spin"
      ></div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="errorMessage"
      class="rounded-lg border border-market-danger/20 bg-market-danger/10 p-3 text-xs text-market-danger sm:p-4"
      role="alert"
    >
      {{ errorMessage }}
    </div>

    <!-- Content Components -->
    <template v-else-if="portfolio">
      <div
        v-if="actionError"
        class="rounded-lg border border-market-danger/20 bg-market-danger/10 p-3 text-xs text-market-danger"
        role="alert"
      >
        {{ actionError }}
      </div>
      <PortfolioHeader
        :portfolio="portfolio"
        :is-exporting="isExporting"
        class="dashboard-content-enter"
        style="--dashboard-enter-delay: 0ms"
        @export="handleExport"
        @run-analysis="handleRunAnalysis"
      />
      <PortfolioMetrics :portfolio="portfolio" />
      <PortfolioCharts
        :positions="portfolio.positions"
        class="dashboard-content-enter"
        style="--dashboard-enter-delay: 520ms"
      />
      <PortfolioPositionsTable
        :portfolio="portfolio"
        :is-saving="isSavingPosition"
        class="dashboard-content-enter"
        style="--dashboard-enter-delay: 720ms"
        @edit="editPosition"
        @delete="positionToDelete = $event"
      />
      <div ref="addFormsSection" class="min-w-0 scroll-mt-6">
        <PortfolioAddForms
          :stock-form="stockForm"
          :crypto-form="cryptoForm"
          :editing-asset-type="editingAssetType"
          :is-saving="isSavingPosition"
          class="dashboard-content-enter"
          style="--dashboard-enter-delay: 720ms"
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

<style src="./PortfolioDetailsView.css"></style>
