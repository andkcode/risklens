<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import type { HistoryLogItem } from '../../types/dashboard';
import { rowEnter } from '../../composables/dashboard/rowEnter';
import { riskLevelTone, toneStyle, type KpiTone } from '../kpi/kpiTone';
import BaseCard from '../base/BaseCard.vue';
import EmptyState from '../feedback/EmptyState.vue';
import DashboardIcon from '../icons/DashboardIcons.vue';
import MeterBar from '../ui/MeterBar.vue';
import UiBadge from '../ui/UiBadge.vue';
import UiSegmented from '../ui/UiSegmented.vue';

const props = defineProps<{
  history: HistoryLogItem[];
}>();

type Status = HistoryLogItem['actionStatus'];
type StatusFilter = 'all' | Status;

const statusTone: Record<Status, KpiTone> = {
  Pending: 'medium',
  Applied: 'gain',
  'In review': 'accent',
  Archived: 'neutral',
};
const STATUSES: Status[] = ['Pending', 'In review', 'Applied', 'Archived'];

const filter = ref<StatusFilter>('all');

/** "All" plus every status that occurs in the data, each with its count. */
const filterOptions = computed<{ value: StatusFilter; label: string; count: number }[]>(() => [
  { value: 'all', label: 'All', count: props.history.length },
  ...STATUSES.map((status) => ({
    value: status as StatusFilter,
    label: status,
    count: props.history.filter((item) => item.actionStatus === status).length,
  })).filter((option) => option.count > 0),
]);

const visible = computed(() =>
  filter.value === 'all'
    ? props.history
    : props.history.filter((item) => item.actionStatus === filter.value),
);

/** The list arrives newest first; the summary compares the latest run with the one before. */
const summary = computed(() => {
  const [latest, previous] = props.history;
  if (!latest) return null;
  const average = Math.round(
    props.history.reduce((sum, item) => sum + item.score, 0) / props.history.length,
  );
  return {
    latest,
    change: previous ? latest.score - previous.score : null,
    average,
    open: props.history.filter((item) => item.actionStatus === 'Pending').length,
  };
});
</script>

<template>
  <!-- Rows switch from stacked to one line on the card width (@container on BaseCard) -->
  <BaseCard
    as="section"
    flush
    title="Analysis history log"
    subtitle="Audit trail of completed portfolio and asset risk analyses"
    class="flex min-w-0 flex-col"
  >
    <template #icon>
      <DashboardIcon name="clock" :size="16" />
    </template>

    <EmptyState
      v-if="history.length === 0"
      title="No analysis history is available."
      heading-level="3"
    />

    <template v-else>
      <!-- Toolbar: filter by action status -->
      <div class="border-b border-brand-border px-4 py-3 md:px-5">
        <UiSegmented
          v-model="filter"
          :options="filterOptions"
          label="Filter analyses by status"
          mode="radio"
        />
      </div>

      <!-- Column labels, wide card only -->
      <div
        class="hidden grid-cols-[8.5rem_minmax(0,1.3fr)_minmax(0,1fr)_7.5rem_6.5rem] gap-x-4 border-b border-brand-border bg-brand-surface-raised/40 py-2.5 pr-4 pl-11 text-xs font-semibold tracking-wider text-brand-secondary uppercase @3xl:grid md:pr-5"
        aria-hidden="true"
      >
        <span>Date</span>
        <span>Analysis</span>
        <span>Recommended action</span>
        <span>Risk</span>
        <span>Status</span>
      </div>

      <p
        v-if="visible.length === 0"
        class="px-4 py-10 text-center text-sm text-brand-secondary md:px-5"
      >
        No analyses with this status.
      </p>

      <!-- Timeline: the dot on the rail carries the risk level colour -->
      <ol v-else class="px-4 md:px-5">
        <li
          v-for="(item, index) in visible"
          :key="item.id"
          v-bind="rowEnter(index)"
          class="relative border-b border-brand-border py-3 pl-7 last:border-b-0 @3xl:py-4 before:absolute before:top-0 before:bottom-0 before:left-[5px] before:w-px before:bg-brand-border first:before:top-[1.375rem] last:before:bottom-auto last:before:h-[1.375rem] @3xl:first:before:top-[1.625rem] @3xl:last:before:h-[1.625rem] only:before:hidden @3xl:pl-9"
          :style="toneStyle(riskLevelTone(item.riskRating))"
        >
          <span
            class="absolute top-[1.125rem] left-[5px] size-2.5 @3xl:top-[1.375rem] -translate-x-1/2 rounded-full bg-(--kpi-tone) ring-4 ring-brand-surface"
            aria-hidden="true"
          />

          <div
            class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 @3xl:grid-cols-[8.5rem_minmax(0,1.3fr)_minmax(0,1fr)_7.5rem_6.5rem] @3xl:items-start"
          >
            <!-- Date -->
            <div class="min-w-0">
              <p class="flex flex-wrap items-baseline gap-x-2 @3xl:block">
                <span class="text-sm font-semibold text-brand-primary">{{ item.date }}</span>
                <span class="font-mono text-xs tabular-nums text-brand-secondary @3xl:block">{{
                  item.utcTime
                }}</span>
              </p>
            </div>

            <!-- Score: top right on narrow cards, its own column on wide ones -->
            <div
              class="col-start-2 row-start-1 flex w-24 flex-col items-end gap-1 @3xl:col-auto @3xl:row-auto @3xl:col-start-4 @3xl:w-auto @3xl:items-stretch @3xl:order-4"
            >
              <p class="flex items-baseline justify-end gap-1.5 @3xl:justify-start">
                <span
                  class="kpi-tone-text font-mono text-xl leading-none font-semibold tabular-nums"
                >
                  {{ item.score }}
                </span>
                <span class="text-xs text-brand-secondary">{{ item.riskRating }}</span>
              </p>
              <div class="hidden w-full @3xl:block">
                <MeterBar
                  :value="item.score"
                  :tone="riskLevelTone(item.riskRating)"
                  :label="`${item.date} risk score`"
                  size="xs"
                />
              </div>
            </div>

            <!-- What was analysed -->
            <div class="col-span-2 min-w-0 @3xl:col-span-1 @3xl:col-start-2">
              <p
                class="hidden text-xs font-semibold tracking-wider text-brand-muted-2 uppercase @3xl:block"
              >
                {{ item.type }}
              </p>
              <p
                class="truncate text-sm font-semibold text-brand-primary @3xl:mt-0.5 @3xl:whitespace-normal"
              >
                {{ item.primaryRiskFactor }}
                <span class="font-normal text-brand-secondary @3xl:hidden">
                  · {{ item.assetsAnalysed }}</span
                >
              </p>
              <p class="mt-0.5 hidden text-sm text-brand-secondary @3xl:block">
                {{ item.assetsAnalysed }}
              </p>
            </div>

            <!-- Recommendation and its status -->
            <div
              class="col-span-2 flex min-w-0 items-center justify-between gap-x-3 @3xl:col-span-1 @3xl:col-start-3 @3xl:block"
            >
              <p
                class="min-w-0 truncate text-xs text-brand-secondary @3xl:overflow-visible @3xl:whitespace-normal @3xl:text-sm"
              >
                {{ item.actionRecommended }}
              </p>
              <UiBadge dot class="shrink-0 @3xl:hidden" :tone="statusTone[item.actionStatus]">
                {{ item.actionStatus }}
              </UiBadge>
            </div>
            <div class="hidden @3xl:order-5 @3xl:col-start-5 @3xl:block">
              <UiBadge dot :tone="statusTone[item.actionStatus]">{{ item.actionStatus }}</UiBadge>
            </div>
          </div>
        </li>
      </ol>

      <!-- Figures for the whole log -->
      <dl
        v-if="summary"
        class="mt-auto flex divide-x divide-brand-border border-t border-brand-border"
      >
        <div class="min-w-0 flex-1 px-3 py-3 @sm:px-4 @sm:py-3.5 md:px-5">
          <dt class="text-xs text-brand-secondary">Latest score</dt>
          <dd class="mt-0.5 flex items-baseline gap-2 font-mono text-sm font-semibold tabular-nums">
            <span class="text-brand-primary">{{ summary.latest.score }}</span>
            <span
              v-if="summary.change !== null && summary.change !== 0"
              class="text-xs font-medium"
              :class="summary.change > 0 ? 'text-market-danger' : 'text-market-gain'"
            >
              {{ summary.change > 0 ? '▲' : '▼' }} {{ Math.abs(summary.change) }}
            </span>
          </dd>
        </div>
        <div class="min-w-0 flex-1 px-3 py-3 @sm:px-4 @sm:py-3.5 md:px-5">
          <dt class="text-xs text-brand-secondary">Average score</dt>
          <dd class="mt-0.5 font-mono text-sm font-semibold text-brand-primary tabular-nums">
            {{ summary.average }}
          </dd>
        </div>
        <div class="min-w-0 flex-1 px-3 py-3 @sm:px-4 @sm:py-3.5 md:px-5">
          <dt class="text-xs text-brand-secondary">Actions pending</dt>
          <dd class="mt-0.5 font-mono text-sm font-semibold text-brand-primary tabular-nums">
            {{ summary.open }}
          </dd>
        </div>
      </dl>
    </template>
  </BaseCard>
</template>
