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

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const props = defineProps<{
  positions: PortfolioPosition[];
}>();

function parseAmount(value: string): number {
  const amount = Number(value.replace(/[^\d.-]/g, ''));
  return Number.isFinite(amount) ? amount : 0;
}

const allocationData = computed<ChartData<'doughnut'>>(() => ({
  labels: props.positions.map((position) => position.ticker),
  datasets: [
    {
      data: props.positions.map((position) => parseAmount(position.currentMarketValue)),
      backgroundColor: ['#4386f5', '#a78bfa', '#43d6a0', '#f59e0b', '#f87171', '#22d3ee'],
      borderColor: '#0c1014',
      borderWidth: 3,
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
      backgroundColor: props.positions.map((position) =>
        position.isPositive ? 'rgba(67, 214, 160, 0.75)' : 'rgba(248, 113, 113, 0.75)',
      ),
      borderRadius: 4,
    },
  ],
}));

const allocationOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom', labels: { color: '#aeb6c0', padding: 16 } },
  },
};

const returnsOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { ticks: { color: '#aeb6c0' }, grid: { display: false } },
    y: {
      beginAtZero: true,
      ticks: { color: '#aeb6c0', callback: (value) => `${value}%` },
      grid: { color: 'rgba(113, 125, 138, 0.18)' },
    },
  },
};
</script>

<template>
  <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
    <BaseCard variant="standard" title="Position allocation" subtitle="By current market value">
      <div v-if="positions.length" class="h-72">
        <Doughnut :data="allocationData" :options="allocationOptions" />
      </div>
      <p v-else class="py-16 text-center text-xs text-brand-secondary">
        Add positions to see allocation.
      </p>
    </BaseCard>
    <BaseCard variant="standard" title="Position returns" subtitle="Unrealized return by asset">
      <div v-if="positions.length" class="h-72">
        <Bar :data="returnsData" :options="returnsOptions" />
      </div>
      <p v-else class="py-16 text-center text-xs text-brand-secondary">
        No return data available yet.
      </p>
    </BaseCard>
  </div>
</template>
