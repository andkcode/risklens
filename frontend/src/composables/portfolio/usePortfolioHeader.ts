import { computed, type Ref } from 'vue';
import { storeToRefs } from 'pinia';
import { portfolioService } from '../../services/portfoliosService';
import { usePortfoliosListStore } from '../../stores/portfoliosList';
import type { PortfolioDetailData } from '../../types/portfolios';

export function usePortfolioHeader(portfolio: Readonly<Ref<PortfolioDetailData>>) {
  const { portfolios } = storeToRefs(usePortfoliosListStore());

  const portfolioName = computed(
    () =>
      portfolios.value.find((item) => String(item.id) === String(portfolio.value.id))?.name ||
      portfolioService.getName(portfolio.value.id) ||
      portfolio.value.name,
  );

  return { portfolioName };
}
