import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { usePortfoliosListStore } from '../../stores/portfoliosList';
import { usePortfolioSidebar } from './usePortfolioSidebar';
import type { PortfolioCreationFormData, PortfolioSummary } from '../../types/portfolios';

export function usePortfolios() {
  const router = useRouter();
  const route = useRoute();
  const store = usePortfoliosListStore();
  const {
    selectPortfolio,
    clearSelectedPortfolio,
    close: closePortfolioSidebar,
  } = usePortfolioSidebar();

  const {
    portfolios,
    activeCount,
    combinedValue,
    combinedChange,
    isLoadingList,
    isMutating,
    error,
    currentPage: storePage,
    totalPages: storeTotalPages,
  } = storeToRefs(store);

  // Additional local states for pagination and modals
  const isCreateModalOpen = ref(false);
  const portfolioToDelete = ref<PortfolioSummary | null>(null);

  // Track currently selected portfolio ID from route params
  const selectedId = computed(() => (route.params.id as string) || '');

  const currentPage = computed(() => storePage.value + 1);
  const totalPages = computed(() => Math.max(1, storeTotalPages.value));

  const handleSelect = (id: string | number) => {
    selectPortfolio(id);
    if (window.matchMedia('(max-width: 767px)').matches) closePortfolioSidebar();
    void router.push({ name: 'portfolio-detail', params: { id: String(id) } });
  };

  const handleCreate = () => {
    isCreateModalOpen.value = true;
  };

  const closeCreateModal = () => {
    isCreateModalOpen.value = false;
  };

  const closeDeleteDialog = () => {
    portfolioToDelete.value = null;
  };

  const handlePageChange = (page: number) => {
    void store.fetchPortfolios(page - 1);
  };

  // Confirm and execute portfolio creation via list store
  const confirmCreate = async (newPortfolioData: PortfolioCreationFormData) => {
    try {
      await store.createPortfolio(newPortfolioData);
      isCreateModalOpen.value = false;
    } catch {
      return;
    }
  };

  const handleCreatePortfolio = async (data: PortfolioCreationFormData) => {
    await confirmCreate(data);
  };

  // Deletion by opening the confirmation dialog
  const promptDelete = (item: PortfolioSummary) => {
    portfolioToDelete.value = item;
  };

  // Confirm and execute portfolio deletion via list store
  const confirmDelete = async () => {
    if (!portfolioToDelete.value) return;
    const targetId = portfolioToDelete.value.id;

    try {
      await store.deletePortfolio(targetId);
      clearSelectedPortfolio(targetId);
      portfolioToDelete.value = null;
      if (String(selectedId.value) === String(targetId)) {
        await router.replace({ name: 'portfolios' });
      }
    } catch {
      return;
    }
  };

  onMounted(() => {
    const routePortfolioId = route.params.id;
    if (typeof routePortfolioId === 'string') selectPortfolio(routePortfolioId);
    void store.fetchPortfolios();
  });

  return {
    portfolios,
    activeCount,
    combinedValue,
    combinedChange,
    selectedId,
    isLoadingList,
    isMutating,
    error,
    currentPage,
    totalPages,
    isCreateModalOpen,
    portfolioToDelete,
    handleSelect,
    handleCreate,
    closeCreateModal,
    closeDeleteDialog,
    handlePageChange,
    confirmCreate,
    handleCreatePortfolio,
    promptDelete,
    confirmDelete,
  };
}
