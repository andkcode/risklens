<script setup lang="ts">
defineProps<{
  caption?: string;
  minWidth?: string;
  /** No own border or radius: for tables that run edge to edge inside a flush card */
  bare?: boolean;
}>();
</script>

<template>
  <div
    class="overflow-x-auto overscroll-x-contain bg-brand-surface"
    :class="!bare && 'rounded-xl border border-brand-border'"
    role="region"
    aria-label="Data table. Scroll horizontally to view all columns."
    tabindex="0"
  >
    <table class="w-full border-collapse text-left" :style="minWidth ? { minWidth } : undefined">
      <caption v-if="caption" class="sr-only">
        {{
          caption
        }}
      </caption>
      <thead>
        <tr
          class="h-10 bg-brand-sidebar border-b border-brand-border text-brand-secondary text-xs font-semibold uppercase tracking-wider"
        >
          <slot name="header" />
        </tr>
      </thead>
      <tbody class="divide-y divide-brand-border">
        <slot name="body" />
      </tbody>
    </table>
  </div>
</template>
