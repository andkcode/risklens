<script setup lang="ts">
import { computed } from 'vue';
import BaseCard from '../base/BaseCard.vue';
import { KPI_TONE_VAR, type KpiTone } from './kpiTone';

/**
 * KPI card shared by Dashboard, Risk and the portfolio details.
 * Anatomy (top to bottom): quiet header (muted icon + label, badge on the right), value block
 * (default slot), chart pinned to the bottom (#visual), footer line with metadata (#footer).
 * Colour is reserved for data: the tone drives the chart, the badge and tone-coloured values,
 * everything else stays neutral. With `bleed` the chart runs edge to edge.
 * On load the card fades in, then its rows reveal one after another (.kpi-reveal).
 *
 * The card sizes itself by its own width (container queries on BaseCard), not the viewport:
 * below 12rem (two cards side by side on a phone) it turns into a miniature — tighter spacing,
 * no icon and no footer; from 20rem it gets the roomy desktop spacing.
 */
const props = withDefaults(
  defineProps<{
    id: string;
    label: string;
    tone?: KpiTone;
    /** Lets the #visual slot span the full card width (area charts) */
    bleed?: boolean;
  }>(),
  { tone: 'neutral', bleed: false },
);

const toneStyle = computed(() => ({ '--kpi-tone': KPI_TONE_VAR[props.tone] }));
</script>

<template>
  <BaseCard
    as="section"
    flush
    class="kpi-card relative overflow-hidden"
    :style="toneStyle"
    :aria-labelledby="id"
  >
    <div
      class="flex min-h-0 flex-1 flex-col gap-3 pt-3 pb-3 @min-[12rem]:gap-4 @min-[12rem]:pt-4 @min-[12rem]:pb-0 @min-[20rem]:gap-5 @min-[20rem]:pt-5"
      :class="!$slots.footer && '@min-[12rem]:pb-4 @min-[20rem]:pb-5'"
    >
      <div
        class="kpi-reveal flex min-w-0 flex-wrap items-start justify-between gap-x-2 gap-y-1.5 px-3 @min-[12rem]:px-4 @min-[20rem]:px-5"
        style="--kpi-step: 0"
      >
        <div class="flex min-w-24 flex-1 items-center gap-2">
          <span
            v-if="$slots.icon"
            class="hidden shrink-0 text-brand-muted-2 @min-[12rem]:inline-flex"
            aria-hidden="true"
          >
            <slot name="icon" />
          </span>
          <h2
            :id="id"
            class="text-xs leading-snug font-medium text-brand-secondary @min-[12rem]:text-sm"
          >
            {{ label }}
          </h2>
        </div>
        <div v-if="$slots.badge" class="min-w-0 shrink-0">
          <slot name="badge" />
        </div>
      </div>

      <div
        v-if="$slots.default"
        class="kpi-reveal min-w-0 px-3 @min-[12rem]:px-4 @min-[20rem]:px-5"
        style="--kpi-step: 1"
      >
        <slot />
      </div>

      <div
        v-if="$slots.visual"
        class="kpi-reveal mt-auto min-w-0"
        :class="!bleed && 'px-3 @min-[12rem]:px-4 @min-[20rem]:px-5'"
        style="--kpi-step: 2"
      >
        <slot name="visual" />
      </div>
    </div>

    <div
      v-if="$slots.footer"
      class="kpi-reveal relative mt-3 hidden border-t border-brand-border px-4 py-3 text-xs text-brand-secondary @min-[12rem]:block @min-[20rem]:mt-4 @min-[20rem]:px-5"
      style="--kpi-step: 3"
    >
      <slot name="footer" />
    </div>
  </BaseCard>
</template>

<style src="./kpi.css"></style>
