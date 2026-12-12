<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  ArcElement,
  Chart,
  DoughnutController,
  type ActiveElement,
  type ChartEvent,
  type Plugin,
} from 'chart.js';

/**
 * Allocation doughnut on Chart.js: a thick ring of flat segments separated by gaps. The
 * hovered segment grows and the others dim; the centre is a slot that receives the active
 * slice (or null), so each card decides what to show there. Segments draw in on mount.
 */
export interface DonutSlice {
  id: string;
  label: string;
  /** Share of the whole, in percent (the ring normalises, so they need not sum to 100) */
  percent: number;
  /** Any CSS colour, including var(--token) */
  color: string;
}

const props = defineProps<{
  slices: DonutSlice[];
  /** Accessible summary of the chart */
  label: string;
}>();

const active = defineModel<number | null>('active', { default: null });
const emit = defineEmits<{ select: [index: number] }>();

Chart.register(DoughnutController, ArcElement);

const wrapper = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
let chart: Chart<'doughnut'> | null = null;

const DIMMED_ALPHA = 0.32;

/** Canvas cannot read var(--token): let the browser resolve any CSS colour to rgb first. */
function resolveRgb(css: string): [number, number, number] {
  const probe = document.createElement('span');
  probe.style.color = css;
  (wrapper.value ?? document.body).append(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(resolved);
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : [128, 128, 128];
}

function segmentColors(): string[] {
  return props.slices.map((slice, index) => {
    const [r, g, b] = resolveRgb(slice.color);
    const alpha = active.value === null || active.value === index ? 1 : DIMMED_ALPHA;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  });
}

/** Faint ring behind the segments, so a short arc still reads as a donut. */
const trackPlugin: Plugin<'doughnut'> = {
  id: 'allocationTrack',
  beforeDatasetsDraw(instance) {
    const arc = instance.getDatasetMeta(0).data[0] as
      (ArcElement & { x: number; y: number; innerRadius: number; outerRadius: number }) | undefined;
    if (!arc) return;
    const [r, g, b] = resolveRgb('var(--app-color-surface-raised)');
    const { ctx } = instance;
    ctx.save();
    ctx.beginPath();
    ctx.arc(arc.x, arc.y, arc.outerRadius, 0, Math.PI * 2);
    ctx.arc(arc.x, arc.y, arc.innerRadius, 0, Math.PI * 2, true);
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fill('evenodd');
    ctx.restore();
  },
};

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function handleHover(event: ChartEvent, elements: ActiveElement[]) {
  const next = elements[0]?.index ?? null;
  if (next !== active.value) active.value = next;
  const target = event.native?.target as HTMLElement | undefined;
  if (target) target.style.cursor = next === null ? 'default' : 'pointer';
}

function handleClick(_event: ChartEvent, elements: ActiveElement[]) {
  const index = elements[0]?.index;
  if (index !== undefined) emit('select', index);
}

function buildChart() {
  if (!canvas.value) return;
  chart = new Chart(canvas.value, {
    type: 'doughnut',
    plugins: [trackPlugin],
    data: {
      labels: props.slices.map((slice) => slice.label),
      datasets: [
        {
          data: props.slices.map((slice) => Math.max(slice.percent, 0)),
          backgroundColor: segmentColors(),
          borderWidth: 0,
          // Flat ends and a hairline gap between segments
          spacing: props.slices.length > 1 ? 2 : 0,
          borderRadius: 0,
          hoverOffset: 7,
          // Chart.js lightens a hovered segment by default; keep the palette colour instead
          hoverBackgroundColor: segmentColors(),
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      // Room for a hovered segment to grow outwards without being clipped
      layout: { padding: 8 },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      animation: reducedMotion()
        ? false
        : { animateRotate: true, animateScale: false, duration: 700, easing: 'easeOutCubic' },
      transitions: { active: { animation: { duration: 160 } } },
      onHover: handleHover,
      onClick: handleClick,
    },
  });
}

function refreshData() {
  if (!chart) return;
  chart.data.labels = props.slices.map((slice) => slice.label);
  const dataset = chart.data.datasets[0];
  dataset.data = props.slices.map((slice) => Math.max(slice.percent, 0));
  dataset.backgroundColor = segmentColors();
  dataset.hoverBackgroundColor = dataset.backgroundColor;
  (dataset as { spacing?: number }).spacing = props.slices.length > 1 ? 2 : 0;
  chart.update();
}

/** Applies the active index that came from outside (e.g. a hovered legend row). */
function refreshActive() {
  if (!chart) return;
  const dataset = chart.data.datasets[0];
  dataset.backgroundColor = segmentColors();
  dataset.hoverBackgroundColor = dataset.backgroundColor;
  const current = chart.getActiveElements()[0]?.index ?? null;
  if (current !== active.value) {
    chart.setActiveElements(
      active.value === null ? [] : [{ datasetIndex: 0, index: active.value }],
    );
  }
  chart.update();
}

onMounted(buildChart);
onBeforeUnmount(() => {
  chart?.destroy();
  chart = null;
});

watch(() => props.slices, refreshData, { deep: true });
watch(active, refreshActive);

const activeSlice = computed(() =>
  active.value === null ? null : (props.slices[active.value] ?? null),
);
</script>

<template>
  <div ref="wrapper" class="relative aspect-square w-full" role="img" :aria-label="label">
    <canvas
      ref="canvas"
      class="absolute inset-0 size-full"
      aria-hidden="true"
      @mouseleave="active = null"
    />
    <div
      class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center leading-none"
      aria-hidden="true"
    >
      <slot :slice="activeSlice" />
    </div>
  </div>
</template>
