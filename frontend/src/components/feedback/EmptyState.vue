<script setup lang="ts">
import BaseButton from '../base/BaseButton.vue';

withDefaults(
  defineProps<{
    title: string;
    headingLevel?: 1 | 2 | 3;
    description?: string;
    actionLabel?: string;
  }>(),
  { description: undefined, actionLabel: undefined, headingLevel: 3 },
);

const emit = defineEmits<{
  action: [];
}>();
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
    <div v-if="$slots.icon" class="text-brand-muted-2" aria-hidden="true">
      <slot name="icon" />
    </div>
    <component :is="`h${headingLevel}`" class="text-base font-semibold text-brand-primary">
      {{ title }}
    </component>
    <p v-if="description" class="max-w-sm text-sm text-brand-secondary">{{ description }}</p>
    <BaseButton v-if="actionLabel" variant="primary" size="md" class="mt-2" @click="emit('action')">
      {{ actionLabel }}
    </BaseButton>
  </div>
</template>
