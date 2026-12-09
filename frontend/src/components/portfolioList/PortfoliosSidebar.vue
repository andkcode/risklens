<script setup lang="ts">
import type { PortfolioSummary } from '../../types/portfolios';
import { getPortfolioBadgeColor } from '../../utils/riskStyle';
import BaseButton from '../BaseButton.vue';
import BaseCard from '../BaseCard.vue';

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
}>();
</script>

<template>
  <aside
    class="w-80 h-full min-h-0 shrink-0 border-r border-[#1a212c] bg-[#0c1014] flex flex-col justify-between p-4 select-none"
  >
    <div class="flex flex-col h-full space-y-4">
      <!-- Header: Portfolios & Add Button -->
      <div class="flex items-center justify-between px-1 pt-1">
        <div>
          <h2 class="text-[11px] font-bold text-[#f0f3f6] tracking-[0.08em] uppercase">
            Portfolios
          </h2>
          <p class="text-[10px] text-[#717d8a] mt-0.5 font-normal">{{ activeCount }} active</p>
        </div>
        <BaseButton
          variant="secondary"
          size="icon"
          class="size-8 bg-[#131922] border-[#222c38] hover:border-brand-accent hover:text-brand-accent rounded-lg shadow-sm transition-colors"
          @click="$emit('create')"
        >
          <svg
            class="w-4 h-4 text-[#f0f3f6]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </BaseButton>
      </div>

      <!-- Portfolios List (Paginated slice) -->
      <div class="space-y-2.5 overflow-y-auto pr-1 flex-1">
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
          class="relative p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group"
          :class="[
            String(selectedId) === String(item.id)
              ? 'bg-[linear-gradient(90deg,rgba(24,35,52,0.6)_0%,rgba(16,23,34,0.9)_100%)] border-[#2f70df] shadow-[0_4px_20px_rgba(35,95,200,0.18)]'
              : 'bg-brand-surface border-[#1d2633] hover:border-[#2a3648] hover:bg-[#141a23]',
          ]"
          @click="$emit('select', item.id)"
        >
          <!-- Active selection indicator bar on the left -->
          <div
            v-if="String(selectedId) === String(item.id)"
            class="absolute left-0 top-3 bottom-3 w-0.75 bg-[#4386f5] rounded-r"
          ></div>

          <div class="flex items-center gap-3 min-w-0 pl-1">
            <!-- Badge code styled via riskStyle utility function -->
            <span
              class="size-9 rounded-lg bg-[#151c27] border border-[#253142] flex items-center justify-center text-xs font-bold shrink-0 shadow-inner"
              :class="getPortfolioBadgeColor(item.code)"
            >
              {{ item.code }}
            </span>
            <div class="min-w-0">
              <h4 class="text-xs font-semibold text-[#f0f3f6] truncate tracking-tight">
                {{ item.name }}
              </h4>
              <p class="text-[10px] text-[#717d8a] mt-0.5 truncate font-normal">
                {{ item.assetsCount }} assets · {{ item.totalValue }}
              </p>
            </div>
          </div>

          <!-- Delete action button visible on hover -->
          <button
            class="opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-300 p-1 transition-opacity"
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
          class="text-center py-12 text-[#717d8a] text-xs"
        >
          No portfolios found.
        </div>
      </div>

      <div
        v-if="totalPages > 1"
        class="flex items-center justify-between border-t border-brand-border px-1 pt-3 text-[10px] text-brand-secondary"
      >
        <span>Page {{ currentPage }} of {{ totalPages }}</span>
        <div class="flex gap-1">
          <BaseButton
            size="sm"
            variant="secondary"
            class="h-7 px-2 text-[9px]"
            :disabled="currentPage <= 1 || isLoading"
            @click="$emit('page-change', currentPage - 1)"
          >
            Previous
          </BaseButton>
          <BaseButton
            size="sm"
            variant="secondary"
            class="h-7 px-2 text-[9px]"
            :disabled="currentPage >= totalPages || isLoading"
            @click="$emit('page-change', currentPage + 1)"
          >
            Next
          </BaseButton>
        </div>
      </div>

      <!-- Combined Portfolio Value Widget at Bottom -->
      <BaseCard
        variant="standard"
        class="p-4 bg-brand-surface border-[#1d2633] rounded-xl shadow-lg mt-auto"
      >
        <div class="text-[10px] text-[#717d8a] font-medium tracking-wide uppercase">
          Current page portfolio value
        </div>
        <div class="text-2xl font-bold text-[#f0f3f6] mt-1 font-mono tracking-tight">
          {{ combinedValue }}
        </div>
        <div class="text-[10px] text-market-success mt-1.5 flex items-center gap-1 font-semibold">
          <span class="text-xs">↗</span> {{ combinedChange }}
        </div>
      </BaseCard>
    </div>
  </aside>
</template>
