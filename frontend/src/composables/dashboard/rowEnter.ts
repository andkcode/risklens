/** Only the first rows of a list cascade in; longer lists appear at once so they stay calm. */
const CASCADE_ROWS = 6;
const STEP_MS = 30;

/**
 * Entrance binding for a list row: `v-bind="rowEnter(index)"`.
 * Rows 0-5 fade up one after another (0, 30, ... 150ms); later rows get no animation.
 */
export function rowEnter(index: number): { class?: string; style?: Record<string, string> } {
  if (index >= CASCADE_ROWS) return {};
  return { class: 'ui-enter', style: { '--enter-delay': `${index * STEP_MS}ms` } };
}
