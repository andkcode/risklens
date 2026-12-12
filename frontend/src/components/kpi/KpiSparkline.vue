<script setup lang="ts">
import { computed, ref, useId } from 'vue';

/**
 * Edge-to-edge area sparkline in the card tone: a thin line, a faint fill, a dashed line at the
 * starting value and a breathing dot on the latest point. Pointer hover or arrow keys reveal a
 * point with its value. Strokes stay crisp via non-scaling-stroke.
 */
const props = withDefaults(
  defineProps<{
    data: number[];
    /** Accessible description, e.g. "Portfolio value, last 10 periods" */
    label: string;
    /** Formats a value for the tooltip */
    format?: (value: number) => string;
  }>(),
  { format: (value: number) => new Intl.NumberFormat('en-US').format(value) },
);

const W = 200;
const H = 80;
const PAD_Y = 10;
/** Keeps the end dot inside the card when the chart bleeds to the edges */
const PAD_END = 10;
const gradientId = `kpi-area-${useId()}`;

const points = computed(() => {
  const data = props.data;
  if (!data.length) return [];
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  return data.map((value, index) => ({
    value,
    x: data.length === 1 ? (W - PAD_END) / 2 : (index / (data.length - 1)) * (W - PAD_END),
    y: PAD_Y + (1 - (value - min) / range) * (H - PAD_Y * 2),
  }));
});

const linePath = computed(() =>
  points.value.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' '),
);
const areaPath = computed(() => {
  const last = points.value[points.value.length - 1];
  return last ? `${linePath.value} L${last.x.toFixed(2)},${H} L0,${H} Z` : '';
});

const active = ref<number | null>(null);
const activePoint = computed(() => (active.value === null ? null : points.value[active.value]));
const firstPoint = computed(() => points.value[0]);
const lastPoint = computed(() => points.value[points.value.length - 1]);

const summary = computed(() => {
  const data = props.data;
  if (!data.length) return `${props.label}: no data`;
  return `${props.label}: from ${props.format(data[0])} to ${props.format(data[data.length - 1])}`;
});

function onPointerMove(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const count = points.value.length;
  if (count < 2 || rect.width === 0) return;
  // Map the pointer to the plotted range, which stops short of the right edge by PAD_END
  const ratio = Math.min(
    Math.max(((event.clientX - rect.left) / rect.width) * (W / (W - PAD_END)), 0),
    1,
  );
  active.value = Math.round(ratio * (count - 1));
}

function onKeydown(event: KeyboardEvent) {
  const count = points.value.length;
  if (!count) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const current = active.value ?? count - 1;
    active.value = Math.min(Math.max(current + step, 0), count - 1);
  } else if (event.key === 'Escape') {
    active.value = null;
  }
}
</script>

<template>
  <div
    class="relative h-12 outline-none @min-[12rem]:h-20 focus-visible:ring-2 focus-visible:ring-brand-focus focus-visible:ring-inset"
    role="img"
    :aria-label="summary"
    tabindex="0"
    @pointermove="onPointerMove"
    @pointerleave="active = null"
    @focus="active = points.length - 1"
    @blur="active = null"
    @keydown="onKeydown"
  >
    <svg
      :viewBox="`0 0 ${W} ${H}`"
      preserveAspectRatio="none"
      class="kpi-line-wipe size-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" class="kpi-area-fill-start" />
          <stop offset="100%" class="kpi-area-fill-end" />
        </linearGradient>
      </defs>
      <!-- Starting value: the reference every move is read against -->
      <line
        v-if="firstPoint && points.length > 1"
        x1="0"
        :x2="W"
        :y1="firstPoint.y"
        :y2="firstPoint.y"
        class="stroke-brand-border-light"
        stroke-width="1"
        stroke-dasharray="2 4"
        stroke-opacity="0.7"
        vector-effect="non-scaling-stroke"
      />
      <path :d="areaPath" :fill="`url(#${gradientId})`" />
      <path
        :d="linePath"
        fill="none"
        class="kpi-tone-text"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linejoin="round"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
      />
      <line
        v-if="activePoint"
        :x1="activePoint.x"
        :x2="activePoint.x"
        y1="0"
        :y2="H"
        class="stroke-brand-border-light"
        stroke-width="1"
        vector-effect="non-scaling-stroke"
      />
    </svg>

    <!-- Point markers are HTML so they stay round regardless of the SVG stretch -->
    <span
      v-if="lastPoint && !activePoint"
      class="kpi-line-end absolute size-2 -translate-x-1/2 -translate-y-1/2"
      :style="{ left: `${(lastPoint.x / W) * 100}%`, top: `${(lastPoint.y / H) * 100}%` }"
      aria-hidden="true"
    >
      <span class="kpi-pulse absolute inset-0 rounded-full" />
      <span
        class="kpi-tone-text absolute inset-0 rounded-full bg-current ring-2 ring-brand-surface"
      />
    </span>
    <template v-if="activePoint">
      <span
        class="kpi-tone-text absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current ring-2 ring-brand-surface"
        :style="{ left: `${(activePoint.x / W) * 100}%`, top: `${(activePoint.y / H) * 100}%` }"
        aria-hidden="true"
      />
      <span
        class="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full rounded-md border border-brand-border bg-brand-surface-raised px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap tabular-nums text-brand-primary shadow-card"
        :style="{ left: `clamp(2rem, ${(activePoint.x / W) * 100}%, calc(100% - 2rem))` }"
        aria-live="polite"
      >
        {{ format(activePoint.value) }}
      </span>
    </template>
  </div>
</template>
