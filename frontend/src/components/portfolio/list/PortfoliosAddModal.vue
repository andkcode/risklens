<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { usePortfolioAddModal } from '../../../composables/portfolio/usePortfolioAddModal';
import { useDialogFocus } from '../../../composables/ui/useDialogFocus';
import { useSheetViewport } from '../../../composables/ui/useSheetViewport';
import type { PortfolioCreationFormData } from '../../../types/portfolios';
import BaseButton from '../../base/BaseButton.vue';
import BaseCard from '../../base/BaseCard.vue';
import BaseInput from '../../base/BaseInput.vue';
import BaseIcon from '../../icons/PortfolioIcons.vue';
import AssetAvatar from '../../ui/AssetAvatar.vue';

const props = defineProps<{
  isOpen: boolean;
  isSubmitting?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submit', data: PortfolioCreationFormData): void;
}>();

const { newName, ticker, validationError, handleSubmit, reset } = usePortfolioAddModal((data) =>
  emit('submit', data),
);

const overlay = ref<HTMLElement | null>(null);
const isSheet = useSheetViewport();

// Preview mirrors what the list will show: the ticker becomes the portfolio code.
const previewCode = computed(() => ticker.value.trim().toUpperCase());
const previewName = computed(() => newName.value.trim());
const previewLabel = computed(() => previewCode.value || previewName.value || '?');

function requestClose() {
  if (!props.isSubmitting) emit('close');
}

const { onKeydown } = useDialogFocus({
  panel: overlay,
  isOpen: computed(() => props.isOpen),
  onClose: requestClose,
});

watch(
  () => props.isOpen,
  (isOpen) => {
    if (!isOpen) reset();
  },
);
</script>

<template>
  <Transition name="fade">
    <div
      v-if="isOpen"
      ref="overlay"
      class="fixed inset-0 z-50 flex items-end justify-center bg-overlay backdrop-blur-sm sm:items-center sm:p-4"
      @click.self="requestClose"
      @keydown="onKeydown"
    >
      <Transition :name="isSheet ? 'sheet' : 'pop'" appear>
        <BaseCard
          id="create-portfolio-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-portfolio-title"
          aria-describedby="create-portfolio-description"
          variant="standard"
          class="max-h-[90dvh] w-full overflow-y-auto overscroll-contain rounded-b-none rounded-t-xl pb-[env(safe-area-inset-bottom,0px)] sm:max-w-md sm:rounded-xl"
        >
          <div class="flex flex-col gap-5">
            <div class="flex items-start gap-3">
              <span class="mt-0.5 shrink-0 text-brand-muted-2 [&>svg]:size-4" aria-hidden="true">
                <BaseIcon name="layers" size="md" />
              </span>
              <div class="min-w-0 flex-1">
                <h2 id="create-portfolio-title" class="text-base font-semibold text-brand-primary">
                  New portfolio
                </h2>
                <p id="create-portfolio-description" class="mt-1 text-sm text-brand-secondary">
                  Name the portfolio and give it a short ticker.
                </p>
              </div>
              <BaseButton
                variant="ghost"
                size="icon"
                class="-mr-2 -mt-2 shrink-0"
                aria-label="Close"
                :disabled="isSubmitting"
                @click="requestClose"
              >
                <BaseIcon name="close" />
              </BaseButton>
            </div>

            <div class="flex flex-col gap-4">
              <BaseInput
                id="portfolio-name"
                v-model="newName"
                type="text"
                label="Portfolio name"
                :max-length="100"
                required
                placeholder="e.g. Global Tech Growth"
              />

              <div class="flex flex-col gap-1.5">
                <BaseInput
                  id="portfolio-ticker"
                  v-model="ticker"
                  type="text"
                  label="Ticker"
                  :max-length="5"
                  required
                  placeholder="e.g. GTF"
                  auto-complete="off"
                  input-class="uppercase placeholder:normal-case"
                />
                <p class="text-xs text-brand-secondary">
                  Up to 5 letters, shown as the portfolio code.
                </p>
              </div>

              <p v-if="validationError" class="text-sm text-market-danger" role="alert">
                {{ validationError }}
              </p>
            </div>

            <div
              class="flex items-center gap-3 rounded-xl border border-brand-border bg-brand-surface-raised p-3"
            >
              <AssetAvatar :label="previewLabel" :letters="2" tone="accent" size="md" />
              <div class="flex min-w-0 flex-col">
                <span
                  class="truncate text-sm font-semibold"
                  :class="previewName ? 'text-brand-primary' : 'text-brand-muted-2'"
                >
                  {{ previewName || 'Untitled portfolio' }}
                </span>
                <span
                  class="truncate font-mono text-xs tabular-nums"
                  :class="previewCode ? 'text-brand-secondary' : 'text-brand-muted-2'"
                >
                  {{ previewCode || 'No ticker yet' }}
                </span>
              </div>
            </div>

            <div class="flex justify-end gap-2 border-t border-brand-border pt-4">
              <BaseButton
                variant="secondary"
                size="md"
                :disabled="isSubmitting"
                @click="requestClose"
              >
                Cancel
              </BaseButton>
              <BaseButton variant="primary" size="md" :loading="isSubmitting" @click="handleSubmit">
                Create portfolio
              </BaseButton>
            </div>
          </div>
        </BaseCard>
      </Transition>
    </div>
  </Transition>
</template>
