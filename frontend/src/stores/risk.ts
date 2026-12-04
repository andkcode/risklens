import { defineStore } from 'pinia';
import { ref } from 'vue';
import { portfolioService } from '../services/portfoliosService';
import { riskService } from '../services/riskService';
import type {
  ChatMessage,
  RiskAssessment,
  RiskHeaderData,
  RiskInsightsData,
  RiskLevel,
  RiskMetricsData,
  RiskMethod,
  RiskTimelineItem,
} from '../types/risk';
import type { PortfolioSummary } from '../types/portfolios';
import { getApiErrorMessage } from '../utils/apiError';

const emptyMetrics: RiskMetricsData = {
  overallScore: 0,
  overallLevel: 'Low',
  scoreChange: 0,
  varAmount: '$0',
  varPercentage: '0%',
  stressCrashPercent: '-20%',
  stressAmount: '$0',
  stressDrawdown: '0%',
  stressRecoveryMonths: '—',
  heatmapAssetsCount: 0,
  heatmapStats: [],
};

function getRiskLevel(score: number): RiskLevel {
  if (score < 30) return 'Low';
  if (score < 70) return 'Medium';
  return 'High';
}

function parseAmount(value: string): number {
  const amount = Number(value.replace(/[^\d.-]/g, ''));
  return Number.isFinite(amount) ? amount : 0;
}

export const useRiskStore = defineStore('risk', () => {
  const portfolios = ref<PortfolioSummary[]>([]);
  const selectedPortfolioId = ref('');
  const riskMethod = ref<RiskMethod>('HISTORICAL_VAR');
  const assessments = ref<RiskAssessment[]>([]);
  const currentAssessment = ref<RiskAssessment | null>(null);
  const currentPage = ref(0);
  const totalPages = ref(0);
  const totalElements = ref(0);
  const pageSize = 10;

  const header = ref<RiskHeaderData>({ portfolioName: '', lastAnalyzedTime: 'Not calculated' });
  const metrics = ref<RiskMetricsData | null>(null);
  const timelineAssets = ref<RiskTimelineItem[]>([]);
  const insights = ref<RiskInsightsData | null>(null);
  const chatMessages = ref<ChatMessage[]>([]);

  const isLoading = ref(false);
  const isLoadingHistory = ref(false);
  const isCalculating = ref(false);
  const isExporting = ref(false);
  const error = ref<string | null>(null);
  const actionError = ref<string | null>(null);

  function applyAssessment(assessment: RiskAssessment): void {
    currentAssessment.value = assessment;
    const portfolio = portfolios.value.find((item) => item.id === assessment.portfolioId);
    const score = Math.max(0, Math.min(100, assessment.riskScore));
    const totalValue = portfolio ? parseAmount(portfolio.totalValue) : 0;
    const varAmount = Math.abs(assessment.var95);
    const currentMetrics = metrics.value ?? emptyMetrics;
    const currency = portfolio?.baseCurrency ?? 'USD';
    const formattedVar = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(varAmount);

    metrics.value = {
      ...currentMetrics,
      overallScore: score,
      overallLevel: getRiskLevel(score),
      varAmount: `-${formattedVar}`,
      varPercentage: totalValue > 0 ? `-${((varAmount / totalValue) * 100).toFixed(1)}%` : '—',
    };
    header.value.lastAnalyzedTime = new Date(assessment.calculatedAt).toLocaleString();
    if (assessment.method) riskMethod.value = assessment.method;
  }

  async function loadAssessments(portfolioId: string, page = 0): Promise<void> {
    if (!portfolioId) {
      assessments.value = [];
      currentAssessment.value = null;
      metrics.value = null;
      totalPages.value = 0;
      totalElements.value = 0;
      return;
    }

    isLoadingHistory.value = true;
    try {
      const result = await riskService.getAssessments(portfolioId, page);
      assessments.value = result.items;
      currentPage.value = result.page;
      totalPages.value = result.totalPages;
      totalElements.value = result.totalElements;
      if (page === 0 && result.items.length) applyAssessment(result.items[0]);
      else if (!result.items.length) {
        currentAssessment.value = null;
        metrics.value = null;
        header.value.lastAnalyzedTime = 'Not calculated';
      }
    } finally {
      isLoadingHistory.value = false;
    }
  }

  async function fetchRiskData(preferredPortfolioId = ''): Promise<void> {
    isLoading.value = true;
    error.value = null;
    actionError.value = null;

    try {
      const [headerData, metricsData, timelineData, insightsData, chatData, portfolioPage] =
        await Promise.all([
          riskService.getRiskHeader(),
          riskService.getRiskMetrics(),
          riskService.getRiskTimelineAssets(),
          riskService.getRiskInsights(),
          riskService.getChatMessages(),
          portfolioService.getPortfolios(0, 100),
        ]);

      portfolios.value = portfolioPage.items;
      timelineAssets.value = timelineData;
      insights.value = insightsData;
      chatMessages.value = chatData;
      metrics.value = metricsData;

      const hasPreferredPortfolio = portfolioPage.items.some(
        (portfolio) => portfolio.id === preferredPortfolioId,
      );
      selectedPortfolioId.value = hasPreferredPortfolio
        ? preferredPortfolioId
        : (portfolioPage.items[0]?.id ?? '');
      const selectedPortfolio = portfolioPage.items.find(
        (portfolio) => portfolio.id === selectedPortfolioId.value,
      );
      header.value = {
        ...headerData,
        portfolioName: selectedPortfolio?.name ?? '',
        lastAnalyzedTime: 'Not calculated',
      };
      await loadAssessments(selectedPortfolioId.value);
    } catch (err: unknown) {
      error.value = getApiErrorMessage(err, 'Failed to load risk analytics data.');
    } finally {
      isLoading.value = false;
    }
  }

  async function selectPortfolio(portfolioId: string): Promise<void> {
    selectedPortfolioId.value = portfolioId;
    const portfolio = portfolios.value.find((item) => item.id === portfolioId);
    header.value.portfolioName = portfolio?.name ?? '';
    header.value.lastAnalyzedTime = 'Not calculated';
    assessments.value = [];
    currentAssessment.value = null;
    metrics.value = null;
    actionError.value = null;

    try {
      await loadAssessments(portfolioId);
    } catch (err: unknown) {
      actionError.value = getApiErrorMessage(err, 'Failed to load assessment history.');
    }
  }

  async function changeHistoryPage(page: number): Promise<void> {
    try {
      await loadAssessments(selectedPortfolioId.value, page);
    } catch (err: unknown) {
      actionError.value = getApiErrorMessage(err, 'Failed to load assessment history.');
    }
  }

  async function calculateRisk(): Promise<void> {
    if (!selectedPortfolioId.value) {
      actionError.value = 'Create a portfolio before calculating risk.';
      return;
    }
    isCalculating.value = true;
    actionError.value = null;
    try {
      const assessment = await riskService.calculateRisk(
        selectedPortfolioId.value,
        riskMethod.value,
      );
      assessments.value = [assessment, ...assessments.value].slice(0, pageSize);
      currentPage.value = 0;
      totalElements.value += 1;
      totalPages.value = Math.ceil(totalElements.value / pageSize);
      applyAssessment(assessment);
    } catch (err: unknown) {
      actionError.value = getApiErrorMessage(err, 'Risk calculation failed.');
    } finally {
      isCalculating.value = false;
    }
  }

  async function exportAssessment(format: 'pdf' | 'csv'): Promise<Blob | null> {
    if (!currentAssessment.value) {
      actionError.value = 'Run a risk calculation before exporting a report.';
      return null;
    }
    isExporting.value = true;
    actionError.value = null;
    try {
      return await riskService.exportAssessment(currentAssessment.value.id, format);
    } catch (err: unknown) {
      actionError.value = getApiErrorMessage(
        err,
        `Failed to export ${format.toUpperCase()} report.`,
      );
      return null;
    } finally {
      isExporting.value = false;
    }
  }

  return {
    portfolios,
    selectedPortfolioId,
    riskMethod,
    assessments,
    currentAssessment,
    currentPage,
    totalPages,
    totalElements,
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
    fetchRiskData,
    selectPortfolio,
    changeHistoryPage,
    calculateRisk,
    exportAssessment,
  };
});
