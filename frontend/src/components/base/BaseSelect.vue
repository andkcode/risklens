<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import { useAnchoredPopover } from '../../composables/shared/useAnchoredPopover';

type SelectValue = string | number;

const props = defineProps<{
  modelValue: SelectValue;
  options: Array<{ label: string; value: SelectValue }>;
  ariaLabelledby: string;
  placeholder?: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  (event: 'update:modelValue', value: SelectValue): void;
}>();

const listboxId = useId();
const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const listbox = ref<HTMLElement | null>(null);
const isOpen = ref(false);
// The list is teleported to <body> so no overflow or sticky element can hide it
const { style: listboxStyle } = useAnchoredPopover(trigger, isOpen, {
  width: 'anchor',
  height: 240,
});
let typeaheadBuffer = '';
let typeaheadTimeout: number | undefined;

const selectedOption = computed(
  () => props.options.find((option) => option.value === props.modelValue) ?? null,
);
const selectedIndex = computed(() =>
  props.options.findIndex((option) => option.value === props.modelValue),
);

function focusOption(index: number) {
  const options = listbox.value?.querySelectorAll<HTMLButtonElement>('[role="option"]');
  if (!options?.length) return;

  const boundedIndex = Math.max(0, Math.min(index, options.length - 1));
  options[boundedIndex].focus();
}

function openList(index = selectedIndex.value) {
  if (props.disabled || props.options.length === 0) return;

  isOpen.value = true;
  window.requestAnimationFrame(() => {
    if (isOpen.value) focusOption(index < 0 ? 0 : index);
  });
}

function closeList(restoreFocus = false) {
  isOpen.value = false;
  if (restoreFocus) trigger.value?.focus();
}

function selectOption(value: SelectValue) {
  emit('update:modelValue', value);
  closeList(true);
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    event.preventDefault();
    closeList(true);
    return;
  }

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (!isOpen.value) {
      openList(event.key === 'ArrowDown' ? selectedIndex.value : props.options.length - 1);
      return;
    }

    const activeOption = document.activeElement?.closest('[role="option"]');
    const options = listbox.value?.querySelectorAll('[role="option"]');
    const activeIndex = activeOption && options ? Array.from(options).indexOf(activeOption) : -1;
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    focusOption(activeIndex + direction);
    return;
  }

  if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    const index = event.key === 'Home' ? 0 : props.options.length - 1;
    if (isOpen.value) focusOption(index);
    else openList(index);
    return;
  }

  if (
    event.key.length === 1 &&
    event.key !== ' ' &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey
  ) {
    event.preventDefault();
    const key = event.key.toLocaleLowerCase();
    typeaheadBuffer =
      typeaheadBuffer.length > 0 && [...typeaheadBuffer].every((character) => character === key)
        ? key
        : typeaheadBuffer + key;
    window.clearTimeout(typeaheadTimeout);
    typeaheadTimeout = window.setTimeout(() => {
      typeaheadBuffer = '';
    }, 500);

    const activeOption = document.activeElement?.closest('[role="option"]');
    const optionElements = listbox.value?.querySelectorAll('[role="option"]');
    const activeIndex =
      activeOption && optionElements
        ? Array.from(optionElements).indexOf(activeOption)
        : selectedIndex.value;
    const searchOrder = Array.from(
      { length: props.options.length },
      (_, offset) => (activeIndex + offset + 1) % props.options.length,
    );
    const matchIndex = searchOrder.find((index) =>
      props.options[index].label.toLocaleLowerCase().startsWith(typeaheadBuffer),
    );

    if (matchIndex !== undefined) {
      if (isOpen.value) focusOption(matchIndex);
      else openList(matchIndex);
    }
  }
}

function handleOutsidePointer(event: PointerEvent) {
  if (!(event.target instanceof Node)) return;
  if (!root.value?.contains(event.target) && !listbox.value?.contains(event.target)) closeList();
}

function handleFocusout() {
  window.setTimeout(() => {
    const active = document.activeElement;
    if (root.value && !root.value.contains(active) && !listbox.value?.contains(active)) closeList();
  });
}

onMounted(() => document.addEventListener('pointerdown', handleOutsidePointer));
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutsidePointer);
  window.clearTimeout(typeaheadTimeout);
});
</script>

<template>
  <div ref="root" class="relative w-full" @focusout="handleFocusout">
    <button
      ref="trigger"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      :aria-labelledby="ariaLabelledby"
      :aria-controls="isOpen ? listboxId : undefined"
      :disabled="disabled"
      class="base-select-control ui-field w-full justify-between gap-3 text-left text-sm font-medium"
      :class="{ 'border-brand-focus!': isOpen }"
      @click="isOpen ? closeList() : openList()"
      @keydown="handleKeydown"
    >
      <span
        class="min-w-0 break-words leading-tight"
        :class="!selectedOption && 'font-normal text-brand-muted-2'"
        >{{ selectedOption?.label ?? placeholder ?? 'Select an option' }}</span
      >
      <svg
        class="size-4 shrink-0 text-brand-secondary transition-transform"
        :class="{ 'rotate-180': isOpen }"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fill-rule="evenodd"
          d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z"
          clip-rule="evenodd"
        />
      </svg>
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        :id="listboxId"
        ref="listbox"
        role="listbox"
        :style="listboxStyle"
        class="z-[80] overflow-y-auto overscroll-contain rounded-lg border border-brand-border-light bg-brand-sidebar p-1 shadow-card"
        @focusout="handleFocusout"
      >
        <button
          v-for="option in options"
          :key="option.value"
          type="button"
          role="option"
          :aria-selected="option.value === modelValue"
          class="flex min-h-10 w-full items-center rounded-md px-3 text-left text-sm text-brand-primary outline-none transition-colors hover:bg-brand-surface-hover focus:bg-brand-surface-hover"
          :class="option.value === modelValue ? 'bg-brand-surface text-brand-primary' : ''"
          @click="selectOption(option.value)"
          @keydown="handleKeydown"
        >
          <span class="truncate">{{ option.label }}</span>
          <svg
            v-if="option.value === modelValue"
            class="ml-auto size-4 shrink-0 text-brand-accent"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fill-rule="evenodd"
              d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.25 7.31a1 1 0 0 1-1.42.003L3.29 9.3a1 1 0 1 1 1.42-1.407l4.04 4.08 6.54-6.59a1 1 0 0 1 1.414-.093Z"
              clip-rule="evenodd"
            />
          </svg>
        </button>
      </div>
    </Teleport>
  </div>
</template>
