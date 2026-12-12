<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg' | 'icon';
    type?: 'button' | 'submit' | 'reset';
    loading?: boolean;
    disabled?: boolean;
  }>(),
  { variant: 'primary', size: 'md', type: 'button', loading: false, disabled: false },
);
</script>

<template>
  <button
    :type="type"
    class="inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-in-out rounded-lg enabled:active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
    :class="[
      size === 'sm' && 'min-h-8 px-3 text-sm pointer-coarse:min-h-11',
      size === 'md' && 'min-h-10 px-4 text-sm pointer-coarse:min-h-11',
      size === 'lg' && 'min-h-11 px-5 text-base',
      size === 'icon' && 'size-10 p-0 rounded-lg pointer-coarse:min-h-11 pointer-coarse:min-w-11',
      variant === 'primary' &&
        'text-brand-on-accent bg-brand-action border border-brand-action shadow-card hover:bg-brand-action-hover',
      variant === 'secondary' &&
        'text-brand-primary bg-brand-surface border border-brand-border hover:border-brand-border-light hover:bg-brand-surface-hover',
      variant === 'danger' &&
        'text-market-danger bg-market-danger/10 border border-market-danger/40 hover:bg-market-danger/20',
      variant === 'outline' &&
        'text-brand-secondary bg-transparent border border-brand-border hover:border-brand-accent hover:text-brand-accent',
      variant === 'ghost' &&
        'text-brand-secondary bg-transparent border border-transparent hover:text-brand-primary hover:bg-brand-surface-hover',
    ]"
    :disabled="disabled || loading"
  >
    <svg v-if="loading" class="animate-spin size-4 text-current" fill="none" viewBox="0 0 24 24">
      <circle
        class="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="4"
      ></circle>
      <path
        class="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
    <slot />
  </button>
</template>
