import { defineStore } from 'pinia';
import { ref } from 'vue';
import { portfolioService } from '../services/portfoliosService';
import { usePortfoliosListStore } from './portfoliosList';
import type { NewPortfolioPosition, PortfolioDetailData } from '../types/portfolios';
import { getApiErrorMessage } from '../utils/apiError';

export const usePortfoliosStore = defineStore('portfolios', () => {
  const currentPortfolio = ref<PortfolioDetailData | null>(null);
  const selectedId = ref<string>('');
  const isLoadingDetails = ref(false);
  const isSavingPosition = ref(false);
  const error = ref<string | null>(null);

  // Fetch portfolio details by ID with empty fallback for newly created pools
  async function fetchPortfolioById(id: string) {
    isLoadingDetails.value = true;
    error.value = null;
    selectedId.value = id;
    if (String(currentPortfolio.value?.id ?? '') !== String(id)) {
      currentPortfolio.value = null;
    }

    try {
      currentPortfolio.value = await portfolioService.getPortfolioById(id);
    } catch (err: unknown) {
      error.value = getApiErrorMessage(err, 'Failed to load portfolio details.');
    } finally {
      isLoadingDetails.value = false;
    }
  }

  async function addPosition(position: NewPortfolioPosition): Promise<void> {
    if (!currentPortfolio.value) throw new Error('Load a portfolio before adding a position.');
    isSavingPosition.value = true;
    try {
      currentPortfolio.value = await portfolioService.addPosition(selectedId.value, position);
      await usePortfoliosListStore().fetchPortfolios();
    } finally {
      isSavingPosition.value = false;
    }
  }

  async function updatePosition(positionId: string, position: NewPortfolioPosition): Promise<void> {
    if (!currentPortfolio.value) throw new Error('Load a portfolio before editing a position.');
    isSavingPosition.value = true;
    try {
      currentPortfolio.value = await portfolioService.updatePosition(
        selectedId.value,
        positionId,
        position,
      );
      await usePortfoliosListStore().fetchPortfolios();
    } finally {
      isSavingPosition.value = false;
    }
  }

  async function deletePosition(positionId: string): Promise<void> {
    if (!currentPortfolio.value) throw new Error('Load a portfolio before deleting a position.');
    isSavingPosition.value = true;
    try {
      currentPortfolio.value = await portfolioService.deletePosition(selectedId.value, positionId);
      await usePortfoliosListStore().fetchPortfolios();
    } finally {
      isSavingPosition.value = false;
    }
  }

  return {
    currentPortfolio,
    selectedId,
    isLoadingDetails,
    isSavingPosition,
    error,
    fetchPortfolioById,
    addPosition,
    updatePosition,
    deletePosition,
  };
});
