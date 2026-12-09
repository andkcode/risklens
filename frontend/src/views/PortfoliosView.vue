<script setup lang="ts">
import { useRoute } from 'vue-router';
import { usePortfolios } from '../composables/portfolio/usePortfolios';
import { usePortfolioSidebar } from '../composables/portfolio/usePortfolioSidebar';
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
const {
  isOpen: isPortfolioSidebarOpen,
  open: openPortfolioSidebar,
  close: closePortfolioSidebar,
} = usePortfolioSidebar();
const route = useRoute();

if (route.params.id) {
  if (window.matchMedia('(max-width: 767px)').matches) closePortfolioSidebar();
}
</script>

<template>
  <div class="relative flex h-full min-h-0">
    <div
      v-if="error"
      class="absolute right-6 top-20 z-10 rounded-lg border border-market-danger/20 bg-market-danger/10 p-3 text-xs text-market-danger"
      role="alert"
    >
      {{ error }}
    </div>
    <!-- Sidebar Component with Paginated Portfolios -->
    <div
      class="h-full shrink-0 overflow-hidden md:transition-[width,opacity] md:duration-300 md:ease-in-out motion-reduce:transition-none"
      :class="
        isPortfolioSidebarOpen ? 'w-full md:w-80 opacity-100 portfolio-list-open' : 'w-0 opacity-0'
      "
      :aria-hidden="!isPortfolioSidebarOpen"
    >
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
        @close="closePortfolioSidebar"
      />
    </div>

    <!-- Main Content Area / RouterView for Portfolio Details -->
    <main class="h-full min-w-0 flex-1 flex flex-col bg-brand-bg overflow-y-auto">
      <RouterView v-if="selectedId" />
      <div
        v-else-if="!isLoadingList && portfolios.length"
        class="hidden flex-1 items-center justify-center p-8 text-center md:flex"
      >
        <div>
          <p class="text-sm font-semibold text-white">
            {{ isPortfolioSidebarOpen ? 'Select a portfolio' : 'Portfolio list is closed' }}
          </p>
          <p class="mt-1 text-xs text-brand-secondary">
            {{
              isPortfolioSidebarOpen
                ? 'Choose a portfolio from the sidebar to view its details.'
                : 'Open the portfolio list to choose a portfolio.'
            }}
          </p>
          <button
            v-if="!isPortfolioSidebarOpen"
            class="mt-4 rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-xs font-medium text-brand-primary transition-colors hover:border-brand-accent hover:text-brand-accent"
            type="button"
            @click="openPortfolioSidebar"
          >
            Open portfolio list
          </button>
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

<style src="./PortfoliosView.css"></style>
