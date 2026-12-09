<script setup lang="ts">
import type { PortfolioSummary } from '../../types/portfolios';
import { getPortfolioBadgeColor } from '../../utils/riskStyle';
import BaseButton from '../BaseButton.vue';

defineProps<{
  portfolios: PortfolioSummary[];
  activeCount: number;
  combinedValue: string;
  combinedChange: string;
  selectedId: string | number;
  isLoading?: boolean;
  currentPage: number;
  totalPages: number;
}>();

defineEmits<{
  (e: 'select', id: string | number): void;
  (e: 'create'): void;
  (e: 'delete', item: PortfolioSummary): void;
  (e: 'page-change', page: number): void;
  (e: 'close'): void;
}>();
</script>

<template>
  <aside
    class="flex h-full min-h-0 w-full min-w-0 shrink-0 flex-col justify-between border-r border-brand-border bg-brand-sidebar p-4 select-none md:w-80"
  >
    <div class="flex flex-col h-full space-y-4">
      <!-- Header: Portfolios & Add Button -->
      <div class="flex items-center justify-between gap-2 px-1 pt-1">
        <div>
          <h2 class="text-[11px] font-bold text-brand-primary tracking-[0.08em] uppercase">
            Portfolios
          </h2>
          <p class="text-[10px] text-brand-muted-2 mt-0.5 font-normal">{{ activeCount }} active</p>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <BaseButton
            variant="secondary"
            size="icon"
            class="rounded-lg"
            aria-label="Create portfolio"
            title="Create portfolio"
            @click="$emit('create')"
          >
            <svg
              class="w-4 h-4 text-brand-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </BaseButton>
          <BaseButton
            variant="secondary"
            size="icon"
            class="rounded-lg"
            aria-label="Close portfolio list"
            title="Close portfolio list"
            @click="$emit('close')"
          >
            <svg
              class="size-4 text-brand-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="m15 18-6-6 6-6" />
            </svg>
          </BaseButton>
        </div>
      </div>

      <!-- Portfolios List (Paginated slice) -->
      <div class="flex-1 overflow-y-auto pl-1" dir="rtl">
        <div class="space-y-2.5" dir="ltr">
          <div
            v-if="isLoading"
            class="py-3 text-center text-[10px] text-brand-secondary"
            role="status"
          >
            Loading portfolios…
          </div>
          <div
            v-for="item in portfolios"
            :key="item.id"
            class="portfolio-list-item-enter relative rounded-xl border transition-all group"
            :style="{ '--portfolio-item-index': Math.min(portfolios.indexOf(item), 8) }"
            :class="[
              String(selectedId) === String(item.id)
                ? 'bg-brand-surface-raised border-brand-accent ring-1 ring-brand-accent/60 shadow-brand-accent/20'
                : 'bg-brand-surface border-brand-border hover:border-brand-border-light hover:bg-brand-surface-hover',
            ]"
          >
            <button
              type="button"
              class="flex min-h-14 w-full items-center justify-between gap-2 p-3 pr-10 text-left focus-visible:relative focus-visible:z-10"
              :aria-pressed="String(selectedId) === String(item.id)"
              @click="$emit('select', item.id)"
            >
              <span class="flex min-w-0 items-center gap-3 pl-1">
                <span
                  class="size-9 rounded-lg bg-brand-sidebar border border-brand-border flex items-center justify-center text-xs font-bold shrink-0 shadow-inner"
                  :class="getPortfolioBadgeColor(item.code)"
                >
                  {{ item.code }}
                </span>
                <span class="min-w-0">
                  <span
                    class="block line-clamp-2 text-xs font-semibold tracking-tight text-brand-primary md:truncate"
                  >
                    {{ item.name }}
                  </span>
                  <span
                    class="mt-0.5 block line-clamp-2 text-[10px] font-normal text-brand-muted-2 md:truncate"
                  >
                    {{ item.assetsCount }} assets · {{ item.totalValue }}
                  </span>
                </span>
              </span>
            </button>

            <button
              class="portfolio-item-action absolute right-2 top-1/2 -translate-y-1/2 text-market-danger opacity-0 group-hover:opacity-100 focus-visible:opacity-100 p-2 transition-opacity"
              title="Delete Portfolio"
              :aria-label="`Delete ${item.name}`"
              @click.stop="$emit('delete', item)"
            >
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>

          <!-- Empty state for sidebar list -->
          <div
            v-if="!isLoading && portfolios.length === 0"
            class="text-center py-12 text-brand-muted-2 text-xs"
          >
            No portfolios found.
          </div>
        </div>
      </div>

      <div
        v-if="totalPages > 1"
        class="portfolio-sidebar-pagination flex items-center justify-between border-t border-brand-border px-1 pt-3 text-[10px] text-brand-secondary"
      >
        <span>Page {{ currentPage }} of {{ totalPages }}</span>
        <div class="flex gap-1">
          <BaseButton
            size="sm"
            variant="secondary"
            class="portfolio-sidebar-pagination-button h-7 px-2 text-[9px]"
            :disabled="currentPage <= 1 || isLoading"
            @click="$emit('page-change', currentPage - 1)"
          >
            Previous
          </BaseButton>
          <BaseButton
            size="sm"
            variant="secondary"
            class="portfolio-sidebar-pagination-button h-7 px-2 text-[9px]"
            :disabled="currentPage >= totalPages || isLoading"
            @click="$emit('page-change', currentPage + 1)"
          >
            Next
          </BaseButton>
        </div>
      </div>

      <div
        class="mt-auto flex items-center justify-between gap-2 rounded-lg border border-brand-border bg-brand-surface px-2.5 py-2 shadow-lg"
      >
        <span class="flex shrink-0 items-center gap-1 text-[9px] text-market-success font-semibold">
          <span aria-hidden="true">↗</span>{{ combinedChange }}
        </span>
        <span
          class="min-w-0 truncate text-sm font-bold text-brand-primary font-mono tabular-nums tracking-tight"
        >
          {{ combinedValue }}
        </span>
      </div>
    </div>
  </aside>
</template>
