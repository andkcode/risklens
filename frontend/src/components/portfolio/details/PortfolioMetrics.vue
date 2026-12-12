<script setup lang="ts">
import { computed } from 'vue';
import type { PortfolioDetailData } from '../../../types/portfolios';
import { parseTrend } from '../../../utils/parseTrend';
import KpiCard from '../../kpi/KpiCard.vue';
import KpiValue from '../../kpi/KpiValue.vue';
import KpiDelta from '../../kpi/KpiDelta.vue';
import KpiGauge from '../../kpi/KpiGauge.vue';
import KpiCompare from '../../kpi/KpiCompare.vue';
import KpiSegmentBar from '../../kpi/KpiSegmentBar.vue';
import { riskLevelTone, trendTone, type KpiTone } from '../../kpi/kpiTone';
import UiBadge from '../../ui/UiBadge.vue';
import PortfolioIcon from '../../icons/PortfolioIcons.vue';

/**
 * Four KPI cards of the portfolio screen, each with its own chart:
 * value vs cost basis, return vs benchmark, risk score ring, risk mix of the positions.
 */
const props = defineProps<{
  portfolio: PortfolioDetailData;
}>();

const numberOf = (text?: string | null) => parseTrend(text)?.value ?? null;

// "+$14,230 today" -> badge "+$14,230" with direction and gain/loss tone
const dailyChange = computed(() => {
  const text = props.portfolio.valueChangeToday.replace(/\s*today\s*$/i, '');
  const trend = parseTrend(text);
  return {
    text,
    direction: trend ? (trend.value > 0 ? 'up' : trend.value < 0 ? 'down' : null) : null,
    tone: trendTone(trend ? trend.value >= 0 : null),
  } as const;
});

// Market value against cost basis on one scale; the gap between the bars is the unrealized result
const valueRows = computed(() => {
  const value = numberOf(props.portfolio.totalValue);
  const cost = numberOf(props.portfolio.costBasis);
  if (value === null || cost === null) return null;
  return [
    { label: 'Market value', value, display: props.portfolio.totalValue, primary: true },
    { label: 'Cost basis', value: cost, display: props.portfolio.costBasis },
  ];
});
const profit = computed(() => {
  const trend = parseTrend(props.portfolio.unrealizedProfit);
  return {
    text: props.portfolio.unrealizedProfit,
    tone: trendTone(trend ? trend.value >= 0 : null),
  };
});

const ytdTrend = computed(() => parseTrend(props.portfolio.performanceYtd));
const ytdTone = computed<KpiTone>(() =>
  trendTone(ytdTrend.value ? ytdTrend.value.value >= 0 : null),
);

// "vs S&P 500 +8.2%" -> benchmark name and return
const benchmark = computed(() => {
  const match = props.portfolio.performanceComparison.match(
    /^vs\s+(.+?)\s+([+\-−]?\d[\d,]*(?:\.\d+)?%)$/i,
  );
  const value = match ? numberOf(match[2]) : null;
  if (!match || value === null) return null;
  return { name: match[1], display: match[2], value };
});
const ytdRows = computed(() => {
  if (!ytdTrend.value || !benchmark.value) return null;
  return [
    {
      label: 'Portfolio',
      value: ytdTrend.value.value,
      display: props.portfolio.performanceYtd,
      primary: true,
    },
    { label: benchmark.value.name, value: benchmark.value.value, display: benchmark.value.display },
  ];
});
const ytdGap = computed(() => {
  if (!ytdTrend.value || !benchmark.value) return null;
  const gap = Math.round((ytdTrend.value.value - benchmark.value.value) * 10) / 10;
  return { text: `${gap >= 0 ? '+' : '−'}${Math.abs(gap).toFixed(1)} pts`, ahead: gap >= 0 };
});

const riskTone = computed(() => riskLevelTone(props.portfolio.riskLevel));

// Share of the portfolio per risk rating of its positions
const riskMix = computed(() => {
  const sum = (rating: 'High' | 'Medium' | 'Low') =>
    props.portfolio.positions
      .filter((p) => p.riskRating === rating)
      .reduce((total, p) => total + p.allocationPercent, 0);
  return [
    { label: 'High', value: sum('High'), tone: 'high' as const },
    { label: 'Medium', value: sum('Medium'), tone: 'medium' as const },
    { label: 'Low', value: sum('Low'), tone: 'low' as const },
  ];
});
// Allocation sums carry float noise (27.0999…): show one decimal at most
const formatShare = (value: number) => `${Number(value.toFixed(1))}%`;
const positionCount = computed(() => props.portfolio.positions.length);
const largest = computed(() =>
  props.portfolio.positions.reduce<PortfolioDetailData['positions'][number] | null>(
    (top, p) => (!top || p.allocationPercent > top.allocationPercent ? p : top),
    null,
  ),
);
</script>

<template>
  <!-- Container query: 2 columns, 4 columns from 48rem of this section -->
  <div class="@container min-w-0">
    <div class="grid grid-cols-2 gap-3 @3xl:grid-cols-4 sm:gap-4 md:gap-6">
      <KpiCard id="portfolio-metric-value" label="Total value" tone="accent">
        <template #icon>
          <PortfolioIcon name="wallet" size="md" />
        </template>

        <template v-if="dailyChange.text" #badge>
          <KpiDelta
            :value="dailyChange.text"
            :tone="dailyChange.tone"
            :direction="dailyChange.direction"
          />
        </template>

        <KpiValue :value="portfolio.totalValue" />

        <template v-if="valueRows" #visual>
          <KpiCompare :rows="valueRows" label="Market value against cost basis" />
        </template>

        <template #footer>
          <span class="flex min-w-0 items-center justify-between gap-x-3">
            <span>Unrealized P/L</span>
            <span
              class="font-mono text-sm font-semibold tabular-nums"
              :class="profit.tone === 'loss' ? 'text-market-loss' : 'text-market-gain'"
            >
              {{ profit.text }}
            </span>
          </span>
        </template>
      </KpiCard>

      <KpiCard id="portfolio-metric-ytd" label="Performance YTD" :tone="ytdTone">
        <template #icon>
          <PortfolioIcon name="trend" size="md" />
        </template>

        <template v-if="ytdGap" #badge>
          <UiBadge :tone="ytdGap.ahead ? 'gain' : 'loss'" size="sm" mono>{{ ytdGap.text }}</UiBadge>
        </template>

        <KpiValue :value="portfolio.performanceYtd" toned />

        <template v-if="ytdRows" #visual>
          <KpiCompare :rows="ytdRows" label="Year-to-date return against benchmark" />
        </template>

        <template #footer>
          <span class="block min-w-0 break-words">{{ portfolio.performanceComparison }}</span>
        </template>
      </KpiCard>

      <KpiCard id="portfolio-metric-risk" label="Risk score" :tone="riskTone">
        <template #icon>
          <PortfolioIcon name="shield" size="md" />
        </template>

        <template #badge>
          <UiBadge :tone="riskTone" size="sm">{{ portfolio.riskLevel }}</UiBadge>
        </template>

        <template #visual>
          <KpiGauge :value="portfolio.riskScore" :max="100" label="Risk score" caption="of 100" />
        </template>

        <template #footer>
          <span class="flex min-w-0 items-center justify-between gap-x-3">
            <span>Last analyzed</span>
            <span class="font-mono text-sm font-semibold text-brand-primary">
              {{ portfolio.lastAnalyzed }}
            </span>
          </span>
        </template>
      </KpiCard>

      <KpiCard id="portfolio-metric-positions" label="Positions" tone="neutral">
        <template #icon>
          <PortfolioIcon name="layers" size="md" />
        </template>

        <KpiValue
          :value="String(positionCount)"
          :unit="positionCount === 1 ? 'asset' : 'assets'"
          caption="By risk rating"
        />

        <template v-if="positionCount > 0" #visual>
          <KpiSegmentBar
            :segments="riskMix"
            label="Portfolio share by risk rating"
            :format="formatShare"
          />
        </template>

        <template #footer>
          <span v-if="largest" class="flex min-w-0 items-center justify-between gap-x-3">
            <span>Largest holding</span>
            <span class="font-mono text-sm font-semibold text-brand-primary">
              {{ largest.ticker }} · {{ Math.round(largest.allocationPercent) }}%
            </span>
          </span>
          <span v-else>Add your first position below</span>
        </template>
      </KpiCard>
    </div>
  </div>
</template>
