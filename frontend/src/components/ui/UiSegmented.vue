<script setup lang="ts" generic="T extends string">
/**
 * Segmented control (pill buttons).
 * mode="tabs" (default): switches views inside a card, e.g. Stocks / Crypto.
 * mode="radio": picks one value in a form, e.g. the calculation method.
 * Keyboard: arrow keys move between options. Emits update:modelValue.
 */
const props = withDefaults(
  defineProps<{
    modelValue: T;
    options: { value: T; label: string; count?: number }[];
    /** Accessible name of the group */
    label: string;
    mode?: 'tabs' | 'radio';
  }>(),
  { mode: 'tabs' },
);

const emit = defineEmits<{ 'update:modelValue': [value: T] }>();

function onKeydown(event: KeyboardEvent, index: number) {
  const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
  const backward = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
  if (!forward && !backward) return;
  event.preventDefault();
  const step = forward ? 1 : -1;
  const next = (index + step + props.options.length) % props.options.length;
  emit('update:modelValue', props.options[next].value);
  const buttons = (event.currentTarget as HTMLElement).parentElement?.querySelectorAll('button');
  buttons?.[next]?.focus();
}
</script>

<template>
  <div
    :role="mode === 'radio' ? 'radiogroup' : 'tablist'"
    :aria-label="label"
    class="inline-flex max-w-full gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-lg [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border border-brand-border bg-brand-bg/60 p-1"
  >
    <button
      v-for="(option, index) in options"
      :key="option.value"
      type="button"
      :role="mode === 'radio' ? 'radio' : 'tab'"
      :aria-selected="mode === 'tabs' ? option.value === modelValue : undefined"
      :aria-checked="mode === 'radio' ? option.value === modelValue : undefined"
      :tabindex="option.value === modelValue ? 0 : -1"
      class="inline-flex min-h-8 shrink-0 items-center justify-center gap-1.5 rounded-md px-2 text-sm sm:gap-2 sm:px-3 font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-focus pointer-coarse:min-h-10"
      :class="
        option.value === modelValue
          ? 'bg-brand-surface-raised text-brand-primary shadow-card'
          : 'text-brand-secondary hover:text-brand-primary'
      "
      @click="emit('update:modelValue', option.value)"
      @keydown="onKeydown($event, index)"
    >
      {{ option.label }}
      <span
        v-if="option.count !== undefined"
        class="rounded bg-brand-surface-hover px-1 font-mono max-[360px]:hidden sm:px-1.5 text-xs tabular-nums text-brand-secondary"
      >
        {{ option.count }}
      </span>
    </button>
  </div>
</template>
