<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip,
  type Plugin,
} from 'chart.js';
import type { PortfolioPosition } from '../../../types/portfolios';
import BaseCard from '../../base/BaseCard.vue';
import TrendValue from '../../ui/TrendValue.vue';
import UiSegmented from '../../ui/UiSegmented.vue';
import PortfolioIcon from '../../icons/PortfolioIcons.vue';
import { resolveCssColor } from '../../../utils/cssColor';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

const props = defineProps<{
  positions: PortfolioPosition[];
}>();

type SortKey = 'return' | 'name';
const sortKey = ref<SortKey>('return');
const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'return', label: 'Return' },
  { value: 'name', label: 'A–Z' },
];

function parseAmount(value: string): number {
  const amount = Number(value.replace(/[^\d.-]/g, ''));
  return Number.isFinite(amount) ? amount : 0;
}

/** Unrealized return of every position: profit or loss divided by its cost. */
const rows = computed(() => {
  const list = props.positions.map((position) => {
    const cost = position.quantity * parseAmount(position.avgPurchasePrice);
    const profit = parseAmount(position.profitLoss);
    return {
      id: position.id,
      ticker: position.ticker,
      name: position.name,
      cost,
      profit,
      value: cost > 0 ? (profit / cost) * 100 : 0,
    };
  });
  return list.sort((a, b) =>
    sortKey.value === 'name' ? a.ticker.localeCompare(b.ticker) : b.value - a.value,
  );
});

/*
 * Horizontal bars on Chart.js: gains grow right of the zero line, losses left of it, the
 * value is printed at the right edge. Colours come from the theme tokens at draw time.
 */
const host = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
let chart: Chart<'bar'> | null = null;

const ROW_HEIGHT = 30;
const chartHeight = computed(() => `${rows.value.length * ROW_HEIGHT + 34}px`);

const css = (token: string, alpha = 1) => {
  const [r, g, b] = resolveCssColor(token, host.value);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};
const fmt = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;

function barColors(): string[] {
  return rows.value.map((row) =>
    row.value < 0 ? css('var(--color-market-loss)') : css('var(--color-market-gain)'),
  );
}

/** Return printed at the right edge of every row, in the colour of its bar. */
const valueLabels: Plugin<'bar'> = {
  id: 'returnValueLabels',
  afterDatasetsDraw(instance) {
    const { ctx, chartArea, width } = instance;
    const meta = instance.getDatasetMeta(0);
    ctx.save();
    ctx.font = '600 12px ' + getComputedStyle(instance.canvas).fontFamily;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    meta.data.forEach((bar, index) => {
      const row = rows.value[index];
      if (!row || chartArea.top === undefined) return;
      ctx.fillStyle =
        row.value < 0 ? css('var(--color-market-loss)') : css('var(--color-market-gain)');
      ctx.fillText(fmt(row.value), width - 2, bar.y);
    });
    ctx.restore();
  },
};

function buildChart() {
  if (!canvas.value) return;
  const grid = css('var(--color-brand-border)', 0.7);
  const zero = css('var(--color-brand-border-light)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  chart = new Chart(canvas.value, {
    type: 'bar',
    plugins: [valueLabels],
    data: {
      labels: rows.value.map((row) => row.ticker),
      datasets: [
        {
          data: rows.value.map((row) => row.value),
          backgroundColor: barColors(),
          borderRadius: 4,
          borderSkipped: false,
          maxBarThickness: 12,
          categoryPercentage: 0.75,
          barPercentage: 0.9,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: reduced ? false : { duration: 700, easing: 'easeOutCubic' },
      layout: { padding: { right: 56, top: 2 } },
      scales: {
        x: {
          border: { display: false },
          grid: { color: (ctx) => (ctx.tick.value === 0 ? zero : grid), lineWidth: 1 },
          ticks: {
            color: css('var(--color-brand-muted-2)'),
            font: { size: 11 },
            maxTicksLimit: 5,
            callback: (value) => `${value}%`,
          },
        },
        y: {
          border: { display: false },
          grid: { display: false },
          ticks: {
            color: css('var(--color-brand-primary)'),
            font: { size: 12, weight: 600 },
            padding: 6,
          },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: css('var(--app-color-surface-raised)'),
          borderColor: css('var(--color-brand-border-light)'),
          borderWidth: 1,
          titleColor: css('var(--color-brand-primary)'),
          bodyColor: css('var(--color-brand-secondary)'),
          padding: 10,
          displayColors: false,
          callbacks: {
            title: (items) => rows.value[items[0].dataIndex]?.name ?? '',
            label: (item) => {
              const row = rows.value[item.dataIndex];
              return row
                ? `Return ${fmt(row.value)}  ·  P/L ${row.profit.toLocaleString('en-US')}`
                : '';
            },
          },
        },
      },
    },
  });
}

function refreshChart() {
  if (!chart) return;
  chart.data.labels = rows.value.map((row) => row.ticker);
  const dataset = chart.data.datasets[0];
  dataset.data = rows.value.map((row) => row.value);
  dataset.backgroundColor = barColors();
  chart.update();
}

onMounted(buildChart);
onBeforeUnmount(() => {
  chart?.destroy();
  chart = null;
});
watch(rows, refreshChart);

const summary = computed(() => {
  if (!rows.value.length) return null;
  const byValue = [...rows.value].sort((a, b) => b.value - a.value);
  const cost = rows.value.reduce((sum, row) => sum + row.cost, 0);
  const profit = rows.value.reduce((sum, row) => sum + row.profit, 0);
  return {
    best: byValue[0],
    worst: byValue[byValue.length - 1],
    total: cost > 0 ? (profit / cost) * 100 : 0,
  };
});

const ariaSummary = computed(
  () =>
    `Unrealized return by asset: ${rows.value.map((row) => `${row.ticker} ${row.value.toFixed(1)}%`).join(', ')}`,
);
</script>

<template>
  <BaseCard
    flush
    title="Position returns"
    subtitle="Unrealized return by asset"
    class="flex flex-col"
  >
    <template #icon>
      <PortfolioIcon name="bars" size="md" />
    </template>
    <template v-if="positions.length > 1" #header-actions>
      <UiSegmented v-model="sortKey" :options="sortOptions" label="Sort returns" mode="radio" />
    </template>

    <template v-if="positions.length">
      <div
        ref="host"
        class="relative px-4 py-3 md:px-5"
        :style="{ height: chartHeight }"
        role="img"
        :aria-label="ariaSummary"
      >
        <canvas ref="canvas" aria-hidden="true" />
      </div>

      <!-- Figures for the whole portfolio -->
      <dl
        v-if="summary"
        class="mt-auto grid grid-cols-2 border-t border-brand-border @sm:flex @sm:divide-x @sm:divide-brand-border"
      >
        <div class="min-w-0 flex-1 border-r border-brand-border px-4 py-3.5 @sm:border-r-0 md:px-5">
          <dt class="text-xs text-brand-secondary">Best</dt>
          <dd class="mt-0.5 flex flex-wrap items-baseline gap-x-2 font-mono text-sm font-semibold">
            <span class="shrink-0 text-brand-primary">{{ summary.best.ticker }}</span>
            <TrendValue :value="summary.best.value" :decimals="1" class="text-xs" />
          </dd>
        </div>
        <div class="min-w-0 flex-1 px-4 py-3.5 md:px-5">
          <dt class="text-xs text-brand-secondary">Weakest</dt>
          <dd class="mt-0.5 flex flex-wrap items-baseline gap-x-2 font-mono text-sm font-semibold">
            <span class="shrink-0 text-brand-primary">{{ summary.worst.ticker }}</span>
            <TrendValue :value="summary.worst.value" :decimals="1" class="text-xs" />
          </dd>
        </div>
        <div
          class="col-span-2 min-w-0 flex-1 border-t border-brand-border px-4 py-3.5 @sm:col-span-1 @sm:border-t-0 md:px-5"
        >
          <dt class="text-xs text-brand-secondary">Portfolio return</dt>
          <dd class="mt-0.5 font-mono text-sm font-semibold">
            <TrendValue :value="summary.total" :decimals="1" />
          </dd>
        </div>
      </dl>
    </template>
    <p v-else class="px-4 py-16 text-center text-sm text-brand-secondary">
      No return data available yet.
    </p>
  </BaseCard>
</template>
