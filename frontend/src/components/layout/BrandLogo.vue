<script setup lang="ts">
import { RouterLink } from 'vue-router';
import Icon from '../icons/LayoutIcons.vue';

withDefaults(defineProps<{ to?: string }>(), { to: '/dashboard' });
</script>

<template>
  <!-- Icon tile and name always render together; the name never truncates -->
  <RouterLink
    :to="to"
    class="inline-flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-focus"
  >
    <span
      class="grid size-9 shrink-0 place-items-center rounded-[0.625rem] bg-linear-135 from-[#1d4ed8] to-[#38a3ff] text-white shadow-[0_6px_16px_-6px_rgb(56_163_255/0.7)] ring-1 ring-inset ring-white/25"
      aria-hidden="true"
    >
      <Icon name="logo" :size="28" />
    </span>
    <span class="whitespace-nowrap text-base font-bold tracking-tight text-brand-primary">
      RiskLens
    </span>
  </RouterLink>
</template>
