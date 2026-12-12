<script setup lang="ts">
import AuthIcon from '../icons/AuthIcons.vue';

defineProps<{
  icon: 'lock' | 'security' | 'user' | 'mail';
  title: string;
  description: string;
}>();
</script>

<template>
  <header class="mb-5 flex flex-col items-center text-center sm:mb-6">
    <!-- Icon tile with a soft glow behind it -->
    <span class="relative isolate grid place-items-center" aria-hidden="true">
      <span class="absolute -inset-5 rounded-full bg-brand-accent/20 blur-2xl" />
      <span
        class="relative grid size-12 place-items-center sm:size-14 rounded-2xl border border-brand-accent/35 bg-linear-to-b from-brand-accent/30 to-brand-accent/5 text-brand-accent shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-brand-accent)_7%,transparent),inset_0_1px_0_rgb(255_255_255/0.12)]"
      >
        <AuthIcon :name="icon" :size="24" />
      </span>
    </span>

    <h1
      class="mt-4 bg-linear-to-b from-white to-brand-primary/80 bg-clip-text text-2xl font-semibold tracking-tight text-transparent sm:text-3xl"
    >
      {{ title }}
    </h1>

    <!-- Hairline with a fading accent -->
    <span
      class="mt-2.5 h-px w-16 bg-linear-to-r from-transparent via-brand-accent to-transparent"
      aria-hidden="true"
    />

    <p class="mt-2.5 max-w-md text-sm text-balance text-brand-secondary sm:text-base">
      {{ description }}
    </p>
  </header>
</template>
