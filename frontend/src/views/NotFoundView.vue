<template>
  <main class="grid min-h-screen place-items-center bg-brand-bg px-5">
    <div class="text-center">
      <p class="font-mono text-lg font-semibold text-brand-accent">404</p>
      <h1 class="mt-2 text-2xl font-bold text-brand-primary">Page not found</h1>
      <p class="mt-2 text-sm text-brand-secondary">
        This page may have moved or the address may be incorrect.
      </p>
      <RouterLink
        to="/login"
        class="mt-6 inline-flex min-h-10 items-center rounded-lg bg-brand-action px-4 py-2 text-sm font-semibold text-white hover:bg-brand-action-active"
      >
        Return to sign in
      </RouterLink>
    </div>
  </main>
</template>
