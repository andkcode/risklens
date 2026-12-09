import { ref } from 'vue';
import type { PortfolioCreationFormData } from '../../types/portfolios';

export function usePortfolioAddModal(onSubmit: (data: PortfolioCreationFormData) => void) {
  const newName = ref('');
  const ticker = ref('');
  const validationError = ref<string | null>(null);

  const handleSubmit = () => {
    const name = newName.value.trim();
    const code = ticker.value.trim().toUpperCase();
    if (!name || name.length > 100) {
      validationError.value = 'Enter a portfolio name up to 100 characters.';
      return;
    }
    if (!/^[A-Z]{1,5}$/.test(code)) {
      validationError.value = 'Enter a portfolio ticker with 1 to 5 letters.';
      return;
    }

    validationError.value = null;
    onSubmit({ name, code });
  };

  const reset = () => {
    newName.value = '';
    ticker.value = '';
    validationError.value = null;
  };

  return { newName, ticker, validationError, handleSubmit, reset };
}
