<script setup lang="ts">
import { usePortfolios } from '../composables/portfolio/usePortfolios';
import PortfoliosSidebar from '../components/portfolioList/PortfoliosSidebar.vue';
import PortfoliosAddModal from '../components/portfolioList/PortfoliosAddModal.vue';
import PortfoliosDeleteDialog from '../components/portfolioList/PortfoliosDeleteDialog.vue';

const {
  portfolios,
  activeCount,
  combinedValue,
  combinedChange,
  error,
  isLoadingList,
  isMutating,
  selectedId,
  currentPage,
  totalPages,
  isCreateModalOpen,
  portfolioToDelete,
  handleSelect,
  handleCreate,
  closeCreateModal,
  closeDeleteDialog,
  handlePageChange,
  handleCreatePortfolio,
  promptDelete,
  confirmDelete,
} = usePortfolios();
</script>

<template>
  <div class="flex h-full min-h-0">
    <div
      v-if="error"
      class="absolute right-6 top-20 z-10 rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400"
      role="alert"
    >
      {{ error }}
    </div>
    <!-- Sidebar Component with Paginated Portfolios -->
    <PortfoliosSidebar
      :portfolios="portfolios"
      :active-count="activeCount"
      :combined-value="combinedValue"
      :combined-change="combinedChange"
      :selected-id="selectedId"
      :is-loading="isLoadingList"
      :current-page="currentPage"
      :total-pages="totalPages"
      @select="handleSelect"
      @create="handleCreate"
      @delete="promptDelete"
      @page-change="handlePageChange"
    />

    <!-- Main Content Area / RouterView for Portfolio Details -->
    <main class="h-full min-w-0 flex-1 flex flex-col bg-[#080b0f] overflow-y-auto">
      <RouterView v-if="selectedId" />
      <div
        v-else-if="!isLoadingList && portfolios.length"
        class="flex flex-1 items-center justify-center p-8 text-center"
      >
        <div>
          <p class="text-sm font-semibold text-white">Select a portfolio</p>
          <p class="mt-1 text-xs text-brand-secondary">
            Choose a portfolio from the sidebar to view its details.
          </p>
        </div>
      </div>
    </main>

    <!-- Creation Modal Component -->
    <PortfoliosAddModal
      :is-open="isCreateModalOpen"
      :is-submitting="isMutating"
      @close="closeCreateModal"
      @submit="handleCreatePortfolio"
    />

    <!-- Deletion Confirmation Dialog Component -->
    <PortfoliosDeleteDialog
      :portfolio="portfolioToDelete"
      :is-submitting="isMutating"
      @close="closeDeleteDialog"
      @confirm="confirmDelete"
    />
  </div>
</template>
