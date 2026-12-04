import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useDashboardStore } from '../../stores/dashboard';
import { downloadCsv } from '../../utils/downloadCsv';

export function useDashboard() {
  const router = useRouter();
  const dashboardStore = useDashboardStore();
  const { metrics, watchlist, alerts, history, allocation, isLoading, error } =
    storeToRefs(dashboardStore);

  onMounted(() => {
    void dashboardStore.fetchDashboardData();
  });

  const handleExportReport = () => {
    downloadCsv(
      'dashboard-report.csv',
      metrics.value.map((metric) => ({
        title: metric.title,
        value: metric.value,
        change: metric.change,
        isPositive: metric.isPositive,
        subtitle: metric.subtitle,
      })),
    );
  };

  const handleManagePositions = () => {
    void router.push('/portfolios');
  };

  return {
    metrics,
    watchlist,
    alerts,
    history,
    allocation,
    isLoading,
    error,
    handleExportReport,
    handleManagePositions,
  };
}
