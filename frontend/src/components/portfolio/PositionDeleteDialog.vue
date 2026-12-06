<script setup lang="ts">
import type { PortfolioPosition } from '../../types/portfolios';
import BaseButton from '../BaseButton.vue';
import BaseCard from '../BaseCard.vue';
import PortfolioIcon from '../icons/PortfolioIcons.vue';

defineProps<{
  position: PortfolioPosition | null;
  isSubmitting: boolean;
  error?: string | null;
}>();

defineEmits<{
  (event: 'close'): void;
  (event: 'confirm'): void;
}>();

function closeDialog(isSubmitting: boolean, emit: (event: 'close') => void) {
  if (!isSubmitting) emit('close');
}
</script>

<template>
  <div
    v-if="position"
    class="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4 backdrop-blur-sm"
    @click.self="closeDialog(isSubmitting, $emit)"
    @keydown.esc="closeDialog(isSubmitting, $emit)"
  >
    <BaseCard
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-position-title"
      aria-describedby="delete-position-description"
      variant="standard"
      class="w-full max-w-sm space-y-4 border-market-danger/30 shadow-2xl"
    >
      <div class="flex items-start gap-3">
        <span
          class="grid size-9 shrink-0 place-items-center rounded-full bg-market-danger/10 text-market-danger"
          aria-hidden="true"
        >
          <PortfolioIcon name="warning" class="size-5" />
        </span>
        <div>
          <h2 id="delete-position-title" class="text-base font-bold text-brand-primary">
            Delete position?
          </h2>
          <p id="delete-position-description" class="mt-1 text-xs text-brand-secondary">
            Are you sure you want to delete
            <span class="font-semibold text-white">{{ position.name }} ({{ position.ticker }})</span
            >? This action cannot be undone.
          </p>
        </div>
      </div>

      <p
        v-if="error"
        class="rounded-md bg-market-danger/10 p-3 text-xs text-market-danger"
        role="alert"
      >
        {{ error }}
      </p>

      <div class="flex justify-end gap-2 pt-1">
        <BaseButton variant="secondary" size="sm" :disabled="isSubmitting" @click="$emit('close')">
          Cancel
        </BaseButton>
        <BaseButton variant="danger" size="sm" :loading="isSubmitting" @click="$emit('confirm')">
          Delete position
        </BaseButton>
      </div>
    </BaseCard>
  </div>
</template>
