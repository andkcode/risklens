<script setup lang="ts">
import { useDashboard } from '../composables/dashboard/useDashboard';
import BaseButton from '../components/base/BaseButton.vue';
import BaseCard from '../components/base/BaseCard.vue';
import EmptyState from '../components/feedback/EmptyState.vue';
import ErrorState from '../components/feedback/ErrorState.vue';
import PageHeader from '../components/layout/PageHeader.vue';
import ExportMenu, { type ExportMenuItem } from '../components/ui/ExportMenu.vue';
import type { ReportFormat } from '../reports/types';
import SkeletonBlock from '../components/feedback/SkeletonBlock.vue';
import DashboardIcon from '../components/icons/DashboardIcons.vue';

import DashboardMetricsGrid from '../components/dashboard/MetricsGrid.vue';
import DashboardWatchlist from '../components/dashboard/Watchlist.vue';
import DashboardAlerts from '../components/dashboard/Alerts.vue';
import DashboardHistoryLog from '../components/dashboard/HistoryLog.vue';
import DashboardPortfolioAllocation from '../components/dashboard/PortfolioAllocation.vue';

const {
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
} = useDashboard();

const exportItems: ExportMenuItem[] = [
  { key: 'pdf', label: 'Export PDF', description: 'Formatted report · .pdf' },
  { key: 'csv', label: 'Export CSV', description: 'All figures as tables · .csv' },
];
</script>

<template>
  <div class="flex flex-col gap-6">
    <PageHeader
      overline="Overview"
      title="Dashboard"
      description="Portfolio health, market exposure, and historical risk intelligence."
    >
      <template #actions>
        <ExportMenu
          :items="exportItems"
          :loading="isExporting"
          :loading-label="`Preparing ${exportingFormat?.toUpperCase() ?? 'file'}…`"
          :disabled="!canExport"
          :title="canExport ? undefined : 'Nothing to export yet'"
          @select="(format) => handleExportReport(format as ReportFormat)"
        />
        <BaseButton variant="primary" @click="handleManagePositions">
          <DashboardIcon name="plus" :size="14" class="shrink-0" aria-hidden="true" />
          <!-- Shorter on the narrowest phones so both buttons fit one row -->
          <span class="@[22rem]:hidden">Positions</span>
          <span class="hidden @[22rem]:inline">Manage positions</span>
        </BaseButton>
      </template>
    </PageHeader>

    <!-- Loading: skeletons that match the final layout -->
    <template v-if="isLoading">
      <p class="sr-only" role="status">Loading dashboard data</p>
      <div class="grid grid-cols-1 gap-4 md:gap-6 xs:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
        <SkeletonBlock v-for="n in 4" :key="n" height="7rem" rounded="rounded-xl" />
      </div>
      <SkeletonBlock height="20rem" rounded="rounded-xl" />
      <SkeletonBlock height="16rem" rounded="rounded-xl" />
    </template>

    <!-- Error: no retry, because useDashboard does not expose its load function -->
    <ErrorState v-else-if="error" :message="error" @retry="reload" />

    <template v-else>
      <!-- 1. KPI strip -->
      <DashboardMetricsGrid v-if="metrics.length > 0" :metrics="metrics" />
      <BaseCard v-else as="section">
        <EmptyState
          title="No portfolio data yet"
          description="Add a portfolio and positions to see value, risk metrics and alerts here."
          action-label="Create portfolio"
          @action="handleManagePositions"
        />
      </BaseCard>

      <!--
        2. Modules. Below lg the order follows what a phone user needs first: Alerts (what to
        act on), Allocation, then the long Watchlist. From lg the Watchlist leads, full width.
      -->
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-12">
        <DashboardWatchlist
          class="ui-enter order-3 md:col-span-2 lg:order-none lg:col-span-12"
          style="--enter-delay: 60ms"
          :stocks="watchlist.stocks"
          :crypto="watchlist.crypto"
        />
        <DashboardPortfolioAllocation
          class="ui-enter order-2 lg:order-none lg:col-span-6"
          style="--enter-delay: 120ms"
          :allocation="allocation"
        />
        <DashboardAlerts
          class="ui-enter order-1 lg:order-none lg:col-span-6"
          style="--enter-delay: 120ms"
          :alerts="alerts"
        />
      </div>

      <!-- 3. Analysis history -->
      <DashboardHistoryLog class="ui-enter" style="--enter-delay: 180ms" :history="history" />
    </template>
  </div>
</template>
