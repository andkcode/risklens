import { computed, ref, type Ref } from 'vue';
import type { PortfolioDetailData, PortfolioPosition } from '../../types/portfolios';
import { parseTrend } from '../../utils/parseTrend';

export type PositionSort = 'value' | 'weight' | 'pl' | 'risk';
export type RiskFilter = 'all' | 'High' | 'Medium' | 'Low';

const RISK_ORDER: Record<PortfolioPosition['riskRating'], number> = { High: 0, Medium: 1, Low: 2 };

/** Number behind a formatted money string such as "$78,500" or "+$3,500"; 0 when it has none. */
export function moneyOf(text: string | undefined): number {
  return parseTrend(text)?.value ?? 0;
}

/** Return on cost in percent, derived from market value and profit/loss; null without a cost base. */
export function returnPercent(position: PortfolioPosition): number | null {
  const value = moneyOf(position.currentMarketValue);
  const profit = moneyOf(position.profitLoss);
  const cost = value - profit;
  return cost > 0 ? (profit / cost) * 100 : null;
}

export function usePortfolioPositionsTable(portfolio: Readonly<Ref<PortfolioDetailData>>) {
  const searchQuery = ref('');
  const riskFilter = ref<RiskFilter>('all');
  const sortKey = ref<PositionSort>('value');

  const searched = computed(() => {
    const positions = portfolio.value.positions;
    const query = searchQuery.value.trim().toLowerCase();

    if (!query) return positions;

    return positions.filter(
      (position) =>
        position.name.toLowerCase().includes(query) ||
        position.ticker.toLowerCase().includes(query),
    );
  });

  // Counts follow the search, so the chips always describe what the list can show
  const riskCounts = computed(() => {
    const counts = { all: searched.value.length, High: 0, Medium: 0, Low: 0 };
    for (const position of searched.value) counts[position.riskRating] += 1;
    return counts;
  });

  const filteredPositions = computed(() => {
    const visible =
      riskFilter.value === 'all'
        ? [...searched.value]
        : searched.value.filter((position) => position.riskRating === riskFilter.value);

    const compare: Record<PositionSort, (a: PortfolioPosition, b: PortfolioPosition) => number> = {
      value: (a, b) => moneyOf(b.currentMarketValue) - moneyOf(a.currentMarketValue),
      weight: (a, b) => b.allocationPercent - a.allocationPercent,
      pl: (a, b) => moneyOf(b.profitLoss) - moneyOf(a.profitLoss),
      risk: (a, b) =>
        RISK_ORDER[a.riskRating] - RISK_ORDER[b.riskRating] ||
        moneyOf(b.currentMarketValue) - moneyOf(a.currentMarketValue),
    };
    return visible.sort(compare[sortKey.value]);
  });

  return { searchQuery, riskFilter, sortKey, riskCounts, filteredPositions };
}
