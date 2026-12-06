<script setup lang="ts">
import BaseButton from '../BaseButton.vue';
import RiskIcons from '../icons/RiskIcons.vue';

defineProps<{
  portfolioName: string;
  isExporting: boolean;
  canExport: boolean;
}>();

defineEmits<{
  (e: 'export-pdf'): void;
  (e: 'export-csv'): void;
  (e: 'print-report'): void;
}>();
</script>

<template>
  <div
    class="risk-page-heading max-[425px]:mx-4 flex min-w-0 flex-col gap-4 sm:mx-0 sm:flex-row sm:items-center sm:justify-between"
  >
    <div class="risk-module-item-enter min-w-0" style="--risk-item-delay: 0ms">
      <p class="eyebrow text-xs text-brand-accent uppercase tracking-wider font-semibold mb-1">
        Risk intelligence / Detailed analysis
      </p>
      <h1 class="text-xl md:text-2xl font-bold text-white tracking-tight">
        Portfolio Risk Breakdown &amp; Analytics
      </h1>
      <p class="text-xs text-brand-secondary mt-1">
        Quantitative exposure analysis across {{ portfolioName }}
      </p>
    </div>
    <div
      class="risk-module-item-enter risk-export-actions flex items-center gap-2 flex-wrap shrink-0"
      style="--risk-item-delay: 100ms"
    >
      <BaseButton
        variant="secondary"
        size="sm"
        :loading="isExporting"
        :disabled="!canExport"
        @click="$emit('export-pdf')"
      >
        <RiskIcons name="download" :size="14" class="mr-1.5" />
        <span>Export PDF</span>
      </BaseButton>
      <BaseButton
        variant="secondary"
        size="sm"
        :loading="isExporting"
        :disabled="!canExport"
        @click="$emit('export-csv')"
      >
        <RiskIcons name="download" :size="14" class="mr-1.5" />
        <span>Export CSV</span>
      </BaseButton>
      <BaseButton variant="secondary" size="sm" @click="$emit('print-report')">
        <RiskIcons name="external" :size="14" class="mr-1.5" />
        <span>Print report</span>
      </BaseButton>
    </div>
  </div>
</template>
