<script setup lang="ts">
import { ref } from 'vue';
import type { MetricCardData } from '../../types/dashboard';
import { getTrendColorClass, calculateCircleOffset } from '../../utils/riskStyle';
import BaseCard from '../BaseCard.vue';

defineProps<{
  metrics: MetricCardData[];
}>();

const activeChartPoints = ref<Record<number, number | null>>({});

function getChartPoints(data: number[]) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  return data.map((value, index) => {
    const previousValue = data[index - 1];
    const change = previousValue === undefined ? null : value - previousValue;

    return {
      index,
      value,
      x: data.length === 1 ? 100 : (index / (data.length - 1)) * 200,
      y: 40 - ((value - min) / range) * 40,
      change,
      percentageChange:
        previousValue === undefined || previousValue === 0 || change === null
          ? null
          : (change / Math.abs(previousValue)) * 100,
    };
  });
}

function getLineLength(data: number[]): number {
  const points = getChartPoints(data);
  const length = points.slice(1).reduce((total, point, index) => {
    const previousPoint = points[index];
    return total + Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y);
  }, 0);

  return Math.max(length, 1);
}

function formatValue(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value);
}

function formatSignedValue(value: number): string {
  return `${value > 0 ? '+' : ''}${formatValue(value)}`;
}

function getPointLabel(point: ReturnType<typeof getChartPoints>[number]): string {
  if (point.change === null) {
    return `Point ${point.index + 1}: ${formatValue(point.value)}, starting value`;
  }

  const change = formatSignedValue(point.change);
  const percentageChange =
    point.percentageChange === null ? '' : `, ${formatSignedValue(point.percentageChange)}%`;

  return `Point ${point.index + 1}: ${formatValue(point.value)}, change ${change}${percentageChange}`;
}

function getPointChangeLabel(point: ReturnType<typeof getChartPoints>[number]): string {
  if (point.change === null) return 'Starting value';

  const change = formatSignedValue(point.change);
  const percentageChange =
    point.percentageChange === null ? '' : ` (${formatSignedValue(point.percentageChange)}%)`;

  return `${change}${percentageChange}`;
}

function getTooltipTransform(point: ReturnType<typeof getChartPoints>[number]): string {
  const x = Math.min(Math.max(point.x - 72, 0), 56);
  const y = point.y >= 34 ? point.y - 36 : 2;
  return `translate(${x}, ${y})`;
}

function handleChartKeydown(event: KeyboardEvent, metricIndex: number, pointCount: number) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const currentPoint = activeChartPoints.value[metricIndex] ?? 0;
  const direction = event.key === 'ArrowRight' ? 1 : -1;
  activeChartPoints.value[metricIndex] = Math.max(
    0,
    Math.min(currentPoint + direction, pointCount - 1),
  );
}

function handleChartPointerup(event: PointerEvent, metricIndex: number, pointCount: number) {
  const bounds =
    event.currentTarget instanceof SVGElement ? event.currentTarget.getBoundingClientRect() : null;
  if (!bounds || pointCount < 2) {
    activeChartPoints.value[metricIndex] = 0;
    return;
  }

  const pointPosition = (event.clientX - bounds.left) / bounds.width;
  activeChartPoints.value[metricIndex] = Math.max(
    0,
    Math.min(Math.round(pointPosition * (pointCount - 1)), pointCount - 1),
  );
}
</script>

<template>
  <div class="metric-grid grid min-w-0 max-[319px]:grid-cols-1 grid-cols-2 gap-4 xl:grid-cols-4">
    <BaseCard
      v-for="(metric, index) in metrics"
      :key="index"
      variant="standard"
      class="metric-card min-w-0 p-4 space-y-3 flex flex-col"
      :class="{ 'metric-card--line-chart': metric.chartType === 'line' }"
      :style="{ '--metric-index': index }"
    >
      <div>
        <!-- Card Header -->
        <div class="text-xs text-brand-secondary">
          <span class="metric-title">{{ metric.title }}</span>
        </div>

        <!-- Risk Score Card Layout (Added justify-between for proper spacing) -->
        <div
          v-if="metric.riskLevel"
          class="metric-risk-layout mt-3 flex items-center justify-between"
        >
          <div>
            <div class="metric-risk-label text-[11px] font-medium text-white">Risk evaluation</div>
            <div class="text-[9px] text-brand-secondary mt-0.5">Score out of 100</div>
          </div>
          <!-- Circular Gauge shifted to the right with space -->
          <div class="metric-risk-gauge relative size-20 flex items-center justify-center shrink-0">
            <svg class="size-full -rotate-90" viewBox="0 0 36 36">
              <path
                class="text-brand-border-light"
                stroke-width="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                class="metric-gauge text-market-warning"
                :stroke-dasharray="`100, 100`"
                :style="{ '--risk-offset': calculateCircleOffset(metric.value) }"
                stroke-width="3.5"
                stroke-linecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span class="absolute text-[20px] font-bold text-white">{{
              metric.value.split('/')[0]
            }}</span>
          </div>
        </div>

        <!-- Standard Metric Value and Change Layout (For other cards) -->
        <div v-else class="mt-2 flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
          <span class="metric-value min-w-0 text-2xl font-bold text-white break-words">{{
            metric.value
          }}</span>

          <!-- Dynamic trend color based on utility function -->
          <span
            v-if="metric.change"
            class="metric-change text-xs font-medium"
            :class="getTrendColorClass(metric.change, metric.isPositive)"
          >
            {{ metric.change }}
          </span>
        </div>

        <!-- Subtitle / Details -->
        <p class="metric-subtitle text-[10px] text-brand-secondary mt-1">{{ metric.subtitle }}</p>
      </div>

      <!-- Dynamic Line & Bar Charts Rendered from Mocks -->
      <div
        v-if="metric.chartData && metric.chartData.length > 0"
        class="metric-chart-container pt-2"
      >
        <!-- Line Chart (Overall portfolio value & Max drawdown) -->
        <svg
          v-if="metric.chartType === 'line'"
          role="img"
          tabindex="0"
          :aria-label="
            activeChartPoints[index] === undefined
              ? `${metric.title} trend chart. Use the arrow keys or tap to inspect data points.`
              : `${metric.title} trend chart. ${getPointLabel(getChartPoints(metric.chartData)[activeChartPoints[index] ?? 0])}`
          "
          viewBox="0 0 200 40"
          class="metric-line-chart metric-chart-line h-11 w-full overflow-visible"
          @mouseleave="activeChartPoints[index] = null"
          @focus="activeChartPoints[index] ??= 0"
          @blur="activeChartPoints[index] = null"
          @keydown="handleChartKeydown($event, index, metric.chartData.length)"
          @pointerup="handleChartPointerup($event, index, metric.chartData.length)"
        >
          <polyline
            class="metric-line"
            fill="none"
            stroke="var(--color-focus)"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            :style="{ '--line-length': getLineLength(metric.chartData) }"
            :points="
              getChartPoints(metric.chartData)
                .map((point) => `${point.x},${point.y}`)
                .join(' ')
            "
          />
          <g v-for="point in getChartPoints(metric.chartData)" :key="point.index">
            <circle
              class="metric-line-point"
              :cx="point.x"
              :cy="point.y"
              r="6"
              fill="transparent"
              stroke="transparent"
              stroke-width="2"
              @mouseenter="activeChartPoints[index] = point.index"
            >
              <title>{{ getPointLabel(point) }}</title>
            </circle>
            <circle
              v-if="activeChartPoints[index] === point.index"
              :cx="point.x"
              :cy="point.y"
              r="2.5"
              fill="var(--color-focus)"
              pointer-events="none"
            />
            <g
              v-if="activeChartPoints[index] === point.index"
              class="metric-line-tooltip"
              aria-hidden="true"
              :transform="getTooltipTransform(point)"
            >
              <rect width="144" height="34" rx="5" />
              <text x="8" y="22">{{ getPointChangeLabel(point) }}</text>
            </g>
          </g>
        </svg>

        <!-- Bar Chart (Annualized volatility) -->
        <div
          v-else-if="metric.chartType === 'bars'"
          class="metric-chart-bars flex items-end gap-1 h-10 w-full pt-2"
        >
          <div
            v-for="(val, vIdx) in metric.chartData"
            :key="vIdx"
            class="metric-bar flex-1 bg-brand-border hover:bg-brand-accent rounded-t transition-colors"
            :style="{ height: `${val}%`, '--bar-index': vIdx }"
          ></div>
        </div>
      </div>
    </BaseCard>
  </div>
</template>
