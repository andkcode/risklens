<script setup lang="ts">
import { computed } from 'vue';
import { useRisk } from '../composables/risk/useRisk';
import RiskHeader from '../components/risk/RiskHeader.vue';
import RiskCoreGrid from '../components/risk/RiskCoreGrid.vue';
import RiskSheduleLabel from '../components/risk/RiskSheduleLabel.vue';
import RiskInsightsCard from '../components/risk/RiskInsightsCard.vue';
import RiskAssistantChat from '../components/risk/RiskAssistantChat.vue';
import BaseButton from '../components/BaseButton.vue';
import BaseCard from '../components/BaseCard.vue';
import BaseSelect from '../components/BaseSelect.vue';

const {
  header,
  portfolios,
  selectedPortfolioId,
  riskMethod,
  assessments,
  currentAssessment,
  currentPage,
  totalPages,
  metrics,
  timelineAssets,
  insights,
  chatMessages,
  isLoading,
  isLoadingHistory,
  isCalculating,
  isExporting,
  error,
  actionError,
  handleExportPdf,
  handleExportCsv,
  handlePrint,
  handleActionClick,
  handleSendMessage,
  handleSuggestClick,
  selectPortfolio,
  changeHistoryPage,
  calculateRisk,
} = useRisk();

const portfolioOptions = computed(() =>
  portfolios.value.map((portfolio) => ({ label: portfolio.name, value: portfolio.id })),
);
const riskMethodOptions = [
  { label: 'Scoring', value: 'SCORING' },
  { label: 'Historical VaR', value: 'HISTORICAL_VAR' },
];

function formatRiskAmount(amount: number): string {
  const currency =
    portfolios.value.find((portfolio) => portfolio.id === selectedPortfolioId.value)
      ?.baseCurrency || 'USD';
  return `-${new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount))}`;
}
</script>

<template>
  <div
    class="risk-analysis-screen min-h-screen min-w-0 space-y-4 px-0 py-2 text-brand-primary sm:space-y-6 sm:p-6"
  >
    <!-- Loading State -->
    <div v-if="isLoading" class="flex items-center justify-center py-24">
      <div
        class="size-8 rounded-full border-2 border-brand-accent border-t-transparent animate-spin"
      ></div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error"
      class="p-4 text-xs text-market-danger bg-market-danger/10 border border-market-danger/20 rounded-lg"
      role="alert"
    >
      {{ error }}
    </div>

    <!-- Content -->
    <template v-else>
      <RiskHeader
        :portfolio-name="header.portfolioName"
        :is-exporting="isExporting"
        :can-export="Boolean(currentAssessment)"
        class="dashboard-content-enter"
        style="--dashboard-enter-delay: 0ms"
        @export-pdf="handleExportPdf"
        @export-csv="handleExportCsv"
        @print-report="handlePrint"
      />

      <div
        v-if="!portfolios.length"
        class="dashboard-content-enter rounded-xl border border-brand-border bg-brand-surface p-8 text-center text-xs text-brand-secondary"
        style="--dashboard-enter-delay: 80ms"
      >
        No portfolios are available. Create a portfolio before running a risk calculation.
      </div>

      <RiskCoreGrid v-if="metrics" :metrics="metrics" />
      <BaseCard
        v-else-if="portfolios.length"
        variant="standard"
        class="dashboard-content-enter text-center"
        style="--dashboard-enter-delay: 0ms"
      >
        <p class="text-sm font-semibold text-white">No risk assessment yet</p>
        <p class="mt-1 text-xs text-brand-secondary">
          Choose a method and calculate risk to see score and VaR.
        </p>
      </BaseCard>

      <div
        v-if="actionError"
        class="dashboard-content-enter rounded-lg border border-market-danger/20 bg-market-danger/10 p-3 text-xs text-market-danger"
        style="--dashboard-enter-delay: 420ms"
        role="alert"
      >
        {{ actionError }}
      </div>

      <div class="risk-module-layout">
        <div
          class="risk-calculation-history-layout grid grid-cols-1 gap-4 min-[1024px]:grid-cols-2 sm:gap-6"
        >
          <BaseCard
            v-if="portfolios.length"
            variant="standard"
            title="Risk calculation"
            subtitle="Select a portfolio and model to run an assessment"
            class="dashboard-content-enter risk-calculation-item risk-calculation-card"
            style="--dashboard-enter-delay: 520ms"
          >
            <div
              class="risk-calculation-form grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end"
            >
              <div
                class="risk-module-item-enter flex min-w-0 flex-col gap-2"
                style="--risk-item-delay: 0ms"
              >
                <label
                  id="risk-portfolio-label"
                  class="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary"
                >
                  Portfolio
                </label>
                <BaseSelect
                  v-model="selectedPortfolioId"
                  :options="portfolioOptions"
                  aria-labelledby="risk-portfolio-label"
                  @update:model-value="selectPortfolio"
                />
              </div>

              <div
                class="risk-module-item-enter flex min-w-0 flex-col gap-2"
                style="--risk-item-delay: 80ms"
              >
                <label
                  id="risk-method-label"
                  class="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary"
                >
                  Calculation method
                </label>
                <BaseSelect
                  v-model="riskMethod"
                  :options="riskMethodOptions"
                  aria-labelledby="risk-method-label"
                />
              </div>

              <BaseButton
                variant="primary"
                type="button"
                class="risk-module-item-enter h-11 w-full rounded-lg px-5 text-xs md:w-auto"
                style="--risk-item-delay: 160ms"
                :loading="isCalculating"
                :disabled="!selectedPortfolioId"
                @click="calculateRisk()"
              >
                Calculate risk
              </BaseButton>
            </div>
          </BaseCard>

          <BaseCard
            v-if="portfolios.length"
            variant="standard"
            title="Assessment history"
            subtitle="Saved risk calculations"
            class="dashboard-content-enter risk-assessment-item"
            style="--dashboard-enter-delay: 620ms"
          >
            <p
              v-if="isLoadingHistory"
              class="py-8 text-center text-xs text-brand-secondary"
              role="status"
            >
              Loading assessment history…
            </p>
            <div v-else-if="assessments.length" class="risk-history-table-wrapper">
              <table class="risk-history-table w-full text-left text-xs">
                <thead
                  class="risk-module-item-enter text-[9px] uppercase tracking-wider text-brand-secondary"
                  style="--risk-item-delay: 0ms"
                >
                  <tr>
                    <th class="p-3">Calculated</th>
                    <th class="p-3">Method</th>
                    <th class="p-3">Risk score</th>
                    <th class="p-3">VaR (95%)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-brand-border">
                  <tr
                    v-for="(assessment, index) in assessments"
                    :key="assessment.id"
                    class="risk-module-item-enter text-white"
                    :style="{ '--risk-item-delay': `${80 + Math.min(index, 6) * 55}ms` }"
                  >
                    <td class="p-3">{{ new Date(assessment.calculatedAt).toLocaleString() }}</td>
                    <td class="p-3">
                      {{ assessment.method === 'HISTORICAL_VAR' ? 'Historical VaR' : 'Scoring' }}
                    </td>
                    <td class="p-3">{{ assessment.riskScore }}</td>
                    <td class="p-3 font-mono">{{ formatRiskAmount(assessment.var95) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-else class="py-8 text-center text-xs text-brand-secondary">
              No calculations recorded for this portfolio.
            </p>
            <div
              v-if="totalPages > 1"
              class="risk-history-pagination mt-4 flex justify-end items-center gap-3 text-xs text-brand-secondary"
            >
              <span>Page {{ currentPage + 1 }} of {{ totalPages }}</span>
              <BaseButton
                size="sm"
                variant="secondary"
                :disabled="currentPage === 0 || isLoadingHistory"
                @click="changeHistoryPage(currentPage - 1)"
                >Previous</BaseButton
              >
              <BaseButton
                size="sm"
                variant="secondary"
                :disabled="currentPage + 1 >= totalPages || isLoadingHistory"
                @click="changeHistoryPage(currentPage + 1)"
                >Next</BaseButton
              >
            </div>
          </BaseCard>
        </div>

        <div class="risk-schedule-insights-layout grid grid-cols-1 gap-6">
          <RiskSheduleLabel
            :items="timelineAssets"
            class="dashboard-content-enter risk-schedule-item"
            style="--dashboard-enter-delay: 820ms"
          />

          <div
            class="dashboard-content-enter risk-insights-item"
            style="--dashboard-enter-delay: 920ms"
          >
            <RiskInsightsCard
              v-if="insights"
              :insights="insights"
              @action-click="handleActionClick"
            />
          </div>

          <div
            class="dashboard-content-enter risk-assistant-grid-item"
            style="--dashboard-enter-delay: 720ms"
          >
            <RiskAssistantChat
              :messages="chatMessages"
              @send="handleSendMessage"
              @suggest-click="handleSuggestClick"
            />
          </div>
        </div>
      </div>
    </template>

  </div>
</template>

<style src="./RiskAnalysisView.css"></style>
