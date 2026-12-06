<script setup lang="ts">
import type { HistoryLogItem } from '../../types/dashboard';
import { getRiskBadgeClass, getActionStatusClass } from '../../utils/riskStyle';
import BaseCard from '../BaseCard.vue';
import BaseButton from '../BaseButton.vue';
import BaseTable from '../BaseTable.vue';
import DashboardIcon from '../icons/DashboardIcons.vue';

defineProps<{
  history: HistoryLogItem[];
}>();
</script>

<template>
  <BaseCard
    variant="standard"
    title="Analysis history log"
    subtitle="Audit trail of completed portfolio and asset risk analyses"
  >
    <template #header-actions>
      <div class="flex items-center gap-2">
        <BaseButton
          variant="secondary"
          size="sm"
          class="gap-1.5"
          aria-label="Filter analysis history"
        >
          <DashboardIcon name="filter" :size="12" class="shrink-0" />
          <span class="max-[399px]:sr-only">Filter</span>
        </BaseButton>
        <BaseButton
          variant="secondary"
          size="sm"
          class="gap-1.5"
          aria-label="Export analysis history as CSV"
        >
          <DashboardIcon name="download" :size="12" class="shrink-0" />
          <span class="max-[399px]:sr-only">Export CSV</span>
        </BaseButton>
      </div>
    </template>

    <div class="space-y-3 max-md:block min-[768px]:hidden">
      <article
        v-if="history.length === 0"
        class="rounded-lg border border-brand-border bg-brand-sidebar py-6 text-center text-xs text-brand-secondary"
      >
        No analysis history is available.
      </article>
      <article
        v-for="item in history"
        :key="`mobile-history-${item.id}`"
        class="dashboard-item-enter rounded-lg border border-brand-border bg-brand-sidebar p-3"
      >
        <div class="flex max-[319px]:flex-col items-start justify-between gap-2 min-[320px]:gap-3">
          <div class="min-w-0">
            <p class="whitespace-nowrap text-sm font-semibold text-white">{{ item.date }}</p>
            <p class="mt-0.5 text-[11px] text-brand-muted-2">{{ item.utcTime }}</p>
          </div>
          <span
            class="shrink-0 rounded px-2 py-1 text-[11px] font-semibold"
            :class="getRiskBadgeClass(item.riskRating)"
          >
            {{ item.riskRating }} · {{ item.score }}
          </span>
        </div>
        <dl class="mt-3 grid grid-cols-1 gap-2.5 text-xs">
          <div class="flex items-start justify-between gap-3">
            <dt class="shrink-0 text-brand-muted-2">Type</dt>
            <dd class="min-w-0 text-right text-brand-secondary">{{ item.type }}</dd>
          </div>
          <div class="flex items-start justify-between gap-3">
            <dt class="shrink-0 text-brand-muted-2">Assets</dt>
            <dd class="min-w-0 text-right text-brand-secondary">{{ item.assetsAnalysed }}</dd>
          </div>
          <div
            class="grid max-[319px]:grid-cols-1 grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)] gap-1 min-[320px]:gap-3"
          >
            <dt class="text-brand-muted-2">Primary risk</dt>
            <dd class="min-w-0 max-[319px]:text-left text-right text-brand-secondary">
              {{ item.primaryRiskFactor }}
            </dd>
          </div>
          <div
            class="grid max-[319px]:grid-cols-1 grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)] gap-1 min-[320px]:gap-3"
          >
            <dt class="text-brand-muted-2">Action</dt>
            <dd class="min-w-0 max-[319px]:text-left text-right">
              <span class="block text-brand-secondary">{{ item.actionRecommended }}</span>
              <span
                class="mt-1 inline-flex rounded px-2 py-0.5 text-[10px] font-semibold"
                :class="getActionStatusClass(item.actionStatus)"
              >
                {{ item.actionStatus }}
              </span>
            </dd>
          </div>
        </dl>
      </article>
    </div>

    <div class="hidden min-[768px]:block">
      <BaseTable class="history-log-table">
        <template #header>
          <th class="p-3">Date of Analysis</th>
          <th class="p-3">Type</th>
          <th class="p-3">Assets Analysed</th>
          <th class="p-3">Primary Risk Factor</th>
          <th class="p-3">Risk Rating / Score</th>
          <th class="p-3">Action Recommended / Taken</th>
        </template>

        <template #body>
          <tr v-if="history.length === 0">
            <td colspan="6" class="py-8 text-center text-brand-secondary text-xs">
              No analysis history is available.
            </td>
          </tr>
          <tr
            v-for="(item, index) in history"
            :key="item.id"
            class="dashboard-item-enter hover:bg-brand-surface-hover text-xs"
            :style="{ '--dashboard-item-index': Math.min(index, 8) }"
          >
            <!-- Date and Time -->
            <td class="p-3 font-medium text-white">
              {{ item.date }}
              <div class="text-[9px] text-brand-muted-2">{{ item.utcTime }}</div>
            </td>

            <!-- Type -->
            <td class="p-3 text-brand-secondary">{{ item.type }}</td>

            <!-- Assets Analysed -->
            <td class="p-3 text-brand-secondary">{{ item.assetsAnalysed }}</td>

            <!-- Primary Risk Factor -->
            <td class="p-3 text-brand-secondary">{{ item.primaryRiskFactor }}</td>

            <td class="p-3">
              <span
                class="px-2 py-0.5 rounded text-[10px] font-semibold"
                :class="getRiskBadgeClass(item.riskRating)"
              >
                {{ item.riskRating }} · {{ item.score }}
              </span>
            </td>

            <td class="p-3">
              <div class="history-log-action">
                <span class="text-brand-secondary">{{ item.actionRecommended }}</span>
                <span
                  class="history-log-action-status px-2 py-0.5 rounded text-[9px] font-semibold"
                  :class="getActionStatusClass(item.actionStatus)"
                >
                  {{ item.actionStatus }}
                </span>
              </div>
            </td>
          </tr>
        </template>
      </BaseTable>
    </div>
  </BaseCard>
</template>

<style src="./HistoryLog.css"></style>
