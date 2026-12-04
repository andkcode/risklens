import { defineStore } from 'pinia';
import { ref } from 'vue';
import { dashboardService } from '../services/dashboardService';
import type {
  MetricCardData,
  WatchlistAsset,
  RiskAlert,
  HistoryLogItem,
  PortfolioAllocationData,
} from '../types/dashboard';
import { getApiErrorMessage } from '../utils/apiError';

export const useDashboardStore = defineStore('dashboard', () => {
  const metrics = ref<MetricCardData[]>([]);
  const watchlist = ref<{ stocks: WatchlistAsset[]; crypto: WatchlistAsset[] }>({
    stocks: [],
    crypto: [],
  });
  const alerts = ref<RiskAlert[]>([]);
  const history = ref<HistoryLogItem[]>([]);
  const allocation = ref<PortfolioAllocationData>({
    totalValue: '',
    items: [],
  });

  const isLoading = ref<boolean>(false);
  const error = ref<string | null>(null);

  /**
   * Fetch all dashboard data concurrently
   */
  async function fetchDashboardData() {
    isLoading.value = true;
    error.value = null;

    try {
      const [metricsData, watchlistData, alertsData, historyData, allocationData] =
        await Promise.all([
          dashboardService.getHeaderMetrics(),
          dashboardService.getWatchlistAssets(),
          dashboardService.getRiskAlerts(),
          dashboardService.getHistoryLogs(),
          dashboardService.getAllocationData(),
        ]);

      if (
        !watchlistData ||
        !Array.isArray(watchlistData.stocks) ||
        !Array.isArray(watchlistData.crypto)
      ) {
        throw new Error('Dashboard API returned an invalid watchlist response.');
      }

      metrics.value = metricsData;
      watchlist.value = watchlistData;
      alerts.value = alertsData;
      history.value = historyData;
      allocation.value = allocationData;
    } catch (err: unknown) {
      error.value = getApiErrorMessage(err, 'Failed to load dashboard data.');
    } finally {
      isLoading.value = false;
    }
  }

  return {
    metrics,
    watchlist,
    alerts,
    history,
    allocation,
    isLoading,
    error,
    fetchDashboardData,
  };
});
