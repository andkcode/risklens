import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useDashboardStore } from '../../stores/dashboard';
import { downloadReport } from '../../reports/build';
import { buildDashboardReport, hasDashboardData } from '../../reports/dashboardReport';
import type { ReportFormat } from '../../reports/types';
import { useExport } from '../shared/useExport';

export function useDashboard() {
  const router = useRouter();
  const dashboardStore = useDashboardStore();
  const { metrics, watchlist, alerts, history, allocation, isLoading, error } =
    storeToRefs(dashboardStore);

  onMounted(() => {
    void dashboardStore.fetchDashboardData();
  });

  const { isExporting, runExport } = useExport();
  const exportingFormat = ref<ReportFormat | null>(null);

  const reportInput = () => ({
    metrics: metrics.value,
    allocation: allocation.value,
    watchlist: watchlist.value,
    alerts: alerts.value,
    history: history.value,
  });

  /** Something to export: data has loaded without an error and at least one block is filled. */
  const canExport = computed(
    () => !isLoading.value && !error.value && hasDashboardData(reportInput()),
  );

  /** One file with every block of the dashboard: metrics, allocation, watchlist, alerts, history. */
  const handleExportReport = async (format: ReportFormat) => {
    exportingFormat.value = format;
    await runExport(() => downloadReport(buildDashboardReport(reportInput()), format), {
      failure: `Failed to export the dashboard ${format.toUpperCase()}.`,
      title: 'Dashboard report',
    });
    exportingFormat.value = null;
  };

  const reload = () => dashboardStore.fetchDashboardData();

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
    isExporting,
    exportingFormat,
    canExport,
    handleExportReport,
    handleManagePositions,
    reload,
  };
}
