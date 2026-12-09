import { ref, watch, type Ref } from 'vue';
import type { CryptoFormModel, StockFormModel } from '../../types/portfolios';

export function usePortfolioAddForms(
  stockForm: Readonly<Ref<StockFormModel>>,
  cryptoForm: Readonly<Ref<CryptoFormModel>>,
  onAddStock: (form: StockFormModel) => void,
  onAddCrypto: (form: CryptoFormModel) => void,
) {
  const localStockForm = ref<StockFormModel>({ ...stockForm.value });
  const localCryptoForm = ref<CryptoFormModel>({ ...cryptoForm.value });

  watch(
    stockForm,
    (next) => {
      localStockForm.value = { ...next };
    },
    { deep: true },
  );

  watch(
    cryptoForm,
    (next) => {
      localCryptoForm.value = { ...next };
    },
    { deep: true },
  );

  const handleAddStock = () => onAddStock({ ...localStockForm.value });
  const handleAddCrypto = () => onAddCrypto({ ...localCryptoForm.value });

  return { localStockForm, localCryptoForm, handleAddStock, handleAddCrypto };
}
