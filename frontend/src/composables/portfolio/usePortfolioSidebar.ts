import { ref, watch } from 'vue';

// The open/closed state of the portfolio list panel (md and up) is remembered between visits.
const STORAGE_KEY = 'risklens:portfolio-list-open';

function readStoredOpen(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

const isOpen = ref(readStoredOpen());
const selectedPortfolioId = ref<string | null>(null);

watch(isOpen, (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    // Storage can be unavailable (private mode); the state then lasts for the session only.
  }
});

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
