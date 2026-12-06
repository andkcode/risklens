<script setup lang="ts">
import { watch } from 'vue';
import { usePortfolioAddModal } from '../../composables/portfolio/usePortfolioAddModal';
import type { PortfolioCreationFormData } from '../../types/portfolios';
import BaseButton from '../BaseButton.vue';
import BaseCard from '../BaseCard.vue';
import BaseInput from '../BaseInput.vue';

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
    class="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-sm p-4"
  >
    <BaseCard
      id="create-portfolio-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-portfolio-title"
      variant="standard"
      class="portfolio-create-modal w-full max-w-md space-y-4"
    >
      <h3 id="create-portfolio-title" class="text-base font-bold text-brand-primary">
        Create New Portfolio
      </h3>
      <p class="text-xs text-brand-secondary">
        Enter the details for the new investment portfolio pool.
      </p>

      <div class="space-y-3">
        <div>
          <label
            for="portfolio-name"
            class="mb-1 block text-[10px] font-semibold uppercase text-brand-secondary"
          >
            Portfolio name
          </label>
          <BaseInput
            id="portfolio-name"
            v-model="newName"
            type="text"
            :max-length="100"
            required
            placeholder="e.g. Global Tech Growth"
          />
        </div>
        <div>
          <label
            for="portfolio-ticker"
            class="mb-1 block text-[10px] font-semibold uppercase text-brand-secondary"
          >
            Portfolio ticker
          </label>
          <BaseInput
            id="portfolio-ticker"
            v-model="ticker"
            type="text"
            :max-length="5"
            required
            placeholder="e.g. GTF"
            auto-complete="off"
            input-class="uppercase"
          />
        </div>
        <p v-if="validationError" class="text-xs text-market-danger" role="alert">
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

<style src="./PortfoliosAddModal.css"></style>
