<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    variant?: 'standard' | 'auth';
    as?: 'div' | 'section' | 'article';
    /** Adds hover lift and pointer cursor; use only when the whole card is clickable */
    interactive?: boolean;
    /** Removes body padding (for edge-to-edge tables and lists) */
    flush?: boolean;
  }>(),
  {
    variant: 'standard',
    title: undefined,
    subtitle: undefined,
    as: 'div',
    interactive: false,
    flush: false,
  },
);
</script>

<template>
  <component
    :is="as"
    class="base-card @container flex min-w-0 flex-col rounded-xl border border-brand-border bg-brand-surface shadow-card"
    :class="[
      variant === 'auth' && 'auth-card',
      interactive && 'ui-interactive',
      /* Edge-to-edge content (tables, lists) must not paint over the rounded corners on hover */
      flush && 'overflow-hidden',
    ]"
  >
    <div
      v-if="variant === 'standard' && (title || $slots.header || $slots['header-actions'])"
      class="flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-brand-border px-4 py-3 md:px-5"
    >
      <div class="flex min-w-0 grow basis-56 items-center gap-3">
        <span
          v-if="$slots.icon"
          class="inline-flex shrink-0 text-brand-muted-2 [&>svg]:size-4"
          aria-hidden="true"
        >
          <slot name="icon" />
        </span>
        <div class="min-w-0 flex-1">
          <slot name="header">
            <h2 v-if="title" class="text-sm font-semibold tracking-tight text-brand-primary">
              {{ title }}
            </h2>
            <p v-if="subtitle" class="mt-0.5 text-sm text-brand-secondary">{{ subtitle }}</p>
          </slot>
        </div>
      </div>
      <slot name="header-actions" />
    </div>

    <!-- Body grows so cards placed in one grid row share the same height -->
    <div
      class="flex min-h-0 flex-1 flex-col"
      :class="variant === 'standard' && !flush && 'p-4 md:p-5'"
    >
      <slot />
    </div>
  </component>
</template>
