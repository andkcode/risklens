<script setup lang="ts">
import { computed } from 'vue';
import type { RiskInsightsData } from '../../types/risk';
import { impactTone, rowEnterStyle } from '../../utils/riskFormat';
import BaseCard from '../base/BaseCard.vue';
import RiskIcons from '../icons/RiskIcons.vue';
import { toneStyle } from '../kpi/kpiTone';
import UiBadge from '../ui/UiBadge.vue';

const props = defineProps<{
  insights: RiskInsightsData;
}>();

defineEmits<{
  (e: 'action-click', action: string): void;
}>();

/** Drivers that add risk versus protective factors, for the line above the list. */
const counts = computed(() => {
  const risks = props.insights.items.filter((item) => item.impactType !== 'success').length;
  return { risks, protective: props.insights.items.length - risks };
});
</script>

<template>
  <BaseCard
    as="section"
    flush
    title="AI risk insights & reasoning"
    subtitle="Plain-language interpretation of quantitative risk drivers"
    aria-label="AI risk insights and reasoning"
  >
    <template #icon>
      <RiskIcons name="sparkles" :size="16" aria-hidden="true" />
    </template>
    <template #header-actions>
      <UiBadge tone="neutral">Sample insights</UiBadge>
    </template>

    <!-- Primary finding: a tinted band with the headline and its explanation -->
    <div class="border-b border-brand-border bg-brand-accent-soft/40 px-4 py-5 md:px-6 md:py-6">
      <p class="text-xs font-semibold uppercase tracking-wider text-brand-accent">
        Primary finding
      </p>
      <h3 class="mt-2 text-lg font-semibold leading-snug text-brand-primary md:text-xl">
        {{ insights.primaryTitle }}
      </h3>
      <p class="mt-2.5 max-w-prose text-sm leading-relaxed text-brand-secondary md:text-base">
        {{ insights.primaryDescription }}
      </p>
    </div>

    <!-- Drivers: flat rows on a coloured rule, so nothing sits in a box inside a box -->
    <div class="px-4 pt-4 md:px-6 md:pt-5">
      <div class="flex items-baseline justify-between gap-3">
        <h3 class="text-xs font-semibold uppercase tracking-wider text-brand-secondary">
          Risk drivers
        </h3>
        <p class="text-xs text-brand-secondary">
          {{ counts.risks }} {{ counts.risks === 1 ? 'risk' : 'risks' }}
          <template v-if="counts.protective"> · {{ counts.protective }} protective</template>
        </p>
      </div>

      <ol class="mt-1 flex flex-col">
        <li
          v-for="(item, index) in insights.items"
          :key="item.id"
          class="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 border-b border-brand-border py-4 last:border-b-0"
          :class="index < 6 && 'ui-enter'"
          :style="{ ...rowEnterStyle(index), ...toneStyle(impactTone(item.impactType)) }"
        >
          <!-- Number on a rule that carries the impact colour -->
          <span class="flex flex-col items-center gap-2" aria-hidden="true">
            <span class="kpi-tone-text font-mono text-sm font-semibold tabular-nums">
              {{ item.number }}
            </span>
            <span class="w-0.5 flex-1 rounded-full bg-(--kpi-tone) opacity-60" />
          </span>

          <div
            class="grid min-w-0 gap-x-4 gap-y-1.5 @md:grid-cols-[minmax(0,1fr)_auto] @md:items-start"
          >
            <h4 class="min-w-0 text-sm font-semibold text-brand-primary">
              {{ item.title }}
            </h4>
            <UiBadge
              :tone="impactTone(item.impactType)"
              dot
              class="order-first justify-self-start @md:order-none @md:justify-self-end"
            >
              {{ item.impact }}
            </UiBadge>
            <p class="min-w-0 text-sm leading-relaxed text-brand-secondary @md:col-span-2">
              {{ item.description }}
            </p>
          </div>
        </li>
      </ol>
    </div>

    <!-- Recommended actions: each opens a follow-up question in the assistant -->
    <div class="border-t border-brand-border px-4 py-4 md:px-6 md:py-5">
      <p class="text-xs font-semibold uppercase tracking-wider text-brand-secondary">
        Recommended actions
      </p>
      <p class="mt-0.5 text-xs text-brand-muted-2">Tap one to ask the assistant about it</p>
      <ul class="mt-3 grid gap-2 @lg:grid-cols-2">
        <li v-for="action in insights.recommendedActions" :key="action">
          <button
            type="button"
            class="group flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-brand-border px-3.5 py-2 text-left text-sm text-brand-primary transition-colors hover:border-brand-accent hover:bg-brand-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            @click="$emit('action-click', action)"
          >
            <span class="min-w-0">{{ action }}</span>
            <svg
              viewBox="0 0 16 16"
              class="size-4 shrink-0 text-brand-muted-2 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-accent"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </button>
        </li>
      </ul>
    </div>
  </BaseCard>
</template>
