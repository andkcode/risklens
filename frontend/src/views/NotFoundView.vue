<script setup lang="ts">
import { useRouter } from 'vue-router';
import EmptyState from '../components/feedback/EmptyState.vue';
import BrandLogo from '../components/layout/BrandLogo.vue';

const router = useRouter();

const goToDashboard = () => {
  void router.push({ name: 'dashboard' });
};
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-brand-bg text-brand-primary">
    <header
      class="flex h-[calc(3.5rem+env(safe-area-inset-top,0px))] shrink-0 items-center border-b border-brand-border bg-brand-sidebar/90 px-4 pt-[env(safe-area-inset-top,0px)] backdrop-blur sm:px-6 xl:px-8"
    >
      <BrandLogo />
    </header>

    <main class="grid flex-1 place-items-center px-4 py-8">
      <EmptyState
        title="Page not found"
        :heading-level="1"
        description="This page may have moved or the address may be incorrect."
        action-label="Go to dashboard"
        @action="goToDashboard"
      >
        <template #icon>
          <span class="font-mono text-3xl font-semibold text-brand-accent">404</span>
        </template>
      </EmptyState>
    </main>
  </div>
</template>
