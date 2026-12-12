import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

/**
 * True below the sm breakpoint (40rem), where dialogs render as bottom sheets.
 * Used to choose the enter/leave transition: "sheet" on small screens, "pop" on larger ones.
 */
export function useSheetViewport(): Readonly<Ref<boolean>> {
  const query = window.matchMedia('(width < 40rem)');
  const isSheet = ref(query.matches);

  const onChange = (event: MediaQueryListEvent) => {
    isSheet.value = event.matches;
  };

  onMounted(() => query.addEventListener('change', onChange));
  onBeforeUnmount(() => query.removeEventListener('change', onChange));

  return isSheet;
}
