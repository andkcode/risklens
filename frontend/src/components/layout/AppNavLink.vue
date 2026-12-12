<script setup lang="ts">
import { RouterLink } from 'vue-router';
import Icon from '../icons/LayoutIcons.vue';
import type { NavIconName } from '../../composables/layout/useAppLayout';

const props = defineProps<{
  to: string;
  label: string;
  icon: NavIconName;
  active: boolean;
  /**
   * `tab`: bottom tab bar (< md).
   * `rail`: side navigation (md and up): icon in a pill, label under it; at xl the row layout when `expanded`.
   */
  variant: 'tab' | 'rail';
  /** Rail only: switch to the labelled row layout at >= xl. */
  expanded?: boolean;
  /** Handle the click in the parent instead of navigating (used by Portfolios). */
  interceptClick?: boolean;
}>();

const emit = defineEmits<{
  activate: [];
}>();

function handleClick(event: MouseEvent, navigate: (event?: MouseEvent) => unknown) {
  if (props.interceptClick) {
    event.preventDefault();
    emit('activate');
    return;
  }
  navigate(event);
}
</script>

<template>
  <RouterLink v-slot="{ href, navigate }" :to="props.to" custom>
    <a
      :href="href"
      :aria-current="active ? 'page' : undefined"
      class="group relative flex min-w-0 items-center whitespace-nowrap outline-none transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-focus"
      :class="[
        variant === 'tab' && 'h-full flex-1 flex-col justify-center gap-1 text-xs',
        variant === 'tab' &&
          (active ? 'text-brand-accent' : 'text-brand-secondary hover:text-brand-primary'),
        variant === 'rail' &&
          'w-full flex-col justify-center gap-1 rounded-lg py-1 text-xs tracking-tight',
        variant === 'rail' &&
          (active ? 'text-brand-primary' : 'text-brand-secondary hover:text-brand-primary'),
        variant === 'rail' &&
          expanded &&
          'xl:h-10 xl:flex-row xl:justify-start xl:gap-3 xl:px-3 xl:py-0 xl:text-sm xl:tracking-normal',
        variant === 'rail' &&
          expanded &&
          (active ? 'xl:bg-brand-accent-soft' : 'xl:hover:bg-brand-surface-hover'),
      ]"
      @click="handleClick($event, navigate)"
    >
      <!-- Icon pill: the background indicator scales in on activation and hover (CSS transition only) -->
      <span
        class="relative grid h-8 w-14 shrink-0 place-items-center rounded-full transition-colors duration-150"
        :class="[
          active ? 'text-brand-accent' : 'text-brand-secondary group-hover:text-brand-primary',
          variant === 'rail' && expanded && 'xl:h-auto xl:w-auto xl:rounded-none',
        ]"
      >
        <span
          aria-hidden="true"
          class="absolute inset-0 rounded-full transition-[transform,opacity] duration-200 ease-in-out"
          :class="[
            active
              ? 'scale-x-100 bg-brand-accent-soft opacity-100'
              : 'scale-x-60 bg-brand-surface-hover opacity-0 group-hover:scale-x-100 group-hover:opacity-100',
            variant === 'rail' && expanded && 'xl:hidden',
          ]"
        ></span>
        <Icon :name="icon" :size="20" class="relative shrink-0" />
      </span>

      <span :class="variant === 'rail' && active ? 'font-semibold' : 'font-medium'">
        {{ label }}
      </span>

      <!-- Sidebar (xl+) active marker: thin bar on the left edge of the row -->
      <span
        v-if="variant === 'rail' && expanded && active"
        aria-hidden="true"
        class="absolute inset-y-2 left-0 hidden w-0.75 rounded-full bg-brand-accent xl:block"
      ></span>
    </a>
  </RouterLink>
</template>
