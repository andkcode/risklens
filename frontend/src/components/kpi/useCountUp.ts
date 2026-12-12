import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** easeOutCubic: fast start, gentle landing */
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Animates a number from 0 (or its previous value) to `target` after `delay` ms.
 * Jumps straight to the target when the user prefers reduced motion.
 */
export function useCountUp(target: Ref<number>, { duration = 900, delay = 0 } = {}) {
  const current = ref(prefersReducedMotion() ? target.value : 0);
  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const run = (from: number, to: number, wait: number) => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    if (prefersReducedMotion() || from === to) {
      current.value = to;
      return;
    }
    timer = setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        current.value = from + (to - from) * ease(t);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, wait);
  };

  onMounted(() => run(current.value, target.value, delay));
  watch(target, (to) => run(current.value, to, 0));
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  });

  return current;
}

/**
 * Splits a formatted value such as "-$14,250.00", "$1.24M" or "21.8%" into
 * prefix, number and suffix so the number can be animated and re-formatted.
 */
export function parseFormattedNumber(text: string) {
  const match = text.match(/\d[\d,]*(?:\.\d+)?/);
  if (!match || match.index === undefined) return null;
  const raw = match[0];
  return {
    prefix: text.slice(0, match.index),
    suffix: text.slice(match.index + raw.length),
    value: Number(raw.replace(/,/g, '')),
    decimals: raw.includes('.') ? raw.split('.')[1].length : 0,
    grouping: raw.includes(','),
  };
}
