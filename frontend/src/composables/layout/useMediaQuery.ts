import { onScopeDispose, ref, type Ref } from 'vue';

/** Reactive match state for a media query. Must be called inside a component or effect scope. */
export function useMediaQuery(query: string): Ref<boolean> {
  const mql = window.matchMedia(query);
  const matches = ref(mql.matches);
  const onChange = (event: MediaQueryListEvent) => {
    matches.value = event.matches;
  };
  mql.addEventListener('change', onChange);
  onScopeDispose(() => mql.removeEventListener('change', onChange));
  return matches;
}
