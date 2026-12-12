import { nextTick, onBeforeUnmount, onMounted, watch, type Ref } from 'vue';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

interface DialogFocusOptions {
  /** Element that contains the whole dialog (focus is trapped inside it). */
  panel: Ref<HTMLElement | null>;
  isOpen: Readonly<Ref<boolean>>;
  onClose: () => void;
  /** Selector of the element to focus on open; defaults to the first focusable element. */
  initialFocus?: string;
}

/**
 * Keyboard behaviour for modal dialogs and sheets: focuses the dialog on open,
 * traps Tab inside it, closes on Escape and returns focus to the trigger on close.
 * Attach the returned `onKeydown` to the panel element.
 */
export function useDialogFocus(options: DialogFocusOptions) {
  let returnTarget: HTMLElement | null = null;
  let previousOverflow: string | null = null;

  const getFocusable = () =>
    Array.from(options.panel.value?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []);

  // The page behind a modal must not scroll while the dialog is open
  function lockPageScroll() {
    if (previousOverflow !== null) return;
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
  }

  function unlockPageScroll() {
    if (previousOverflow === null) return;
    document.documentElement.style.overflow = previousOverflow;
    previousOverflow = null;
  }

  function activate() {
    lockPageScroll();
    returnTarget = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    void nextTick(() => {
      const preferred = options.initialFocus
        ? options.panel.value?.querySelector<HTMLElement>(options.initialFocus)
        : null;
      (preferred ?? getFocusable()[0])?.focus();
    });
  }

  function deactivate() {
    unlockPageScroll();
    returnTarget?.focus();
    returnTarget = null;
  }

  watch(options.isOpen, (open) => {
    if (open) activate();
    else deactivate();
  });

  onMounted(() => {
    if (options.isOpen.value) activate();
  });

  onBeforeUnmount(unlockPageScroll);

  function onKeydown(event: KeyboardEvent) {
    if (!options.isOpen.value) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      options.onClose();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusable = getFocusable();
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;

    const active = document.activeElement;
    const inside = active instanceof Node && Boolean(options.panel.value?.contains(active));

    if (event.shiftKey && (!inside || active === first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (!inside || active === last)) {
      event.preventDefault();
      first.focus();
    }
  }

  return { onKeydown };
}
