<script setup lang="ts">
import { computed } from 'vue';
import ExportMenu, { type ExportMenuItem } from '../ui/ExportMenu.vue';
import PageHeader from '../layout/PageHeader.vue';

const props = defineProps<{
  portfolioName: string;
  isExporting: boolean;
  /** Which file is being prepared, for the button label */
  exportingFormat?: 'pdf' | 'csv' | null;
  canExport: boolean;
}>();

const emit = defineEmits<{
  (e: 'export-pdf'): void;
  (e: 'export-csv'): void;
  (e: 'print-report'): void;
}>();

const items = computed<ExportMenuItem[]>(() => {
  const unavailable = props.canExport ? undefined : 'Run a calculation first';
  const disabled = !props.canExport || props.isExporting;
  return [
    {
      key: 'pdf',
      label: 'Export PDF',
      description: 'Formatted report · .pdf',
      hint: unavailable,
      disabled,
    },
    {
      key: 'csv',
      label: 'Export CSV',
      description: 'All figures as tables · .csv',
      hint: unavailable,
      disabled,
    },
    { key: 'print', label: 'Print report', description: 'Open the print dialog' },
  ];
});

function onSelect(key: string) {
  if (key === 'pdf') emit('export-pdf');
  else if (key === 'csv') emit('export-csv');
  else emit('print-report');
}
</script>

<template>
  <PageHeader
    overline="Risk analytics"
    :title="portfolioName || 'Risk analysis'"
    description="Risk score, VaR and exposure for the selected portfolio."
  >
    <template #actions>
      <ExportMenu
        :items="items"
        :loading="isExporting"
        :loading-label="`Preparing ${exportingFormat?.toUpperCase() ?? 'file'}…`"
        @select="onSelect"
      />
    </template>
  </PageHeader>
</template>
