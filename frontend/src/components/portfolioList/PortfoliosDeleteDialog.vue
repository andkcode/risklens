<script setup lang="ts">
import type { PortfolioSummary } from '../../types/portfolios';
import BaseButton from '../BaseButton.vue';
import BaseCard from '../BaseCard.vue';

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
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
  >
    <BaseCard
      variant="standard"
      class="w-full max-w-sm p-6 bg-[#0c1014] border-rose-500/30 shadow-2xl space-y-4"
    >
      <h3 class="text-base font-bold text-white">Delete Portfolio?</h3>
      <p class="text-xs text-[#717d8a]">
        Are you sure you want to delete
        <span class="text-white font-semibold">{{ portfolio.name }}</span
        >? This action cannot be undone.
      </p>
      <div class="flex justify-end gap-2 pt-2">
        <BaseButton variant="secondary" size="sm" @click="$emit('close')">Cancel</BaseButton>
        <BaseButton
          variant="primary"
          size="sm"
          class="bg-rose-600 text-white"
          :loading="isSubmitting"
          @click="$emit('confirm')"
        >
          Confirm Delete
        </BaseButton>
      </div>
    </BaseCard>
  </div>
</template>
