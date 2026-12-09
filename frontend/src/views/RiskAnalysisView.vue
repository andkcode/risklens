<script setup lang="ts">
import { useRisk } from '../composables/risk/useRisk';
import RiskHeader from '../components/risk/RiskHeader.vue';
import RiskCoreGrid from '../components/risk/RiskCoreGrid.vue';
import RiskSheduleLabel from '../components/risk/RiskSheduleLabel.vue';
import RiskInsightsCard from '../components/risk/RiskInsightsCard.vue';
import RiskAssistantChat from '../components/risk/RiskAssistantChat.vue';
import BaseButton from '../components/BaseButton.vue';
import BaseCard from '../components/BaseCard.vue';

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
  <div class="h-full overflow-y-auto p-6 space-y-6">
    <!-- Loading State -->
    <div v-if="isLoading" class="flex items-center justify-center py-24">
      <div
        class="size-8 rounded-full border-2 border-brand-accent border-t-transparent animate-spin"
      ></div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error"
      class="p-4 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg"
      role="alert"
    >
      {{ error }}
    </div>

    <!-- Content -->
    <template v-else>
      <RiskHeader
        :portfolio-name="header.portfolioName"
        :last-analyzed-time="header.lastAnalyzedTime"
        :is-exporting="isExporting"
        :can-export="Boolean(currentAssessment)"
        @export-pdf="handleExportPdf"
        @export-csv="handleExportCsv"
        @print-report="handlePrint"
      />

      <BaseCard
        v-if="portfolios.length"
        variant="standard"
        title="Risk calculation"
        subtitle="Select a portfolio and model to run an assessment"
      >
        <div
          class="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end"
        >
          <div class="flex min-w-0 flex-col gap-2">
            <label
              for="risk-portfolio"
              class="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary"
            >
              Portfolio
            </label>
            <select
              id="risk-portfolio"
              v-model="selectedPortfolioId"
              class="h-11 w-full min-w-0 cursor-pointer rounded-lg border border-brand-border bg-brand-sidebar px-3 text-xs font-medium text-white outline-none transition-colors hover:border-brand-border-light focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20"
              @change="selectPortfolio(selectedPortfolioId)"
            >
              <option
                v-for="portfolio in portfolios"
                :key="portfolio.id"
                :value="portfolio.id"
                class="bg-brand-sidebar text-white"
              >
                {{ portfolio.name }}
              </option>
            </select>
          </div>

          <div class="flex min-w-0 flex-col gap-2">
            <label
              for="risk-method"
              class="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary"
            >
              Calculation method
            </label>
            <select
              id="risk-method"
              v-model="riskMethod"
              class="h-11 w-full min-w-0 cursor-pointer rounded-lg border border-brand-border bg-brand-sidebar px-3 text-xs font-medium text-white outline-none transition-colors hover:border-brand-border-light focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20"
            >
              <option value="SCORING" class="bg-brand-sidebar text-white">Scoring</option>
              <option value="HISTORICAL_VAR" class="bg-brand-sidebar text-white">
                Historical VaR
              </option>
            </select>
          </div>

          <BaseButton
            variant="primary"
            type="button"
            class="h-11 w-full rounded-lg px-5 text-xs md:w-auto"
            :loading="isCalculating"
            :disabled="!selectedPortfolioId"
            @click="calculateRisk()"
          >
            Calculate risk
          </BaseButton>
        </div>
      </BaseCard>
      <div
        v-if="actionError"
        class="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400"
        role="alert"
      >
        {{ actionError }}
      </div>
      <div
        v-if="!portfolios.length"
        class="rounded-xl border border-brand-border bg-brand-surface p-8 text-center text-xs text-brand-secondary"
      >
        No portfolios are available. Create a portfolio before running a risk calculation.
      </div>

      <RiskCoreGrid v-if="metrics" :metrics="metrics" />
      <BaseCard v-else-if="portfolios.length" variant="standard" class="text-center">
        <p class="text-sm font-semibold text-white">No risk assessment yet</p>
        <p class="mt-1 text-xs text-brand-secondary">
          Choose a method and calculate risk to see score and VaR.
        </p>
      </BaseCard>

      <BaseCard
        v-if="portfolios.length"
        variant="standard"
        title="Assessment history"
        subtitle="Saved risk calculations"
      >
        <p
          v-if="isLoadingHistory"
          class="py-8 text-center text-xs text-brand-secondary"
          role="status"
        >
          Loading assessment history…
        </p>
        <div v-else-if="assessments.length" class="overflow-x-auto">
          <table class="w-full min-w-140 text-left text-xs">
            <thead class="text-[9px] uppercase tracking-wider text-brand-secondary">
              <tr>
                <th class="p-3">Calculated</th>
                <th class="p-3">Method</th>
                <th class="p-3">Risk score</th>
                <th class="p-3">VaR (95%)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-brand-border">
              <tr v-for="assessment in assessments" :key="assessment.id" class="text-white">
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
          class="mt-4 flex justify-end items-center gap-3 text-xs text-brand-secondary"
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

      <RiskSheduleLabel :items="timelineAssets" />

      <!-- Insights on the left and the chat assistant on the right -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8">
          <RiskInsightsCard
            v-if="insights"
            :insights="insights"
            @action-click="handleActionClick"
          />
        </div>
        <div class="lg:col-span-4">
          <RiskAssistantChat
            :messages="chatMessages"
            @send="handleSendMessage"
            @suggest-click="handleSuggestClick"
          />
        </div>
      </div>
    </template>
  </div>
</template>
