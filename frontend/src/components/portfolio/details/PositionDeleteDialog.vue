<script setup lang="ts">
import { computed, ref } from 'vue';
import type { PortfolioPosition } from '../../../types/portfolios';
import { useDialogFocus } from '../../../composables/ui/useDialogFocus';
import { useSheetViewport } from '../../../composables/ui/useSheetViewport';
import BaseButton from '../../base/BaseButton.vue';
import BaseCard from '../../base/BaseCard.vue';
import PortfolioIcon from '../../icons/PortfolioIcons.vue';

const props = defineProps<{
  position: PortfolioPosition | null;
  isSubmitting: boolean;
  error?: string | null;
}>();

const emit = defineEmits<{
  (event: 'close'): void;
  (event: 'confirm'): void;
}>();

const overlay = ref<HTMLElement | null>(null);
const isSheet = useSheetViewport();

function requestClose() {
  if (!props.isSubmitting) emit('close');
}

const { onKeydown } = useDialogFocus({
  panel: overlay,
  isOpen: computed(() => Boolean(props.position)),
  onClose: requestClose,
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="position"
      ref="overlay"
      class="fixed inset-0 z-50 flex items-end justify-center bg-overlay backdrop-blur-sm sm:items-center sm:p-4"
      @click.self="requestClose"
      @keydown="onKeydown"
    >
      <Transition :name="isSheet ? 'sheet' : 'pop'" appear>
        <BaseCard
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-position-title"
          aria-describedby="delete-position-description"
          variant="standard"
          class="w-full space-y-4 rounded-b-none rounded-t-xl border-market-danger/30 pb-[env(safe-area-inset-bottom,0px)] shadow-2xl sm:max-w-md sm:rounded-xl"
        >
          <div class="flex items-start gap-3">
            <span
              class="grid size-9 shrink-0 place-items-center rounded-lg bg-market-danger/10 text-market-danger ring-1 ring-inset ring-market-danger/30"
              aria-hidden="true"
            >
              <PortfolioIcon name="warning" size="md" />
            </span>
            <div class="min-w-0">
              <h2 id="delete-position-title" class="text-base font-bold text-brand-primary">
                Delete position?
              </h2>
              <p id="delete-position-description" class="mt-1 text-sm text-brand-secondary">
                Are you sure you want to delete
                <span class="font-semibold text-brand-primary"
                  >{{ position.name }} ({{ position.ticker }})</span
                >? This action cannot be undone.
              </p>
            </div>
          </div>

          <p
            v-if="error"
            class="rounded-md bg-market-danger/10 p-3 text-sm text-market-danger"
            role="alert"
          >
            {{ error }}
          </p>

          <div class="flex justify-end gap-2 pt-1">
            <BaseButton
              variant="secondary"
              size="sm"
              :disabled="isSubmitting"
              @click="requestClose"
            >
              Cancel
            </BaseButton>
            <BaseButton
              variant="danger"
              size="sm"
              :loading="isSubmitting"
              @click="$emit('confirm')"
            >
              Delete position
            </BaseButton>
          </div>
        </BaseCard>
      </Transition>
    </div>
  </Transition>
</template>
