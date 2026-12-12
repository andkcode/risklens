import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { usePortfoliosStore } from '../../stores/portfolios';
import { downloadReport } from '../../reports/build';
import { buildPortfolioReport } from '../../reports/portfolioReport';
import type { ReportFormat } from '../../reports/types';
import { useExport } from '../shared/useExport';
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
  const { isExporting, runExport } = useExport();
  const exportingFormat = ref<ReportFormat | null>(null);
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

  /** Portfolio summary plus every position, as a CSV or a formatted PDF. */
  const handleExport = async (format: ReportFormat) => {
    const current = portfolio.value;
    if (!current) return false;
    exportingFormat.value = format;
    const done = await runExport(() => downloadReport(buildPortfolioReport(current), format), {
      failure: `Failed to export the portfolio ${format.toUpperCase()}.`,
      title: 'Portfolio export',
    });
    exportingFormat.value = null;
    return done;
  };

  const handleRunAnalysis = () => {
    void router.push({ name: 'risk-analysis', query: { portfolioId: store.selectedId } });
  };

  const reloadPortfolio = () => {
    if (route.params.id) void loadPortfolioData(route.params.id);
  };

  return {
    portfolio,
    isLoading,
    errorMessage,
    reloadPortfolio,
    actionError,
    isSavingPosition,
    isExporting,
    exportingFormat,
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
