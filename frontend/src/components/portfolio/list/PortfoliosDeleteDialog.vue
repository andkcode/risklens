<script setup lang="ts">
import { computed, ref } from 'vue';
import type { PortfolioSummary } from '../../../types/portfolios';
import { useDialogFocus } from '../../../composables/ui/useDialogFocus';
import { useSheetViewport } from '../../../composables/ui/useSheetViewport';
import BaseButton from '../../base/BaseButton.vue';
import BaseCard from '../../base/BaseCard.vue';
import PortfolioIcon from '../../icons/PortfolioIcons.vue';
import AssetAvatar from '../../ui/AssetAvatar.vue';
import { riskLevelTone } from '../../kpi/kpiTone';

const props = defineProps<{
  portfolio: PortfolioSummary | null;
  isSubmitting?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'confirm'): void;
}>();

const overlay = ref<HTMLElement | null>(null);
const isSheet = useSheetViewport();

function requestClose() {
  if (!props.isSubmitting) emit('close');
}

const { onKeydown } = useDialogFocus({
  panel: overlay,
  isOpen: computed(() => Boolean(props.portfolio)),
  onClose: requestClose,
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="portfolio"
      ref="overlay"
      class="fixed inset-0 z-50 flex items-end justify-center bg-overlay backdrop-blur-sm sm:items-center sm:p-4"
      @click.self="requestClose"
      @keydown="onKeydown"
    >
      <Transition :name="isSheet ? 'sheet' : 'pop'" appear>
        <BaseCard
          id="delete-portfolio-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-portfolio-title"
          aria-describedby="delete-portfolio-description"
          variant="standard"
          class="w-full rounded-b-none rounded-t-xl border-market-danger/30 pb-[env(safe-area-inset-bottom,0px)] shadow-2xl sm:max-w-md sm:rounded-xl"
        >
          <div class="flex flex-col gap-5">
            <div class="flex items-start gap-3">
              <span
                class="grid size-9 shrink-0 place-items-center rounded-lg bg-market-danger/10 text-market-danger ring-1 ring-inset ring-market-danger/30"
                aria-hidden="true"
              >
                <PortfolioIcon name="warning" size="md" />
              </span>
              <div class="min-w-0">
                <h2 id="delete-portfolio-title" class="text-base font-semibold text-brand-primary">
                  Delete portfolio?
                </h2>
                <p id="delete-portfolio-description" class="mt-1 text-sm text-brand-secondary">
                  This action cannot be undone. The portfolio will be removed from your list.
                </p>
              </div>
            </div>

            <div
              class="flex min-w-0 items-center gap-3 rounded-xl border border-brand-border bg-brand-surface-raised p-3"
            >
              <AssetAvatar
                :label="portfolio.code || portfolio.name"
                :letters="2"
                :tone="riskLevelTone(portfolio.riskLevel)"
                size="md"
              />
              <div class="flex min-w-0 flex-1 flex-col">
                <span class="truncate text-sm font-semibold text-brand-primary">
                  {{ portfolio.name }}
                </span>
                <span class="truncate text-xs text-brand-secondary">
                  <span class="font-mono">{{ portfolio.code }}</span>
                  · {{ portfolio.assetsCount }} assets
                </span>
              </div>
              <span
                class="shrink-0 font-mono text-sm font-semibold tabular-nums text-brand-primary"
              >
                {{ portfolio.totalValue }}
              </span>
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <BaseButton
                variant="secondary"
                size="md"
                :disabled="isSubmitting"
                @click="requestClose"
              >
                Cancel
              </BaseButton>
              <BaseButton
                variant="danger"
                size="md"
                :loading="isSubmitting"
                @click="$emit('confirm')"
              >
                Delete portfolio
              </BaseButton>
            </div>
          </div>
        </BaseCard>
      </Transition>
    </div>
  </Transition>
</template>
