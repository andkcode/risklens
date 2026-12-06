<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    variant?: 'standard' | 'auth';
  }>(),
  {
    variant: 'standard',
    title: undefined,
    subtitle: undefined,
  },
);
</script>

<template>
  <div
    class="base-card transition-all"
    :class="[
      variant === 'standard' &&
        'bg-brand-surface border border-brand-border rounded-lg shadow-card',

      variant === 'auth' &&
        'auth-card bg-brand-surface border border-brand-border rounded-xl shadow-card',
    ]"
  >
    <div
      v-if="variant === 'standard' && (title || $slots.header || $slots['header-actions'])"
      class="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-brand-border px-4 py-3"
    >
      <div class="min-w-0">
        <h3 v-if="title" class="text-xs font-semibold text-brand-primary tracking-tight">
          {{ title }}
        </h3>
        <p v-if="subtitle" class="mt-1 text-xs text-brand-secondary">{{ subtitle }}</p>
      </div>
      <slot name="header-actions" />
    </div>

    <div :class="variant === 'standard' ? 'p-4' : ''">
      <slot />
    </div>
  </div>
</template>
