<script setup lang="ts">
withDefaults(
  defineProps<{
    overline?: string;
    title: string;
    description?: string;
    /** Keep the actions beside the text on every width (they stay icon-sized on phones) */
    inlineActions?: boolean;
    /** Hairline under the header; turn off when the parent draws its own */
    divider?: boolean;
  }>(),
  { overline: undefined, description: undefined, inlineActions: false, divider: true },
);
</script>

<template>
  <!-- Container queries: the header adapts to its pane width, not the viewport -->
  <header class="@container" :class="divider && 'border-b border-brand-border pb-4 md:pb-5'">
    <div
      class="flex gap-x-6 gap-y-4"
      :class="
        inlineActions
          ? 'items-end justify-between'
          : 'flex-col @2xl:flex-row @2xl:items-end @2xl:justify-between'
      "
    >
      <div class="flex min-w-0 flex-col">
        <p
          v-if="overline"
          class="flex items-center gap-2 text-xs font-medium tracking-wider text-brand-secondary uppercase"
        >
          <span class="h-0.5 w-4 shrink-0 rounded-full bg-brand-accent" aria-hidden="true" />
          <span class="min-w-0 truncate">{{ overline }}</span>
        </p>
        <h1
          class="text-2xl leading-tight font-semibold tracking-tight text-brand-primary md:text-[1.75rem]"
          :class="overline && 'mt-2'"
        >
          {{ title }}
        </h1>
        <p v-if="description" class="mt-1 max-w-2xl text-sm text-brand-secondary">
          {{ description }}
        </p>
      </div>
      <div
        v-if="$slots.actions"
        class="flex shrink-0 flex-wrap items-center gap-2"
        :class="!inlineActions && 'w-full *:flex-1 @2xl:w-auto @2xl:*:flex-none'"
      >
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>
