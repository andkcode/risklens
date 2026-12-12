import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useRiskStore } from '../../stores/risk';
import { downloadBlob } from '../../utils/downloadCsv';
import { useExport } from '../shared/useExport';

export function useRisk() {
  const route = useRoute();
  const riskStore = useRiskStore();
  const {
    portfolios,
    selectedPortfolioId,
    riskMethod,
    assessments,
    currentAssessment,
    currentPage,
    totalPages,
    header,
    metrics,
    timelineAssets,
    insights,
    chatMessages,
    isLoading,
    isLoadingHistory,
    isCalculating,
    error,
    actionError,
  } = storeToRefs(riskStore);
  const { isExporting, runExport } = useExport();
  const exportingFormat = ref<'pdf' | 'csv' | null>(null);

  onMounted(() => {
    const portfolioId = route.query.portfolioId;
    void riskStore.fetchRiskData(typeof portfolioId === 'string' ? portfolioId : '');
  });

  watch(
    () => route.query.portfolioId,
    (portfolioId, previousId) => {
      if (portfolioId !== previousId && typeof portfolioId === 'string') {
        void riskStore.selectPortfolio(portfolioId);
      }
    },
  );

  const exportReport = async (format: 'pdf' | 'csv') => {
    exportingFormat.value = format;
    await runExport(
      async () => {
        const { blob, filename } = await riskStore.exportAssessment(format);
        downloadBlob(blob, filename);
        return filename;
      },
      { failure: `Failed to export ${format.toUpperCase()} report.`, title: 'Risk report' },
    );
    exportingFormat.value = null;
  };

  const handleExportPdf = () => exportReport('pdf');

  const handleExportCsv = () => exportReport('csv');

  const handlePrint = () => {
    window.print();
  };

  const handleActionClick = (action: string) => {
    handleSendMessage(`Explain the recommended action: ${action}`);
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    chatMessages.value.push({
      id: crypto.randomUUID(),
      sender: 'user',
      text,
    });

    setTimeout(() => {
      chatMessages.value.push({
        id: crypto.randomUUID(),
        sender: 'ai',
        text: 'This demo assistant does not generate investment analysis yet. Your question has been added to the conversation.',
      });
    }, 800);
  };

  const handleSuggestClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const reload = () => riskStore.fetchRiskData(selectedPortfolioId.value);

  return {
    reload,
    header,
    portfolios,
    selectedPortfolioId,
    riskMethod,
    assessments,
    currentAssessment,
    currentPage,
    totalPages,
    metrics,
    timelineAssets,
    insights,
    chatMessages,
    isLoading,
    isLoadingHistory,
    isCalculating,
    isExporting,
    exportingFormat,
    error,
    actionError,
    handleExportPdf,
    handleExportCsv,
    handlePrint,
    handleActionClick,
    handleSendMessage,
    handleSuggestClick,
    selectPortfolio: riskStore.selectPortfolio,
    changeHistoryPage: riskStore.changeHistoryPage,
    calculateRisk: riskStore.calculateRisk,
  };
}
