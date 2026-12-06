<script setup lang="ts">
import { useDashboard } from '../composables/dashboard/useDashboard';
import BaseButton from '../components/BaseButton.vue';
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
  handleExportReport,
  handleManagePositions,
} = useDashboard();
</script>

<template>
  <div class="flex min-h-screen bg-brand-bg text-brand-primary">
    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Dashboard Body -->
      <main
        class="dashboard-screen flex-1 px-0 py-2 space-y-4 overflow-y-auto sm:space-y-6 sm:p-6 min-[768px]:max-[1024px]:space-y-4 min-[768px]:max-[1024px]:px-3"
      >
        <!-- Title & Action Buttons -->
        <div
          class="dashboard-page-header dashboard-content-enter flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-[425px]:px-4"
          style="--dashboard-enter-delay: 0ms"
        >
          <div class="dashboard-page-heading min-w-0">
            <div class="text-[9px] font-semibold uppercase tracking-wider text-brand-accent">
              Risk Intelligence / Overview
            </div>
            <h1 class="text-xl font-bold tracking-tight text-white mt-0.5">Dashboard</h1>
            <p class="text-xs text-brand-secondary mt-0.5">
              Portfolio health, market exposure, and historical risk intelligence.
            </p>
          </div>
          <div class="dashboard-header-actions flex shrink-0 items-center gap-2 sm:gap-3">
            <BaseButton
              variant="secondary"
              size="md"
              class="dashboard-header-action max-[425px]:size-11 max-[425px]:p-0 min-[640px]:max-[900px]:size-11 min-[640px]:max-[900px]:p-0"
              aria-label="Export report"
              @click="handleExportReport"
            >
              <DashboardIcon
                name="download"
                :size="14"
                class="dashboard-header-action-icon mr-2 max-[425px]:mr-0 min-[640px]:max-[900px]:mr-0"
              />
              <span
                class="dashboard-header-action-label max-[425px]:hidden min-[640px]:max-[900px]:hidden"
                >Export report</span
              >
            </BaseButton>
            <BaseButton
              variant="primary"
              size="md"
              class="dashboard-header-action max-[425px]:size-11 max-[425px]:p-0 min-[640px]:max-[900px]:size-11 min-[640px]:max-[900px]:p-0"
              aria-label="Manage positions"
              @click="handleManagePositions"
            >
              <DashboardIcon
                name="plus"
                :size="14"
                class="dashboard-header-action-icon mr-2 max-[425px]:mr-0 min-[640px]:max-[900px]:mr-0"
              />
              <span
                class="dashboard-header-action-label max-[425px]:hidden min-[640px]:max-[900px]:hidden"
                >Manage positions</span
              >
            </BaseButton>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="flex items-center justify-center py-24">
          <div
            class="size-8 rounded-full border-2 border-brand-accent border-t-transparent animate-spin"
          ></div>
        </div>

        <!-- Error State -->
        <div
          v-else-if="error"
          class="p-4 text-xs text-market-danger bg-market-danger/10 border border-market-danger/20 rounded-lg"
        >
          {{ error }}
        </div>

        <!-- Loaded Content Grid -->
        <template v-else>
          <!-- 1. Top Metrics Cards -->
          <DashboardMetricsGrid :metrics="metrics" />

          <!-- 2. Watchlist, Portfolio Allocation & Alerts Row -->
          <div
            class="dashboard-modules-row grid grid-cols-1 gap-6 xl:grid-cols-12 min-[768px]:max-[1024px]:gap-3"
          >
            <div
              class="dashboard-full-width-card dashboard-content-enter"
              style="--dashboard-enter-delay: 420ms"
            >
              <DashboardWatchlist :stocks="watchlist.stocks" :crypto="watchlist.crypto" />
            </div>
            <DashboardPortfolioAllocation
              :allocation="allocation"
              class="dashboard-content-enter xl:col-span-3"
              style="--dashboard-enter-delay: 520ms"
            />
            <DashboardAlerts
              :alerts="alerts"
              class="dashboard-content-enter xl:col-span-3"
              style="--dashboard-enter-delay: 620ms"
            />
          </div>

          <!-- 3. Analysis History Log -->
          <div
            class="dashboard-full-width-card dashboard-content-enter"
            style="--dashboard-enter-delay: 720ms"
          >
            <DashboardHistoryLog :history="history" />
          </div>
        </template>
      </main>
    </div>
  </div>
</template>

<style src="./DashboardView.css"></style>
