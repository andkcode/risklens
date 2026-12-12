import { onBeforeUnmount, ref, watch, type CSSProperties, type Ref } from 'vue';

interface AnchoredPopoverOptions {
  /** Popover width: follow the anchor, or a fixed pixel width */
  width: 'anchor' | number;
  /** Height the popover would like to have; it is capped to the free space on its side */
  height: number;
  /** With width 'anchor': never narrower than this many pixels */
  minWidth?: number;
  /**
   * Align the popover's start or end edge with the anchor. 'auto' picks the edge on the side
   * of the screen the anchor is on, so the popover opens towards the middle of the page.
   */
  align?: 'start' | 'end' | 'auto';
}

const GAP = 6;
const MARGIN = 8;

/**
 * Position for a dropdown that is teleported to <body>: `position: fixed` under (or, when there
 * is no room, above) its anchor. Rendered outside the page tree it cannot be clipped by an
 * `overflow` ancestor or covered by a sticky bar or a later stacking context. The position is
 * recalculated on scroll and resize while the popover is open.
 */
export function useAnchoredPopover(
  anchor: Ref<HTMLElement | null>,
  isOpen: Readonly<Ref<boolean>>,
  options: AnchoredPopoverOptions,
) {
  const style = ref<CSSProperties>({ position: 'fixed', visibility: 'hidden' });

  function update() {
    const element = anchor.value;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;

    const width = Math.min(
      options.width === 'anchor' ? Math.max(rect.width, options.minWidth ?? 0) : options.width,
      viewportWidth - 2 * MARGIN,
    );
    const roomBelow = viewportHeight - rect.bottom - GAP - MARGIN;
    const roomAbove = rect.top - GAP - MARGIN;
    const placeAbove = roomBelow < options.height && roomAbove > roomBelow;
    const room = Math.max(placeAbove ? roomAbove : roomBelow, 120);

    const alignEnd =
      options.align === 'end' ||
      (options.align === 'auto' && rect.left + rect.width / 2 > viewportWidth / 2);
    const wantedLeft = alignEnd ? rect.right - width : rect.left;
    const left = Math.min(Math.max(wantedLeft, MARGIN), viewportWidth - width - MARGIN);

    style.value = {
      position: 'fixed',
      left: `${left}px`,
      width: `${width}px`,
      maxHeight: `${Math.min(options.height, room)}px`,
      ...(placeAbove
        ? { bottom: `${viewportHeight - rect.top + GAP}px` }
        : { top: `${rect.bottom + GAP}px` }),
    };
  }

  function start() {
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
  }

  function stop() {
    window.removeEventListener('scroll', update, true);
    window.removeEventListener('resize', update);
    window.visualViewport?.removeEventListener('resize', update);
  }

  watch(isOpen, (open) => (open ? start() : stop()), { flush: 'sync' });
  onBeforeUnmount(stop);

  return { style, update };
}
