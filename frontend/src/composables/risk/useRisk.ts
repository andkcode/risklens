import { onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useRiskStore } from '../../stores/risk';
import { downloadBlob } from '../../utils/downloadCsv';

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
    isExporting,
    error,
    actionError,
  } = storeToRefs(riskStore);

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
    const blob = await riskStore.exportAssessment(format);
    if (blob && currentAssessment.value) {
      try {
        downloadBlob(blob, `risk-assessment-${currentAssessment.value.id}.${format}`);
      } catch (error: unknown) {
        actionError.value = error instanceof Error ? error.message : 'Failed to download report.';
      }
    }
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

  return {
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
