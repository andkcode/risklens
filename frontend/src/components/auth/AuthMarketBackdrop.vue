<script setup lang="ts">
/**
 * Decorative market chart that fills the whole page behind the auth screens: daily candles with
 * two moving averages, volume, price and date axes, high/low markers and a last-price tag.
 * The series comes from a fixed seed, so it looks the same on every visit. Purely visual,
 * nothing here is real data.
 */
const W = 1600;
const H = 900;
const AXIS = 66; // room for price labels on the right
const COUNT = 150;
const PRICE_TOP = 300;
const PRICE_BOTTOM = 735;
const VOLUME_TOP = 765;
const VOLUME_BOTTOM = 848;
const TIME_Y = 876;

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Bar {
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
}

// Random walk with a steady drift and volatility that clusters, like real prices
const random = seeded(11);
const gauss = () => (random() + random() + random() + random() - 2) * 1.73;
const bars: Bar[] = [];
let price = 100;
let volatility = 0.011;
for (let i = 0; i < COUNT; i += 1) {
  volatility = Math.min(
    0.024,
    Math.max(0.005, volatility * 0.9 + 0.001 + Math.abs(gauss()) * 0.0015),
  );
  const open = price * (1 + gauss() * 0.0012);
  const close = open * (1 + 0.0042 + gauss() * volatility);
  const body = Math.abs(close - open);
  const reach = body * 0.55 + price * volatility * 0.32;
  const high = Math.max(open, close) + random() * reach;
  const low = Math.min(open, close) - random() * reach;
  const volume = (0.35 + random() * 0.4) * (0.65 + (volatility / 0.024) * 0.9);
  bars.push({ open, close, high, low, volume });
  price = close;
}

const plotW = W - AXIS;
const step = plotW / COUNT;
const cx = (i: number) => i * step + step / 2;

const lo = Math.min(...bars.map((b) => b.low));
const hi = Math.max(...bars.map((b) => b.high));
const pad = (hi - lo) * 0.07;
const span = hi - lo + pad * 2;
const y = (v: number) => PRICE_TOP + ((hi + pad - v) / span) * (PRICE_BOTTOM - PRICE_TOP);

const candles = bars.map((b, i) => ({
  x: cx(i),
  up: b.close >= b.open,
  top: y(Math.max(b.open, b.close)),
  height: Math.max(1.2, Math.abs(y(b.open) - y(b.close))),
  wickTop: y(b.high),
  wickBottom: y(b.low),
}));

const maxVolume = Math.max(...bars.map((b) => b.volume));
const volumes = bars.map((b, i) => {
  const height = (b.volume / maxVolume) * (VOLUME_BOTTOM - VOLUME_TOP);
  return { x: cx(i), y: VOLUME_BOTTOM - height, height, up: b.close >= b.open };
});

function average(window: number) {
  const points: string[] = [];
  for (let i = window - 1; i < COUNT; i += 1) {
    const mean = bars.slice(i - window + 1, i + 1).reduce((s, b) => s + b.close, 0) / window;
    points.push(`${cx(i).toFixed(1)} ${y(mean).toFixed(1)}`);
  }
  return points;
}
const ma20 = average(20);
const ma50 = average(50);
const ma20Path = `M${ma20.join(' L')}`;
const ma20Area = `${ma20Path} L${cx(COUNT - 1).toFixed(1)} ${PRICE_BOTTOM} L${cx(19).toFixed(1)} ${PRICE_BOTTOM} Z`;
const ma50Path = `M${ma50.join(' L')}`;

const ticks = Array.from({ length: 7 }, (_, i) => {
  const value = hi + pad - (span * (i + 0.5)) / 7;
  return { y: y(value), label: value.toFixed(0) };
});

// Date axis: one label a month (about 21 trading days), the grid follows the same spacing
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dates = Array.from({ length: Math.floor(COUNT / 21) }, (_, i) => ({
  x: cx(i * 21 + 10),
  label: months[i % 12],
}));

// Highest and lowest candle get a small marker with their price
const highIndex = bars.reduce((best, b, i) => (b.high > bars[best].high ? i : best), 0);
const lowIndex = bars.reduce((best, b, i) => (b.low < bars[best].low ? i : best), 0);
const highMark = {
  x: cx(highIndex),
  y: y(bars[highIndex].high),
  label: bars[highIndex].high.toFixed(2),
};
const lowMark = { x: cx(lowIndex), y: y(bars[lowIndex].low), label: bars[lowIndex].low.toFixed(2) };

const last = bars[bars.length - 1];
const lastY = y(last.close);
const lastUp = last.close >= last.open;
const lastLabel = last.close.toFixed(2);
const gain = 'var(--color-market-gain)';
const loss = 'var(--color-market-loss)';
const mono = 'var(--font-mono, ui-monospace, monospace)';
</script>

<template>
  <svg
    class="auth-market pointer-events-none fixed inset-0 size-full"
    :viewBox="`0 0 ${W} ${H}`"
    preserveAspectRatio="xMaxYMax slice"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="auth-area" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--color-brand-accent)" stop-opacity="0.16" />
        <stop offset="1" stop-color="var(--color-brand-accent)" stop-opacity="0" />
      </linearGradient>
    </defs>

    <!-- Grid: price levels and month boundaries -->
    <g stroke="var(--color-brand-border)">
      <line
        v-for="t in ticks"
        :key="t.label"
        x1="0"
        :x2="plotW"
        :y1="t.y"
        :y2="t.y"
        stroke-dasharray="2 8"
      />
      <line
        v-for="d in dates"
        :key="d.label + d.x"
        :x1="d.x"
        :x2="d.x"
        :y1="PRICE_TOP - 20"
        :y2="VOLUME_BOTTOM"
        stroke-dasharray="2 10"
      />
      <line x1="0" :x2="W" :y1="VOLUME_BOTTOM + 8" :y2="VOLUME_BOTTOM + 8" />
      <line :x1="plotW" :x2="plotW" :y1="PRICE_TOP - 20" :y2="VOLUME_BOTTOM + 8" />
    </g>

    <!-- Axis labels -->
    <g fill="var(--color-brand-secondary)" font-size="12" :font-family="mono">
      <text v-for="t in ticks" :key="t.label" :x="W - 10" :y="t.y + 4" text-anchor="end">
        {{ t.label }}
      </text>
      <text v-for="d in dates" :key="d.label + d.x" :x="d.x" :y="TIME_Y" text-anchor="middle">
        {{ d.label }}
      </text>
      <text :x="W - 10" :y="VOLUME_TOP + 12" text-anchor="end" opacity="0.8">Vol</text>
    </g>

    <!-- Volume -->
    <rect
      v-for="(v, i) in volumes"
      :key="`v${i}`"
      :x="v.x - step * 0.32"
      :y="v.y"
      :width="step * 0.64"
      :height="v.height"
      :fill="v.up ? gain : loss"
      opacity="0.35"
    />

    <!-- Soft area under the 20-day average -->
    <path :d="ma20Area" fill="url(#auth-area)" />

    <!-- Candles -->
    <g v-for="(c, i) in candles" :key="i" :class="c.up ? 'text-market-gain' : 'text-market-loss'">
      <line :x1="c.x" :x2="c.x" :y1="c.wickTop" :y2="c.wickBottom" stroke="currentColor" />
      <rect
        :x="c.x - step * 0.34"
        :y="c.top"
        :width="step * 0.68"
        :height="c.height"
        fill="currentColor"
      />
    </g>

    <!-- Moving averages -->
    <path
      :d="ma50Path"
      fill="none"
      stroke="var(--color-market-warning)"
      stroke-width="1.5"
      stroke-linejoin="round"
      opacity="0.85"
      vector-effect="non-scaling-stroke"
    />
    <path
      :d="ma20Path"
      fill="none"
      stroke="var(--color-brand-accent)"
      stroke-width="1.6"
      stroke-linejoin="round"
      vector-effect="non-scaling-stroke"
    />

    <!-- High / low markers -->
    <g :font-family="mono" font-size="12" fill="var(--color-brand-primary)">
      <line
        :x1="highMark.x"
        :x2="highMark.x"
        :y1="highMark.y - 4"
        :y2="highMark.y - 16"
        stroke="var(--color-brand-secondary)"
      />
      <text :x="highMark.x" :y="highMark.y - 22" text-anchor="middle">{{ highMark.label }}</text>
      <line
        :x1="lowMark.x"
        :x2="lowMark.x"
        :y1="lowMark.y + 4"
        :y2="lowMark.y + 16"
        stroke="var(--color-brand-secondary)"
      />
      <text :x="lowMark.x" :y="lowMark.y + 30" text-anchor="middle">{{ lowMark.label }}</text>
    </g>

    <!-- Last price -->
    <line
      x1="0"
      :x2="plotW"
      :y1="lastY"
      :y2="lastY"
      :stroke="lastUp ? gain : loss"
      stroke-dasharray="3 4"
      opacity="0.75"
    />
    <rect
      :x="plotW + 2"
      :y="lastY - 11"
      :width="AXIS - 4"
      height="22"
      rx="3"
      :fill="lastUp ? gain : loss"
    />
    <text
      :x="plotW + AXIS / 2"
      :y="lastY + 4"
      text-anchor="middle"
      font-size="12"
      font-weight="600"
      fill="#06130d"
      :font-family="mono"
    >
      {{ lastLabel }}
    </text>
  </svg>
</template>

<style scoped>
/* Strongest at the bottom, fading toward the top so the headline stays readable */
.auth-market {
  z-index: 0;
  opacity: 0.62;
  mask-image: linear-gradient(to top, #000 45%, rgb(0 0 0 / 60%) 75%, transparent 100%);
}
</style>
