<script setup lang="ts">
import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { computed } from 'vue';
import { Doughnut as DoughnutChart } from 'vue-chartjs';
import type { PortfolioAllocationData } from '../../types/dashboard';
import BaseCard from '../BaseCard.vue';

ChartJS.register(ArcElement, Legend, Tooltip);

const props = defineProps<{
  allocation: PortfolioAllocationData;
}>();

const chartSurfaceColor = getComputedStyle(document.documentElement)
  .getPropertyValue('--color-bg-app')
  .trim();

function resolveChartColor(color: string): string {
  const tokenMatch = color.match(/^var\((--[^)]+)\)$/);
  return tokenMatch
    ? getComputedStyle(document.documentElement).getPropertyValue(tokenMatch[1]).trim()
    : color;
}

const chartData = computed<ChartData<'doughnut'>>(() => ({
  labels: props.allocation.items.map((item) => item.label),
  datasets: [
    {
      data: props.allocation.items.map((item) => item.percentage),
      backgroundColor: props.allocation.items.map((item) => resolveChartColor(item.color)),
      borderColor: chartSurfaceColor,
      borderWidth: 3,
      hoverOffset: 8,
      hoverBorderWidth: 3,
      spacing: 2,
    },
  ],
}));

const chartOptions: ChartOptions<'doughnut'> = {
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
          const item = props.allocation.items[context.dataIndex];
          return item ? ` ${item.label}: ${item.percentage}% (${item.amount})` : '';
        },
      },
    },
  },
};
</script>

<template>
  <BaseCard
    variant="standard"
    title="Portfolio allocation"
    subtitle="By asset class"
    class="lg:col-span-3 flex flex-col"
  >
    <template #header-actions>
      <button
        class="inline-flex size-9 shrink-0 items-center justify-center text-brand-secondary transition-colors hover:text-brand-accent"
        aria-label="Portfolio allocation details"
      >
        <svg class="block size-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
          />
        </svg>
      </button>
    </template>

    <p v-if="allocation.items.length === 0" class="py-12 text-center text-xs text-brand-secondary">
      No allocation data is available.
    </p>
    <div v-else>
      <div class="relative mx-auto h-52 w-full max-w-56">
        <DoughnutChart :data="chartData" :options="chartOptions" />
        <div
          class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
        >
          <span class="text-lg font-bold text-brand-primary tracking-tight">
            {{ allocation.totalValue }}
          </span>
          <span class="text-xs text-brand-secondary">Total value</span>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-x-4 gap-y-2.5 pt-4 text-xs">
        <div
          v-for="item in allocation.items"
          :key="item.label"
          class="flex items-center justify-between gap-1"
        >
          <div class="flex min-w-0 items-center gap-1">
            <span
              class="size-2 shrink-0 rounded-full"
              :style="{ backgroundColor: item.color }"
            ></span>
            <span class="min-w-0 break-words text-brand-secondary">{{ item.label }}</span>
          </div>
          <span class="shrink-0 font-semibold text-brand-primary">{{ item.percentage }}%</span>
        </div>
      </div>
    </div>
  </BaseCard>
</template>
