<script setup lang="ts">
import { computed } from 'vue';
import BaseButton from '../base/BaseButton.vue';
import BaseCard from '../base/BaseCard.vue';
import EmptyState from '../feedback/EmptyState.vue';
import RiskIcons from '../icons/RiskIcons.vue';
import SkeletonBlock from '../feedback/SkeletonBlock.vue';
import MeterBar from '../ui/MeterBar.vue';
import UiBadge from '../ui/UiBadge.vue';
import { toneStyle } from '../kpi/kpiTone';
import {
  formatMethod,
  rowEnterStyle,
  scoreLevel,
  scoreTone,
} from '../../utils/riskFormat';
import type { RiskAssessment } from '../../types/risk';

const props = defineProps<{
  assessments: RiskAssessment[];
  currentPage: number;
  totalPages: number;
  isLoading: boolean;
  currency: string;
}>();

const emit = defineEmits<{
  (e: 'page-change', page: number): void;
}>();

const amountFormatter = computed(
  () =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: props.currency,
      maximumFractionDigits: 2,
    }),
);

function formatVar(amount: number): string {
  return `-${amountFormatter.value.format(Math.abs(amount))}`;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const timeFormatter = new Intl.DateTimeFormat('en-US', { timeStyle: 'short' });

function splitDate(value: string): { date: string; time: string } {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { date: value, time: '' };
  return { date: dateFormatter.format(date), time: timeFormatter.format(date) };
}

interface Row {
  assessment: RiskAssessment;
  date: string;
  time: string;
  /** Change of the score against the previous (older) run on this page. */
  change: number | null;
}

/** The list arrives newest first, so the older run follows each row. */
const rows = computed<Row[]>(() =>
  props.assessments.map((assessment, index) => {
    const older = props.assessments[index + 1];
    return {
      assessment,
      ...splitDate(assessment.calculatedAt),
      change: older ? assessment.riskScore - older.riskScore : null,
    };
  }),
);
</script>

<template>
  <BaseCard
    as="section"
    flush
    title="Assessment history"
    subtitle="Saved risk calculations"
    aria-label="Assessment history"
    class="flex min-w-0 flex-col"
  >
    <template #icon>
      <RiskIcons name="history" :size="16" aria-hidden="true" />
    </template>

    <div v-if="isLoading" class="flex flex-col gap-2 p-4 md:p-5" role="status">
      <span class="sr-only">Loading assessment history…</span>
      <SkeletonBlock v-for="row in 3" :key="row" height="3.25rem" aria-hidden="true" />
    </div>

    <div v-else-if="!assessments.length" class="p-4 md:p-5">
      <EmptyState
        title="No calculations recorded"
        description="Calculate risk for this portfolio to save the first assessment."
      />
    </div>

    <template v-else>
      <!-- Column labels, wide card only -->
      <div
        class="hidden grid-cols-[minmax(0,1fr)_8rem_minmax(0,1.2fr)_minmax(0,1fr)] gap-x-6 border-b border-brand-border px-4 py-2.5 text-xs font-medium text-brand-secondary @[44rem]:grid md:px-5"
        aria-hidden="true"
      >
        <span>Calculated</span>
        <span>Method</span>
        <span>Risk score</span>
        <span class="text-right">VaR (95%)</span>
      </div>

      <ul aria-label="Saved risk assessments for the selected portfolio" class="flex flex-col">
        <li
          v-for="(row, index) in rows"
          :key="row.assessment.id"
          class="border-b border-brand-border px-4 py-3.5 transition-colors last:border-b-0 hover:bg-brand-surface-hover md:px-5"
          :class="index < 6 && 'ui-enter'"
          :style="rowEnterStyle(index)"
        >
          <div
            class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 @[44rem]:grid-cols-[minmax(0,1fr)_8rem_minmax(0,1.2fr)_minmax(0,1fr)] @[44rem]:gap-x-6"
            :style="toneStyle(scoreTone(row.assessment.riskScore))"
          >
            <!-- Date; on narrow cards the method joins the time line -->
            <time
              :datetime="row.assessment.calculatedAt"
              class="row-span-2 min-w-0 @[44rem]:row-span-1"
            >
              <span class="block text-sm font-semibold text-brand-primary">{{ row.date }}</span>
              <span class="block text-xs text-brand-secondary">
                <span class="font-mono tabular-nums">{{ row.time }}</span>
                <span class="@[44rem]:hidden"> · {{ formatMethod(row.assessment.method) }}</span>
              </span>
            </time>

            <div class="hidden @[44rem]:block">
              <UiBadge tone="neutral">{{ formatMethod(row.assessment.method) }}</UiBadge>
            </div>

            <!-- Score, with the change against the previous run -->
            <div class="flex items-center justify-end gap-3 @[44rem]:justify-start">
              <span
                class="kpi-tone-text font-mono text-lg leading-none font-semibold tabular-nums @[44rem]:w-8 @[44rem]:shrink-0"
              >
                {{ row.assessment.riskScore }}
              </span>
              <div class="hidden min-w-0 flex-1 @[44rem]:block">
                <MeterBar
                  :value="row.assessment.riskScore"
                  :tone="scoreTone(row.assessment.riskScore)"
                  :label="`Risk score ${row.assessment.riskScore} of 100`"
                  size="xs"
                />
              </div>
              <span
                v-if="row.change"
                class="order-first font-mono text-xs font-medium tabular-nums @[44rem]:order-none"
                :class="row.change > 0 ? 'text-market-danger' : 'text-market-gain'"
                :title="`${row.change > 0 ? 'Up' : 'Down'} ${Math.abs(row.change)} since the previous run`"
              >
                {{ row.change > 0 ? '▲' : '▼' }} {{ Math.abs(row.change) }}
              </span>
            </div>

            <p
              class="text-right font-mono text-xs text-brand-secondary tabular-nums @[44rem]:text-sm @[44rem]:text-brand-primary"
            >
              {{ formatVar(row.assessment.var95) }}
            </p>
          </div>
        </li>
      </ul>
    </template>

    <nav
      v-if="totalPages > 1"
      aria-label="Assessment history pages"
      class="grid grid-cols-2 items-center gap-3 border-t border-brand-border px-4 py-3 text-sm text-brand-secondary @xs:grid-cols-[1fr_auto_1fr] md:px-5"
    >
      <span
        class="order-first col-span-2 text-center @xs:order-none @xs:col-span-1 @xs:col-start-2"
        aria-live="polite"
      >
        Page {{ currentPage + 1 }} of {{ totalPages }}
      </span>
      <BaseButton
        variant="secondary"
        class="w-full @xs:order-first @xs:col-start-1 @xs:row-start-1 @xs:w-auto @xs:justify-self-start"
        :disabled="currentPage === 0 || isLoading"
        @click="emit('page-change', currentPage - 1)"
      >
        Previous
      </BaseButton>
      <BaseButton
        variant="secondary"
        class="w-full @xs:col-start-3 @xs:row-start-1 @xs:w-auto @xs:justify-self-end"
        :disabled="currentPage + 1 >= totalPages || isLoading"
        @click="emit('page-change', currentPage + 1)"
      >
        Next
      </BaseButton>
    </nav>
  </BaseCard>
</template>
