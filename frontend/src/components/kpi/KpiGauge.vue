<script setup lang="ts">
import { computed } from 'vue';
import { useCountUp } from './useCountUp';
import { RISK_LEVEL_BOUNDS } from './kpiTone';

/**
 * Risk score as a half-circle gauge. The arc is split into Low / Medium / High sections sized
 * by their score range; the part reached by the score is solid in the section's colour, the
 * rest stays a faint tint. A needle points at the score and the number sits under the hub.
 * Zone thresholds match the app's risk levels (< 30 Low, < 70 Medium, else High).
 * The needle sweeps from the left while the number counts up.
 */
const props = withDefaults(
  defineProps<{
    value: number;
    max?: number;
    label: string;
    /** Text next to the number, e.g. "of 100" */
    caption?: string;
    /** Upper bounds of the Low and Medium zones */
    thresholds?: readonly [number, number];
  }>(),
  { max: 100, caption: undefined, thresholds: () => [...RISK_LEVEL_BOUNDS] },
);

const CX = 50;
const CY = 50;
const R = 41;
const STROKE = 7;
const GAP = 2.5; // degrees between sections

const target = computed(() => Math.min(Math.max(props.value, 0), props.max));
const animated = useCountUp(target, { duration: 1100, delay: 300 });

/** Score to angle in degrees: 180 (left end) down to 0 (right end). */
const toAngle = (v: number) => 180 - (v / props.max) * 180;
const point = (angle: number, radius = R) => {
  const rad = (angle * Math.PI) / 180;
  return { x: CX + radius * Math.cos(rad), y: CY - radius * Math.sin(rad) };
};
/** Arc between two angles, drawn left to right over the top. */
const arc = (from: number, to: number) => {
  if (from - to <= 0.05) return '';
  const a = point(from);
  const b = point(to);
  return `M${a.x.toFixed(2)},${a.y.toFixed(2)} A${R},${R} 0 0 1 ${b.x.toFixed(2)},${b.y.toFixed(2)}`;
};

const zones = computed(() => {
  const [low, medium] = props.thresholds;
  const defs = [
    { name: 'Low', from: 0, to: low, color: 'var(--app-color-risk-low)' },
    { name: 'Medium', from: low, to: medium, color: 'var(--app-color-risk-medium)' },
    { name: 'High', from: medium, to: props.max, color: 'var(--app-color-risk-high)' },
  ];
  return defs.map((zone) => {
    const start = toAngle(zone.from) - GAP / 2;
    const end = toAngle(zone.to) + GAP / 2;
    const reached = Math.max(end, Math.min(start, toAngle(animated.value)));
    return { ...zone, track: arc(start, end), fill: arc(start, reached) };
  });
});

const activeZone = computed(
  () => zones.value.find((z) => target.value < z.to) ?? zones.value[zones.value.length - 1],
);

const needle = computed(() => point(toAngle(animated.value), R - STROKE / 2 - 3));
</script>

<template>
  <div
    class="mx-auto flex w-full max-w-40 flex-col items-center @min-[12rem]:max-w-56"
    role="img"
    :aria-label="`${label}: ${value} of ${max}, ${activeZone.name} zone`"
  >
    <svg viewBox="0 0 100 56" class="w-full overflow-visible" aria-hidden="true">
      <path
        v-for="zone in zones"
        :key="`track-${zone.name}`"
        :d="zone.track"
        :stroke="zone.color"
        stroke-opacity="0.16"
        :stroke-width="STROKE"
        stroke-linecap="butt"
        fill="none"
      />
      <path
        v-for="zone in zones"
        :key="`fill-${zone.name}`"
        :d="zone.fill"
        :stroke="zone.color"
        :stroke-width="STROKE"
        stroke-linecap="butt"
        fill="none"
      />
      <line
        :x1="CX"
        :y1="CY"
        :x2="needle.x"
        :y2="needle.y"
        class="stroke-brand-primary"
        stroke-width="2.2"
        stroke-linecap="round"
      />
      <circle :cx="CX" :cy="CY" r="4" class="fill-brand-primary" />
      <circle :cx="CX" :cy="CY" r="1.6" style="fill: var(--color-bg-surface)" />
    </svg>

    <div class="-mt-1 flex w-full items-end justify-between gap-2 leading-none">
      <span class="w-6 font-mono text-[10px] text-brand-muted-2 tabular-nums" aria-hidden="true">
        0
      </span>
      <div class="flex flex-col items-center">
        <span
          class="font-mono text-3xl font-semibold tracking-tight tabular-nums text-brand-primary @min-[12rem]:text-4xl"
        >
          {{ Math.round(animated) }}
        </span>
        <span v-if="caption" class="mt-1 text-[10px] text-brand-secondary @min-[12rem]:text-xs">
          {{ caption }}
        </span>
      </div>
      <span
        class="w-6 text-right font-mono text-[10px] text-brand-muted-2 tabular-nums"
        aria-hidden="true"
      >
        {{ max }}
      </span>
    </div>
  </div>
</template>
