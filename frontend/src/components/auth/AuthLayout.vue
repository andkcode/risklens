<script setup lang="ts">
import AuthIcon from '../icons/AuthIcons.vue';
import BrandLogo from '../layout/BrandLogo.vue';
import AuthMarketBackdrop from './AuthMarketBackdrop.vue';

defineProps<{
  /** Where the logo leads, so each screen links to itself */
  logoTo: string;
}>();

const methods = ['Scoring', 'Historical VaR', 'Stress tests', 'CSV and PDF reports'];

const points = [
  {
    title: 'Value at risk and stress tests',
    text: 'See the downside of every portfolio in one number.',
  },
  { title: 'Concentration and correlation alerts', text: 'Know which positions drive your risk.' },
  { title: 'Reports in CSV and PDF', text: 'Share a formatted report in one click.' },
];
</script>

<template>
  <!--
    Two panes from lg: a brand pane on the left, the form on the right. Below lg only the form
    stays, under a compact header. Vertical padding shrinks on short screens (landscape phones,
    small laptops) and the page scrolls, never the form clipped.
  -->
  <div
    class="auth-stage relative isolate grid min-h-dvh text-brand-primary lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
  >
    <!-- The market chart fills the whole page, behind both panes -->
    <AuthMarketBackdrop />

    <!-- Brand pane -->
    <aside
      class="relative hidden overflow-hidden p-10 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col xl:p-14"
      aria-hidden="true"
    >
      <BrandLogo :to="logoTo" tabindex="-1" class="relative" />

      <div class="relative mt-[clamp(1.5rem,6dvh,4rem)] mb-auto max-w-lg">
        <h2
          class="text-3xl leading-tight font-semibold tracking-tight text-balance xl:text-[2.5rem]"
        >
          Understand your portfolio risk
          <span
            class="bg-linear-to-r from-brand-accent to-market-gain bg-clip-text text-transparent"
          >
            before the market does.
          </span>
        </h2>

        <ul class="mt-8 flex flex-col gap-4">
          <li v-for="point in points" :key="point.title" class="flex gap-3">
            <span
              class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-accent/15 text-brand-accent"
            >
              <svg viewBox="0 0 20 20" class="size-3" fill="currentColor">
                <path d="M8.2 14.6 3.9 10.3l1.4-1.4 2.9 2.9 6.5-6.5 1.4 1.4-7.9 7.9Z" />
              </svg>
            </span>
            <span class="min-w-0 text-sm">
              <span class="block font-semibold text-brand-primary">{{ point.title }}</span>
              <span class="text-brand-secondary">{{ point.text }}</span>
            </span>
          </li>
        </ul>

        <!-- Glimpse of the dashboard; hidden on short screens -->
        <div class="mt-8 hidden grid-cols-3 gap-3 [@media(height>=48rem)]:grid">
          <div
            class="rounded-xl border border-brand-border bg-brand-surface/70 p-3 backdrop-blur-md"
          >
            <p class="text-[11px] text-brand-secondary">Risk score</p>
            <p class="mt-1 flex items-baseline gap-1.5">
              <span class="font-mono text-xl font-semibold tabular-nums">50</span>
              <span class="text-[11px] font-medium text-market-warning">Medium</span>
            </p>
            <span class="mt-2.5 flex h-1.5 gap-0.5 overflow-hidden rounded-full">
              <span class="flex-[30] bg-market-gain/70" />
              <span class="flex-[40] bg-market-warning/80" />
              <span class="flex-[30] bg-market-danger/40" />
            </span>
          </div>

          <div
            class="rounded-xl border border-brand-border bg-brand-surface/70 p-3 backdrop-blur-md"
          >
            <p class="text-[11px] text-brand-secondary">VaR 95%</p>
            <p class="mt-1 font-mono text-xl font-semibold text-market-loss tabular-nums">
              −$42.3K
            </p>
            <p class="mt-1.5 text-[11px] text-brand-secondary">1 day · historical</p>
          </div>

          <div
            class="rounded-xl border border-brand-border bg-brand-surface/70 p-3 backdrop-blur-md"
          >
            <p class="text-[11px] text-brand-secondary">Volatility</p>
            <p class="mt-1 font-mono text-xl font-semibold tabular-nums">14.2%</p>
            <svg viewBox="0 0 80 18" class="mt-1.5 h-4 w-full" preserveAspectRatio="none">
              <polyline
                points="0,13 8,11 16,14 24,9 32,10 40,6 48,9 56,5 64,8 72,3 80,6"
                fill="none"
                stroke="var(--color-brand-accent)"
                stroke-width="1.5"
                stroke-linejoin="round"
                vector-effect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>

        <ul class="mt-4 hidden flex-wrap gap-2 [@media(height>=54rem)]:flex">
          <li
            v-for="method in methods"
            :key="method"
            class="rounded-full border border-brand-border bg-brand-surface/50 px-3 py-1 text-xs text-brand-secondary backdrop-blur-sm"
          >
            {{ method }}
          </li>
        </ul>
      </div>

      <p class="relative flex items-center gap-2 text-xs text-brand-secondary">
        <AuthIcon name="security" class="shrink-0 text-market-success" :size="14" />
        256-bit encrypted session · SOC 2 Type II · Privacy-first analytics
      </p>
    </aside>

    <!-- Form pane -->
    <div
      class="relative flex min-w-0 flex-col pt-[env(safe-area-inset-top,0px)] pr-[env(safe-area-inset-right,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)]"
    >
      <!-- Compact header below lg -->
      <header
        class="flex h-14 items-center justify-between gap-3 border-b border-brand-border px-4 sm:px-6 lg:hidden"
      >
        <BrandLogo :to="logoTo" />
        <span class="flex items-center gap-1.5 text-xs font-medium text-brand-secondary">
          <AuthIcon name="security" class="shrink-0 text-market-success" :size="14" />
          <span class="hidden min-[26rem]:inline">Encrypted session</span>
        </span>
      </header>

      <main
        class="flex flex-1 items-center justify-center px-3 py-6 sm:px-8 sm:py-12 lg:px-10 lg:py-6 [@media(height<44rem)]:py-6"
      >
        <!-- The form sits in a framed card -->
        <div
          class="w-full max-w-[28rem] rounded-2xl border border-brand-border bg-brand-surface/85 p-5 shadow-card backdrop-blur-md sm:p-6"
        >
          <slot />
        </div>
      </main>

      <footer class="px-4 pb-5 text-center text-xs text-brand-secondary lg:hidden">
        SOC 2 Type II · Privacy-first analytics
      </footer>
    </div>
  </div>
</template>

<style>
/* Page backdrop: deep navy with soft accent glows; the market chart is drawn on top of it */
.auth-stage {
  background:
    radial-gradient(
      60rem 36rem at 0% 0%,
      color-mix(in srgb, var(--color-brand-accent) 18%, transparent),
      transparent 60%
    ),
    radial-gradient(
      50rem 30rem at 100% 100%,
      color-mix(in srgb, var(--color-brand-accent) 10%, transparent),
      transparent 65%
    ),
    var(--color-brand-sidebar);
}
</style>
