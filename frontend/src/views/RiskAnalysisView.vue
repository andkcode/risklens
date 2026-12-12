<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useRisk } from '../composables/risk/useRisk';
import { formatDateTime } from '../utils/riskFormat';
import RiskHeader from '../components/risk/RiskHeader.vue';
import RiskCoreGrid from '../components/risk/RiskCoreGrid.vue';
import RiskSheduleLabel from '../components/risk/RiskSheduleLabel.vue';
import RiskInsightsCard from '../components/risk/RiskInsightsCard.vue';
import RiskAssistantChat from '../components/risk/RiskAssistantChat.vue';
import RiskAssessmentHistory from '../components/risk/RiskAssessmentHistory.vue';
import RiskIcons from '../components/icons/RiskIcons.vue';
import BaseButton from '../components/base/BaseButton.vue';
import BaseCard from '../components/base/BaseCard.vue';
import BaseSelect from '../components/base/BaseSelect.vue';
import EmptyState from '../components/feedback/EmptyState.vue';
import ErrorState from '../components/feedback/ErrorState.vue';
import SkeletonBlock from '../components/feedback/SkeletonBlock.vue';
import UiSegmented from '../components/ui/UiSegmented.vue';
import type { RiskMethod } from '../types/risk';

const router = useRouter();

const {
  reload,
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
  exportingFormat,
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
const riskMethodOptions: { label: string; value: RiskMethod }[] = [
  { label: 'Scoring', value: 'SCORING' },
  { label: 'Historical VaR', value: 'HISTORICAL_VAR' },
];

const selectedCurrency = computed(
  () =>
    portfolios.value.find((portfolio) => portfolio.id === selectedPortfolioId.value)
      ?.baseCurrency || 'USD',
);

// Shown only when the data carries a real calculation time (the latest assessment).
const lastCalculatedAt = computed(() => currentAssessment.value?.calculatedAt ?? null);

function goToPortfolios() {
  void router.push({ name: 'portfolios' });
}
</script>

<template>
  <div class="risk-analysis-page min-w-0 space-y-6">
    <!-- Loading: skeletons that mirror the final layout -->
    <div v-if="isLoading" role="status" aria-live="polite" class="space-y-6">
      <span class="sr-only">Loading risk analytics…</span>
      <div class="space-y-6" aria-hidden="true">
        <div class="flex flex-col gap-2">
          <SkeletonBlock width="6rem" height="0.75rem" />
          <SkeletonBlock width="min(18rem, 80%)" height="2rem" />
          <SkeletonBlock width="min(24rem, 90%)" height="0.875rem" />
        </div>
        <SkeletonBlock height="7rem" rounded="rounded-xl" />
        <div class="grid grid-cols-1 gap-4 xs:grid-cols-2 md:gap-6 xl:grid-cols-4">
          <SkeletonBlock v-for="n in 4" :key="n" height="9rem" rounded="rounded-xl" />
        </div>
        <div class="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-12 xl:items-start">
          <SkeletonBlock class="xl:col-span-8" height="22rem" rounded="rounded-xl" />
          <SkeletonBlock class="xl:col-span-4" height="32rem" rounded="rounded-xl" />
        </div>
      </div>
    </div>

    <template v-else>
      <RiskHeader
        :portfolio-name="header.portfolioName"
        :is-exporting="isExporting"
        :exporting-format="exportingFormat"
        :can-export="Boolean(currentAssessment)"
        @export-pdf="handleExportPdf"
        @export-csv="handleExportCsv"
        @print-report="handlePrint"
      />

      <ErrorState v-if="error" :message="error" @retry="reload" />

      <BaseCard
        v-else-if="!portfolios.length"
        as="section"
        aria-label="No portfolios"
        class="ui-enter"
        style="--enter-delay: 0ms"
      >
        <EmptyState
          title="No portfolios yet"
          description="Create a portfolio before running a risk calculation."
          action-label="Go to portfolios"
          @action="goToPortfolios"
        />
      </BaseCard>

      <template v-else>
        <!--
          Parameters: one compact panel that scrolls with the page. Title and last run on
          top; below, portfolio picker, method switch and the action in one row from lg up.
        -->
        <BaseCard
          as="section"
          aria-labelledby="risk-params-title"
          class="ui-enter"
          style="--enter-delay: 0ms"
        >
          <div class="flex flex-col gap-4">
            <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div class="flex min-w-0 items-center gap-3">
                <span class="shrink-0 text-brand-muted-2 [&>svg]:size-4" aria-hidden="true">
                  <RiskIcons name="sliders" :size="16" />
                </span>
                <div class="min-w-0">
                  <h2
                    id="risk-params-title"
                    class="text-sm font-semibold tracking-tight text-brand-primary"
                  >
                    Risk parameters
                  </h2>
                  <p class="text-xs text-brand-secondary">
                    Choose a portfolio and method, then run the calculation.
                  </p>
                </div>
              </div>
              <p
                v-if="lastCalculatedAt"
                class="inline-flex items-center gap-1.5 rounded-md border border-brand-border bg-brand-sidebar px-2.5 py-1 text-xs text-brand-secondary"
              >
                <RiskIcons name="clock" :size="12" aria-hidden="true" />
                Last run
                <time
                  :datetime="lastCalculatedAt"
                  class="font-mono tabular-nums text-brand-primary"
                >
                  {{ formatDateTime(lastCalculatedAt) }}
                </time>
              </p>
            </div>

            <div
              class="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-4 lg:grid-cols-[minmax(0,1fr)_auto_auto]"
            >
              <div class="flex min-w-0 flex-col gap-1.5">
                <span id="risk-portfolio-label" class="ui-field-label">Portfolio</span>
                <BaseSelect
                  v-model="selectedPortfolioId"
                  :options="portfolioOptions"
                  aria-labelledby="risk-portfolio-label"
                  @update:model-value="selectPortfolio"
                />
              </div>

              <div class="flex min-w-0 flex-col gap-1.5">
                <span id="risk-method-label" class="ui-field-label">Calculation method</span>
                <UiSegmented
                  v-model="riskMethod"
                  :options="riskMethodOptions"
                  label="Calculation method"
                  mode="radio"
                  class="min-h-11 w-full items-stretch *:flex-1 *:justify-center md:w-auto"
                />
              </div>

              <BaseButton
                variant="primary"
                size="md"
                class="h-11 w-full gap-2 md:col-span-2 lg:col-span-1 lg:w-auto"
                :loading="isCalculating"
                :disabled="!selectedPortfolioId"
                @click="calculateRisk()"
              >
                <RiskIcons v-if="!isCalculating" name="activity" :size="16" aria-hidden="true" />
                Calculate risk
              </BaseButton>
            </div>
          </div>
        </BaseCard>

        <ErrorState v-if="actionError" :message="actionError" :retryable="false" />

        <!-- KPIs -->
        <RiskCoreGrid v-if="metrics" :metrics="metrics" />
        <BaseCard
          v-else
          as="section"
          aria-label="Risk score and VaR"
          class="ui-enter"
          style="--enter-delay: 60ms"
        >
          <EmptyState
            title="No risk assessment yet"
            description="Choose a method and calculate risk to see the score and VaR."
          />
        </BaseCard>

        <!--
          Content. Below xl: one column, Insights, Assistant, Timeline, then History (the
          column wrapper uses display: contents so the assistant can sit between them).
          On xl: the left column (8/12) holds Insights, Timeline, History; the assistant is a
          sticky right column (4/12) that fills the viewport height and scrolls internally.
          Each section runs its own entrance (ui-enter) with a short stagger.
        -->
        <div class="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-12 xl:items-start">
          <div class="flex min-w-0 flex-col gap-4 max-xl:contents md:gap-6 xl:col-span-8">
            <RiskInsightsCard
              v-if="insights"
              class="order-1 ui-enter xl:order-1"
              style="--enter-delay: 60ms"
              :insights="insights"
              @action-click="handleActionClick"
            />

            <RiskAssessmentHistory
              class="order-4 ui-enter xl:order-3"
              style="--enter-delay: 120ms"
              :assessments="assessments"
              :current-page="currentPage"
              :total-pages="totalPages"
              :is-loading="isLoadingHistory"
              :currency="selectedCurrency"
              @page-change="changeHistoryPage"
            />

            <RiskSheduleLabel
              class="order-3 ui-enter xl:order-2"
              style="--enter-delay: 180ms"
              :items="timelineAssets"
            />
          </div>

          <aside
            class="ui-enter order-2 min-w-0 xl:order-none xl:sticky xl:top-20 xl:col-span-4 xl:h-[calc(100dvh_-_6.5rem)]"
            style="--enter-delay: 180ms"
          >
            <RiskAssistantChat
              class="h-[32rem] xl:h-full"
              :messages="chatMessages"
              @send="handleSendMessage"
              @suggest-click="handleSuggestClick"
            />
          </aside>
        </div>
      </template>
    </template>
  </div>
</template>
