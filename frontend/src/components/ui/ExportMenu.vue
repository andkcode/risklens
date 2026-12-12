<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import { useAnchoredPopover } from '../../composables/shared/useAnchoredPopover';
import BaseButton from '../base/BaseButton.vue';
import RiskIcons from '../icons/RiskIcons.vue';

export interface ExportMenuItem {
  key: string;
  label: string;
  /** Second line, e.g. "Spreadsheet · .csv" */
  description?: string;
  /** Why the item is unavailable; shown as a tooltip */
  hint?: string;
  disabled?: boolean;
}

withDefaults(
  defineProps<{
    items: ExportMenuItem[];
    label?: string;
    /** Shown on the button while a file is being prepared */
    loadingLabel?: string;
    loading?: boolean;
    disabled?: boolean;
    variant?: 'primary' | 'secondary';
    title?: string;
  }>(),
  {
    label: 'Export',
    loadingLabel: 'Preparing file…',
    loading: false,
    disabled: false,
    variant: 'secondary',
    title: undefined,
  },
);

const emit = defineEmits<{ (e: 'select', key: string): void }>();

const menuId = useId();
const root = ref<HTMLElement | null>(null);
const trigger = ref<InstanceType<typeof BaseButton> | null>(null);
const menu = ref<HTMLElement | null>(null);
const isOpen = ref(false);
// Teleported to <body> and kept inside the viewport: a button at the left edge of a phone
// would otherwise open the menu off-screen.
const { style: menuStyle } = useAnchoredPopover(root, isOpen, {
  width: 'anchor',
  minWidth: 232,
  height: 200,
  align: 'auto',
});

const triggerElement = () => trigger.value?.$el as HTMLElement | undefined;

function enabledItems(): HTMLButtonElement[] {
  return Array.from(
    menu.value?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [],
  ).filter((item) => !item.disabled);
}

function open(focusFirst: boolean) {
  isOpen.value = true;
  if (focusFirst) void nextTick(() => enabledItems()[0]?.focus());
}

function close(restoreFocus: boolean) {
  isOpen.value = false;
  if (restoreFocus) triggerElement()?.focus();
}

function choose(key: string) {
  close(true);
  void nextTick(() => emit('select', key));
}

function onTriggerKeydown(event: KeyboardEvent) {
  if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !isOpen.value) {
    event.preventDefault();
    open(true);
  }
}

function onMenuKeydown(event: KeyboardEvent) {
  const items = enabledItems();
  if (!items.length) return;
  const current = items.indexOf(document.activeElement as HTMLButtonElement);

  if (event.key === 'Escape') {
    event.preventDefault();
    close(true);
    return;
  }
  if (event.key === 'Tab') {
    close(false);
    return;
  }
  let next: number | null = null;
  if (event.key === 'ArrowDown') next = (current + 1) % items.length;
  if (event.key === 'ArrowUp') next = (current - 1 + items.length) % items.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = items.length - 1;
  if (next !== null) {
    event.preventDefault();
    items[next].focus();
  }
}

function onOutsidePointer(event: PointerEvent) {
  if (
    isOpen.value &&
    event.target instanceof Node &&
    !root.value?.contains(event.target) &&
    !menu.value?.contains(event.target)
  ) {
    close(false);
  }
}

function onFocusout(event: FocusEvent) {
  const next = event.relatedTarget as Node | null;
  if (isOpen.value && !root.value?.contains(next) && !menu.value?.contains(next)) close(false);
}

onMounted(() => document.addEventListener('pointerdown', onOutsidePointer));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutsidePointer));
</script>

<template>
  <div ref="root" class="relative min-w-0" @focusout="onFocusout">
    <BaseButton
      ref="trigger"
      :variant="variant"
      size="md"
      class="w-full"
      :loading="loading"
      :disabled="disabled"
      :title="title"
      aria-haspopup="menu"
      :aria-busy="loading || undefined"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? menuId : undefined"
      @click="isOpen ? close(false) : open(false)"
      @keydown="onTriggerKeydown"
    >
      <RiskIcons v-if="!loading" name="download" :size="16" class="shrink-0" aria-hidden="true" />
      <span>{{ loading ? loadingLabel : label }}</span>
      <RiskIcons
        v-if="!loading"
        name="chevron"
        :size="14"
        class="shrink-0 transition-transform duration-150"
        :class="isOpen && 'rotate-180'"
        aria-hidden="true"
      />
    </BaseButton>

    <Teleport to="body">
      <Transition name="pop">
        <div
          v-if="isOpen"
          :id="menuId"
          ref="menu"
          role="menu"
          :aria-label="`${label} options`"
          class="z-[80] overflow-y-auto overscroll-contain rounded-lg border border-brand-border-light bg-brand-sidebar p-1 shadow-card"
          :style="menuStyle"
          @keydown="onMenuKeydown"
          @focusout="onFocusout"
        >
          <button
            v-for="item in items"
            :key="item.key"
            type="button"
            role="menuitem"
            :disabled="item.disabled"
            :title="item.hint"
            class="flex w-full flex-col items-start rounded-md px-3 py-2 text-left outline-none transition-colors hover:bg-brand-surface-hover focus-visible:bg-brand-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
            @click="choose(item.key)"
          >
            <span class="text-sm text-brand-primary">{{ item.label }}</span>
            <span v-if="item.description" class="text-xs text-brand-secondary">
              {{ item.description }}
            </span>
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
