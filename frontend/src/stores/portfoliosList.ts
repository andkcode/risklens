import { defineStore } from 'pinia';
import { ref } from 'vue';
import { portfolioService } from '../services/portfoliosService';
import type { PortfolioCreationFormData, PortfolioSummary } from '../types/portfolios';
import { getApiErrorMessage } from '../utils/apiError';

export const usePortfoliosListStore = defineStore('portfoliosList', () => {
  const portfolios = ref<PortfolioSummary[]>([]);
  const activeCount = ref(0);
  const combinedValue = ref('$0');
  const combinedChange = ref('');
  const currentPage = ref(0);
  const pageSize = ref(5);
  const totalElements = ref(0);
  const totalPages = ref(0);

  const isLoadingList = ref(false);
  const isMutating = ref(false);
  const error = ref<string | null>(null);

  // Fetch all portfolios list
  async function fetchPortfolios(page = currentPage.value) {
    isLoadingList.value = true;
    error.value = null;
    try {
      const data = await portfolioService.getPortfolios(page, pageSize.value);
      portfolios.value = data.items;
      currentPage.value = data.page;
      totalElements.value = data.totalElements;
      totalPages.value = data.totalPages;
      activeCount.value = data.totalElements;
      const currencies = [...new Set(data.items.map((portfolio) => portfolio.baseCurrency))];
      if (currencies.length === 1 && currencies[0]) {
        const total = data.items.reduce(
          (sum, portfolio) => sum + Number(portfolio.totalValue.replace(/[^\d.-]/g, '')),
          0,
        );
        combinedValue.value = total.toLocaleString('en-US', {
          style: 'currency',
          currency: currencies[0],
          maximumFractionDigits: 0,
        });
        combinedChange.value = 'Current page total';
      } else {
        combinedValue.value = currencies.length ? 'Multiple currencies' : '$0';
        combinedChange.value = 'Not converted';
      }
    } catch (err: unknown) {
      error.value = getApiErrorMessage(err, 'Failed to load portfolios list.');
    } finally {
      isLoadingList.value = false;
    }
  }

  // Create new portfolio and push to list
  async function createPortfolio(newPortfolioData: PortfolioCreationFormData) {
    isMutating.value = true;
    error.value = null;
    try {
      const created = await portfolioService.createPortfolio(newPortfolioData);
      portfolioService.saveName(created.id, created.name);
      await fetchPortfolios(0);
      if (!portfolios.value.some((portfolio) => portfolio.id === created.id)) {
        portfolios.value.push(created);
      }
    } catch (err: unknown) {
      error.value = getApiErrorMessage(err, 'Failed to create portfolio.');
      throw err;
    } finally {
      isMutating.value = false;
    }
  }

  // Delete portfolio from list
  async function deletePortfolio(id: string | number) {
    isMutating.value = true;
    error.value = null;
    try {
      await portfolioService.deletePortfolio(id);
      portfolios.value = portfolios.value.filter((p) => String(p.id) !== String(id));
      portfolioService.removeName(id);
      const nextPage =
        portfolios.value.length === 0 ? Math.max(0, currentPage.value - 1) : currentPage.value;
      await fetchPortfolios(nextPage);
    } catch (err: unknown) {
      error.value = getApiErrorMessage(err, 'Failed to delete portfolio.');
      throw err;
    } finally {
      isMutating.value = false;
    }
  }

  return {
    portfolios,
    activeCount,
    combinedValue,
    combinedChange,
    currentPage,
    pageSize,
    totalElements,
    totalPages,
    isLoadingList,
    isMutating,
    error,
    fetchPortfolios,
    createPortfolio,
    deletePortfolio,
  };
});
