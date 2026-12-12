<script setup lang="ts">
import { computed } from 'vue';
import { usePortfolios } from '../composables/portfolio/usePortfolios';
import { usePortfolioSidebar } from '../composables/portfolio/usePortfolioSidebar';
import PortfoliosSidebar from '../components/portfolio/list/PortfoliosSidebar.vue';
import PortfoliosAddModal from '../components/portfolio/list/PortfoliosAddModal.vue';
import PortfoliosDeleteDialog from '../components/portfolio/list/PortfoliosDeleteDialog.vue';
import EmptyState from '../components/feedback/EmptyState.vue';
import PortfolioListToggle from '../components/portfolio/list/PortfolioListToggle.vue';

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
const { isOpen: isListOpen, open: openList } = usePortfolioSidebar();

const hasSelection = computed(() => Boolean(selectedId.value));
const hasPortfolios = computed(() => portfolios.value.length > 0);

// < md: list and details are stacked (one at a time).
// md and up: the list is a side panel (w-72, lg w-80, 2xl w-88) that can be hidden on every width.
const listPaneClass = computed(() => [
  'h-full min-h-0 min-w-0 w-full shrink-0 flex-col',
  hasSelection.value ? 'hidden' : 'flex',
  isListOpen.value ? 'md:flex md:w-72 lg:w-80 2xl:w-88' : 'md:hidden',
]);

const detailPaneClass = computed(() => [
  'min-h-0 min-w-0 flex-1 flex-col',
  hasSelection.value ? 'flex' : 'hidden md:flex',
]);
</script>

<template>
  <div class="flex h-full min-h-0 w-full min-w-0 overflow-hidden">
    <div id="portfolio-list-pane" :class="listPaneClass">
      <PortfoliosSidebar
        :portfolios="portfolios"
        :active-count="activeCount"
        :combined-value="combinedValue"
        :combined-change="combinedChange"
        :selected-id="selectedId"
        :is-loading="isLoadingList"
        :error="error"
        :current-page="currentPage"
        :total-pages="totalPages"
        @select="handleSelect"
        @create="handleCreate"
        @delete="promptDelete"
        @page-change="handlePageChange"
        @retry="handlePageChange(currentPage)"
      />
    </div>

    <section aria-label="Portfolio details" :class="detailPaneClass">
      <!-- With a selection the list controls live in the details header (PortfolioHeader). -->
      <div
        v-if="!hasSelection && !isListOpen"
        class="flex h-12 shrink-0 items-center border-b border-brand-border bg-brand-sidebar/60 px-4 sm:px-6"
      >
        <PortfolioListToggle />
      </div>

      <div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <RouterView v-if="hasSelection" />
        <EmptyState
          v-else-if="hasPortfolios"
          class="my-auto"
          title="Select a portfolio"
          description="Choose a portfolio from the list to see its value, risk and positions."
          :action-label="isListOpen ? undefined : 'Open portfolio list'"
          @action="openList"
        />
        <EmptyState
          v-else-if="!isLoadingList && !error"
          class="my-auto"
          title="No portfolios yet"
          description="Create your first portfolio to start tracking its value, risk and positions."
          action-label="Create portfolio"
          @action="handleCreate"
        />
      </div>
    </section>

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
