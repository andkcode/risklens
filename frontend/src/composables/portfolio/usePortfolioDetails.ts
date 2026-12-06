import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { usePortfoliosStore } from '../../stores/portfolios';
import { downloadCsv } from '../../utils/downloadCsv';
import { getApiErrorMessage } from '../../utils/apiError';
import type {
  CryptoFormModel,
  NewPortfolioPosition,
  PortfolioPosition,
  StockFormModel,
} from '../../types/portfolios';

export function usePortfolioDetails() {
  const route = useRoute();
  const router = useRouter();
  const store = usePortfoliosStore();

  const {
    currentPortfolio: portfolio,
    isLoadingDetails: isLoading,
    isSavingPosition,
    error: errorMessage,
  } = storeToRefs(store);

  const stockForm = ref<StockFormModel>({
    ticker: '',
    name: '',
    quantity: '',
    price: '',
    date: '',
  });
  const cryptoForm = ref<CryptoFormModel>({
    search: '',
    name: '',
    quantity: '',
    price: '',
    network: '',
  });
  const actionError = ref<string | null>(null);
  const isExporting = ref(false);
  const editingPositionId = ref<string | null>(null);

  const loadPortfolioData = async (id: string | string[]) => {
    const portfolioId = Array.isArray(id) ? id[0] : id;
    if (!portfolioId) return;
    await store.fetchPortfolioById(portfolioId);
  };

  onMounted(() => {
    const id = route.params.id;
    if (id) void loadPortfolioData(id);
  });

  watch(
    () => route.params.id,
    (newId) => {
      if (newId) void loadPortfolioData(newId as string);
    },
  );

  const savePosition = async (position: NewPortfolioPosition) => {
    try {
      if (editingPositionId.value) {
        await store.updatePosition(editingPositionId.value, position);
      } else {
        await store.addPosition(position);
      }
      actionError.value = null;
      editingPositionId.value = null;
      return true;
    } catch (error: unknown) {
      actionError.value = getApiErrorMessage(error, 'Failed to add portfolio position.');
      return false;
    }
  };

  const submitPosition = async (
    assetType: 'stock' | 'crypto',
    tickerInput: string,
    quantityInput: string | number,
    priceInput: string | number,
    date?: string,
    network?: string,
    nameInput?: string,
  ) => {
    const ticker = tickerInput.trim().toUpperCase();
    const quantity = Number(quantityInput);
    const price = Number(priceInput);
    const name = nameInput?.trim();
    if (!/^[A-Z]{1,5}$/.test(ticker)) {
      actionError.value = 'Asset symbol must contain 1 to 5 letters.';
      return;
    }
    if (!name) {
      actionError.value = `${assetType === 'stock' ? 'Stock' : 'Cryptocurrency'} name is required.`;
      return;
    }
    if (!Number.isFinite(quantity) || quantity < 0.00000001) {
      actionError.value = 'Quantity must be at least 0.00000001.';
      return;
    }
    if (!Number.isFinite(price) || price < 0.00000001) {
      actionError.value = 'Purchase price must be at least 0.00000001.';
      return;
    }

    const saved = await savePosition({ assetType, ticker, name, quantity, price, date, network });
    if (!saved) return;
    actionError.value = null;
    if (assetType === 'stock') {
      stockForm.value = { ticker: '', name: '', quantity: '', price: '', date: '' };
    } else {
      cryptoForm.value = { search: '', name: '', quantity: '', price: '', network: '' };
    }
  };

  const handleAddStock = (form: StockFormModel = stockForm.value) =>
    submitPosition(
      'stock',
      form.ticker,
      form.quantity,
      form.price,
      form.date,
      undefined,
      form.name,
    );

  const handleAddCrypto = (form: CryptoFormModel = cryptoForm.value) =>
    submitPosition(
      'crypto',
      form.search,
      form.quantity,
      form.price,
      undefined,
      form.network,
      form.name,
    );

  const handleEditPosition = (position: PortfolioPosition) => {
    editingPositionId.value = position.id;
    actionError.value = null;
    const price = Number(position.avgPurchasePrice.replace(/[^\d.-]/g, ''));
    if (position.assetType === 'crypto') {
      cryptoForm.value = {
        search: position.ticker,
        name: position.name,
        quantity: position.quantity,
        price,
        network: position.status.split(' - ')[0],
      };
      return;
    }
    stockForm.value = {
      ticker: position.ticker,
      name: position.name,
      quantity: position.quantity,
      price,
      date: position.purchaseDate || '',
    };
  };

  const cancelEditPosition = () => {
    editingPositionId.value = null;
    stockForm.value = { ticker: '', quantity: '', price: '', date: '' };
    cryptoForm.value = { search: '', quantity: '', price: '', network: '' };
    actionError.value = null;
  };

  const handleDeletePosition = async (position: PortfolioPosition): Promise<boolean> => {
    try {
      await store.deletePosition(position.id);
      actionError.value = null;
      if (editingPositionId.value === position.id) cancelEditPosition();
      return true;
    } catch (error: unknown) {
      actionError.value = getApiErrorMessage(error, 'Failed to delete portfolio position.');
      return false;
    }
  };

  const handleExport = () => {
    if (!portfolio.value) return;
    isExporting.value = true;
    actionError.value = null;
    try {
      downloadCsv(
        `portfolio-${portfolio.value.code}.csv`,
        portfolio.value.positions.map((position) => ({
          ticker: position.ticker,
          name: position.name,
          purchaseDate: position.purchaseDate,
          quantity: position.quantity,
          averagePurchasePrice: position.avgPurchasePrice,
          marketValue: position.currentMarketValue,
          allocationPercent: position.allocationPercent,
          riskRating: position.riskRating,
          profitLoss: position.profitLoss,
        })),
      );
    } catch (error: unknown) {
      actionError.value = getApiErrorMessage(error, 'Failed to export portfolio CSV.');
    } finally {
      isExporting.value = false;
    }
  };

  const handleRunAnalysis = () => {
    void router.push({ name: 'risk-analysis', query: { portfolioId: store.selectedId } });
  };

  return {
    portfolio,
    isLoading,
    errorMessage,
    actionError,
    isSavingPosition,
    isExporting,
    editingPositionId,
    stockForm,
    cryptoForm,
    handleAddStock,
    handleAddCrypto,
    handleEditPosition,
    cancelEditPosition,
    handleDeletePosition,
    handleExport,
    handleRunAnalysis,
  };
}
