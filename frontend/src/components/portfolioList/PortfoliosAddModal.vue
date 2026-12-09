<script setup lang="ts">
import { watch } from 'vue';
import { usePortfolioAddModal } from '../../composables/portfolio/usePortfolioAddModal';
import type { PortfolioCreationFormData } from '../../types/portfolios';
import BaseButton from '../BaseButton.vue';
import BaseCard from '../BaseCard.vue';

const props = defineProps<{
  isOpen: boolean;
  isSubmitting?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submit', data: PortfolioCreationFormData): void;
}>();

const { newName, ticker, validationError, handleSubmit, reset } = usePortfolioAddModal((data) =>
  emit('submit', data),
);

watch(
  () => props.isOpen,
  (isOpen) => {
    if (!isOpen) reset();
  },
);
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
  >
    <BaseCard
      variant="standard"
      class="w-full max-w-md p-6 bg-[#0c1014] border-[#222c38] shadow-2xl space-y-4"
    >
      <h3 class="text-base font-bold text-[#f0f3f6]">Create New Portfolio</h3>
      <p class="text-xs text-[#717d8a]">Enter the details for the new investment portfolio pool.</p>

      <div class="space-y-3">
        <div>
          <label
            for="portfolio-name"
            class="mb-1 block text-[10px] font-semibold uppercase text-[#717d8a]"
          >
            Portfolio name
          </label>
          <input
            id="portfolio-name"
            v-model="newName"
            type="text"
            maxlength="100"
            required
            placeholder="e.g. Global Tech Growth"
            class="w-full bg-[#131922] border border-[#222c38] rounded-lg px-3 py-2 text-xs text-[#f0f3f6] focus:outline-none"
          />
        </div>
        <div>
          <label
            for="portfolio-ticker"
            class="mb-1 block text-[10px] font-semibold uppercase text-[#717d8a]"
          >
            Portfolio ticker
          </label>
          <input
            id="portfolio-ticker"
            v-model="ticker"
            type="text"
            maxlength="5"
            required
            placeholder="e.g. GTF"
            autocomplete="off"
            class="w-full rounded-lg border border-[#222c38] bg-[#131922] px-3 py-2 text-xs uppercase text-[#f0f3f6] focus:border-brand-accent focus:outline-none"
          />
        </div>
        <p v-if="validationError" class="text-xs text-rose-400" role="alert">
          {{ validationError }}
        </p>
      </div>

      <div class="flex justify-end gap-2 pt-2">
        <BaseButton variant="secondary" size="sm" @click="$emit('close')">Cancel</BaseButton>
        <BaseButton variant="primary" size="sm" :loading="isSubmitting" @click="handleSubmit">
          Create Portfolio
        </BaseButton>
      </div>
    </BaseCard>
  </div>
</template>
