import { computed, ref, type Ref } from 'vue';
import type { PortfolioDetailData } from '../../types/portfolios';

export function usePortfolioPositionsTable(portfolio: Readonly<Ref<PortfolioDetailData>>) {
  const searchQuery = ref('');

  const filteredPositions = computed(() => {
    const positions = portfolio.value.positions;
    const query = searchQuery.value.trim().toLowerCase();

    if (!query) return positions;

    return positions.filter(
      (position) =>
        position.name.toLowerCase().includes(query) ||
        position.ticker.toLowerCase().includes(query),
    );
  });

  return { searchQuery, filteredPositions };
}
