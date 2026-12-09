<script setup lang="ts">
import type { PortfolioSummary } from '../../types/portfolios';
import BaseButton from '../BaseButton.vue';
import BaseCard from '../BaseCard.vue';
import PortfolioIcon from '../icons/PortfolioIcons.vue';

defineProps<{
  portfolio: PortfolioSummary | null;
  isSubmitting?: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
  (e: 'confirm'): void;
}>();
</script>

<template>
  <div
    v-if="portfolio"
    class="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-sm p-4"
  >
    <BaseCard
      id="delete-portfolio-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-portfolio-title"
      variant="standard"
      class="w-full max-w-sm border-market-danger/30 shadow-2xl space-y-4"
    >
      <div class="flex items-start gap-3">
        <span
          class="grid size-9 shrink-0 place-items-center rounded-full bg-market-danger/10 text-market-danger"
          aria-hidden="true"
        >
          <PortfolioIcon name="warning" class="size-5" />
        </span>
        <div>
          <h3 id="delete-portfolio-title" class="text-base font-bold text-brand-primary">
            Delete Portfolio?
          </h3>
          <p class="mt-1 text-xs text-brand-secondary">
            Are you sure you want to delete
            <span class="font-semibold text-white">{{ portfolio.name }}</span
            >? This action cannot be undone.
          </p>
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <BaseButton variant="secondary" size="sm" @click="$emit('close')">Cancel</BaseButton>
        <BaseButton variant="danger" size="sm" :loading="isSubmitting" @click="$emit('confirm')">
          Confirm Delete
        </BaseButton>
      </div>
    </BaseCard>
  </div>
</template>
