import { ref } from 'vue';

const isOpen = ref(true);
const selectedPortfolioId = ref<string | null>(null);

export function usePortfolioSidebar() {
  const open = () => {
    isOpen.value = true;
  };

  const close = () => {
    isOpen.value = false;
  };

  const selectPortfolio = (id: string | number) => {
    selectedPortfolioId.value = String(id);
  };

  const clearSelectedPortfolio = (id: string | number) => {
    if (selectedPortfolioId.value === String(id)) selectedPortfolioId.value = null;
  };

  return { isOpen, selectedPortfolioId, open, close, selectPortfolio, clearSelectedPortfolio };
}
