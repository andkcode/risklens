<script setup lang="ts"></script>

<template>
  <div
    class="overflow-x-auto overscroll-x-contain border border-brand-border rounded-[9px] bg-brand-surface"
    role="region"
    aria-label="Data table. Scroll horizontally to view all columns."
    tabindex="0"
  >
    <table class="w-full min-w-[56rem] border-collapse text-left">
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
