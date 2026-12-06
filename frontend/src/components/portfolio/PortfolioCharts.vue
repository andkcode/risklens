<script setup lang="ts">
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { Bar, Doughnut } from 'vue-chartjs';
import { computed } from 'vue';
import type { PortfolioPosition } from '../../types/portfolios';
import BaseCard from '../BaseCard.vue';
import { formatPercentage } from '../../utils/formatPercentage';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const props = defineProps<{
  positions: PortfolioPosition[];
}>();

const getThemeColor = (token: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(token).trim();
const chartSurfaceColor = getThemeColor('--color-bg-app');
const chartTextColor = getThemeColor('--color-text-secondary');
const chartGridColor = getThemeColor('--color-chart-grid');
const returnsColor = getThemeColor('--color-focus');
const allocationColors = [
  '--color-focus',
  '--app-color-data-violet',
  '--color-state-success',
  '--color-state-warning',
  '--color-state-danger',
  '--app-color-data-cyan',
].map(getThemeColor);

function parseAmount(value: string): number {
  const amount = Number(value.replace(/[^\d.-]/g, ''));
  return Number.isFinite(amount) ? amount : 0;
}

const allocationLegend = computed(() =>
  props.positions.map((position, index) => ({
    ...position,
    color: allocationColors[index % allocationColors.length],
  })),
);

const allocationData = computed<ChartData<'doughnut'>>(() => ({
  labels: allocationLegend.value.map((position) => position.ticker),
  datasets: [
    {
      data: allocationLegend.value.map((position) => parseAmount(position.currentMarketValue)),
      backgroundColor: allocationLegend.value.map((position) => position.color),
      borderColor: chartSurfaceColor,
      borderWidth: 3,
      hoverOffset: 8,
      hoverBorderWidth: 3,
      spacing: 2,
    },
  ],
}));

const returnsData = computed<ChartData<'bar'>>(() => ({
  labels: props.positions.map((position) => position.ticker),
  datasets: [
    {
      label: 'Return',
      data: props.positions.map((position) => {
        const cost = position.quantity * parseAmount(position.avgPurchasePrice);
        const profitLoss = parseAmount(position.profitLoss);
        return cost > 0 ? Number(((profitLoss / cost) * 100).toFixed(2)) : 0;
      }),
      backgroundColor: returnsColor,
      borderRadius: 4,
    },
  ],
}));

const allocationOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '72%',
  animation: {
    delay: 520,
    duration: 700,
    easing: 'easeOutQuart',
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (context) => {
          const position = allocationLegend.value[context.dataIndex];
          return position
            ? ` ${position.ticker}: ${formatPercentage(position.allocationPercent)}% (${position.currentMarketValue})`
            : '';
        },
      },
    },
  },
};

const returnsOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  animation: {
    delay: 520,
    duration: 700,
    easing: 'easeOutQuart',
  },
  plugins: { legend: { display: false } },
  scales: {
    x: { ticks: { color: chartTextColor }, grid: { display: false } },
    y: {
      beginAtZero: true,
      ticks: { color: chartTextColor, callback: (value) => `${value}%` },
      grid: { color: chartGridColor },
    },
  },
};
</script>

<template>
  <div class="portfolio-charts-grid grid min-w-0 grid-cols-1 gap-4 sm:gap-5">
    <BaseCard
      variant="standard"
      title="Position allocation"
      subtitle="By current market value"
      class="dashboard-item-enter"
      style="--dashboard-item-index: 0"
    >
      <div v-if="positions.length">
        <div class="h-52 sm:h-56">
          <Doughnut :data="allocationData" :options="allocationOptions" />
        </div>
        <div class="grid grid-cols-2 gap-x-3 gap-y-2.5 pt-4 text-xs sm:gap-x-4">
          <div
            v-for="(position, index) in allocationLegend"
            :key="position.id"
            class="dashboard-item-enter flex items-center justify-between gap-2"
            :style="{ '--dashboard-item-index': Math.min(index, 8) }"
          >
            <div class="flex min-w-0 items-center gap-2">
              <span
                class="size-2 shrink-0 rounded-full"
                :style="{ backgroundColor: position.color }"
              ></span>
              <span class="truncate text-brand-secondary">{{ position.ticker }}</span>
            </div>
            <span class="shrink-0 font-semibold text-brand-primary">
              {{ formatPercentage(position.allocationPercent) }}%
            </span>
          </div>
        </div>
      </div>
      <p v-else class="py-16 text-center text-xs text-brand-secondary">
        Add positions to see allocation.
      </p>
    </BaseCard>
    <BaseCard
      variant="standard"
      title="Position returns"
      subtitle="Unrealized return by asset"
      class="portfolio-returns-card dashboard-item-enter"
      style="--dashboard-item-index: 1"
    >
      <div v-if="positions.length" class="portfolio-returns-chart">
        <Bar :data="returnsData" :options="returnsOptions" />
      </div>
      <p v-else class="py-16 text-center text-xs text-brand-secondary">
        No return data available yet.
      </p>
    </BaseCard>
  </div>
</template>

<style src="./PortfolioCharts.css"></style>
