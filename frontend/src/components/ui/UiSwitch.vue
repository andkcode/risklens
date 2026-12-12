<script setup lang="ts">
import { useId } from 'vue';

/**
 * Settings row with an on/off switch: label and hint on the left, the switch on the right.
 * The whole row is the click target, so it stays easy to hit on phones.
 */
defineProps<{
  label: string;
  hint?: string;
}>();

const model = defineModel<boolean>({ required: true });
const labelId = useId();
const hintId = useId();
</script>

<template>
  <div
    class="flex min-h-11 items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-brand-border/60"
  >
    <div class="min-w-0">
      <p :id="labelId" class="text-sm font-medium text-brand-primary">{{ label }}</p>
      <p v-if="hint" :id="hintId" class="mt-0.5 text-xs text-brand-secondary">{{ hint }}</p>
    </div>
    <button
      type="button"
      role="switch"
      :aria-checked="model"
      :aria-labelledby="labelId"
      :aria-describedby="hint ? hintId : undefined"
      class="relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent pointer-coarse:h-7 pointer-coarse:w-12"
      :class="
        model ? 'border-brand-action bg-brand-action' : 'border-brand-border bg-brand-surface-hover'
      "
      @click="model = !model"
    >
      <span
        class="absolute top-0.5 left-0.5 size-4.5 rounded-full bg-white shadow-card transition-transform duration-150 pointer-coarse:size-5.5"
        :class="model ? 'translate-x-5 pointer-coarse:translate-x-5' : 'translate-x-0'"
      />
    </button>
  </div>
</template>
