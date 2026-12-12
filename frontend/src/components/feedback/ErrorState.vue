<script setup lang="ts">
import BaseButton from '../base/BaseButton.vue';

withDefaults(
  defineProps<{
    message: string;
    retryLabel?: string;
    retryable?: boolean;
  }>(),
  { retryLabel: 'Try again', retryable: true },
);

const emit = defineEmits<{
  retry: [];
}>();
</script>

<template>
  <div
    role="alert"
    class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-market-danger/20 bg-market-danger/10 p-4 text-sm text-market-danger"
  >
    <p class="min-w-0">{{ message }}</p>
    <BaseButton v-if="retryable" variant="secondary" size="sm" @click="emit('retry')">
      {{ retryLabel }}
    </BaseButton>
  </div>
</template>
