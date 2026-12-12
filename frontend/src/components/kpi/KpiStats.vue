<script setup lang="ts">
/** Two or three label / value pairs separated by hairlines, for secondary numbers on a card. */
defineProps<{
  items: { label: string; value: string }[];
}>();
</script>

<template>
  <dl class="mt-3 flex divide-x divide-brand-border @min-[12rem]:mt-4">
    <div
      v-for="item in items"
      :key="item.label"
      class="min-w-0 flex-auto px-2 first:pl-0 last:pr-0 @min-[12rem]:flex-1 @min-[12rem]:px-3"
    >
      <dt class="text-xs text-brand-secondary">{{ item.label }}</dt>
      <dd
        class="mt-0.5 font-mono whitespace-nowrap text-sm font-semibold tabular-nums text-brand-primary"
      >
        {{ item.value }}
      </dd>
    </div>
  </dl>
</template>
