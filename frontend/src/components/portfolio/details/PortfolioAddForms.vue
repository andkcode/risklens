<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, toRef, watch } from 'vue';
import { usePortfolioAddForms } from '../../../composables/portfolio/usePortfolioAddForms';
import { useDialogFocus } from '../../../composables/ui/useDialogFocus';
import type { CryptoFormModel, StockFormModel } from '../../../types/portfolios';
import BaseCard from '../../base/BaseCard.vue';
import BaseButton from '../../base/BaseButton.vue';
import BaseInput from '../../base/BaseInput.vue';
import BaseSelect from '../../base/BaseSelect.vue';
import BaseDatePicker from '../../base/BaseDatePicker.vue';
import UiSegmented from '../../ui/UiSegmented.vue';
import BaseIcon from '../../icons/PortfolioIcons.vue';

const props = defineProps<{
  stockForm: StockFormModel;
  cryptoForm: CryptoFormModel;
  editingAssetType: 'stock' | 'crypto' | null;
  isSaving: boolean;
}>();

const emit = defineEmits<{
  (e: 'add-stock', form: StockFormModel): void;
  (e: 'add-crypto', form: CryptoFormModel): void;
  (e: 'cancel-edit'): void;
}>();

const { localStockForm, localCryptoForm, handleAddStock, handleAddCrypto } = usePortfolioAddForms(
  toRef(props, 'stockForm'),
  toRef(props, 'cryptoForm'),
  (form) => emit('add-stock', form),
  (form) => emit('add-crypto', form),
);

type AssetKind = 'stock' | 'crypto';

// Below lg only one form is shown at a time; editing locks the switch to the edited asset type.
const activeKind = ref<AssetKind>('stock');
const kindOptions: { value: AssetKind; label: string }[] = [
  { value: 'stock', label: 'Stock' },
  { value: 'crypto', label: 'Crypto' },
];

watch(
  () => props.editingAssetType,
  (assetType) => {
    if (assetType) activeKind.value = assetType;
  },
  { immediate: true },
);

const networkOptions = [
  { label: 'Ethereum (ERC-20)', value: 'ethereum' },
  { label: 'Solana (SPL)', value: 'solana' },
  { label: 'Bitcoin Network', value: 'bitcoin' },
  { label: 'Binance Smart Chain', value: 'bsc' },
];

// Below lg the form lives in a bottom sheet (modal); from lg it is an inline section.
const compactQuery = window.matchMedia('(width < 64rem)');
const isCompact = ref(compactQuery.matches);
const onCompactChange = (event: MediaQueryListEvent) => {
  isCompact.value = event.matches;
};

const sheetOpen = ref(false);
const sheetPanel = ref<HTMLElement | null>(null);
const isSheetModal = computed(() => isCompact.value && sheetOpen.value);

function openSheet() {
  sheetOpen.value = true;
}

function closeSheet() {
  sheetOpen.value = false;
}

const { onKeydown } = useDialogFocus({
  panel: sheetPanel,
  isOpen: isSheetModal,
  onClose: closeSheet,
  initialFocus: 'input:not([disabled])',
});

onMounted(() => compactQuery.addEventListener('change', onCompactChange));
onBeforeUnmount(() => compactQuery.removeEventListener('change', onCompactChange));

// Editing a position from the table must reveal the form on small screens,
// and leaving edit mode (save or cancel) closes the sheet again.
watch(
  () => props.editingAssetType,
  (assetType) => {
    if (assetType && isCompact.value) openSheet();
    else if (!assetType && sheetOpen.value) closeSheet();
  },
);

// The panel is mounted only when it is visible: always on lg+, and while the sheet is open below lg.
const isPanelMounted = computed(() => sheetOpen.value || !isCompact.value);

const sheetPanelClass = computed(() => [
  'flex flex-col',
  'lg:static lg:inset-auto lg:z-auto lg:mx-0 lg:mb-0 lg:max-h-none lg:max-w-none lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none',
  'fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-2xl border-t border-brand-border bg-brand-sidebar px-4 shadow-2xl sm:mx-auto sm:mb-4 sm:max-h-[calc(100dvh-2rem)] sm:max-w-xl sm:rounded-xl sm:border',
]);
</script>

<template>
  <div class="min-w-0">
    <!-- Below lg: a floating button above the tab bar opens the sheet from any scroll position -->
    <div class="lg:hidden">
      <BaseButton
        variant="primary"
        class="fixed right-4 bottom-[calc(var(--app-tabbar-h,0px)+1rem)] z-30 h-12 gap-2 rounded-full px-5 shadow-lg md:right-5"
        @click="openSheet"
      >
        <BaseIcon name="plus" />
        Add position
      </BaseButton>
    </div>

    <Transition name="fade">
      <div
        v-if="isSheetModal"
        class="fixed inset-0 z-40 bg-overlay backdrop-blur-sm lg:hidden"
        aria-hidden="true"
        @click="closeSheet"
      />
    </Transition>

    <Transition name="sheet">
      <div
        v-if="isPanelMounted"
        id="add-position-sheet"
        ref="sheetPanel"
        :class="sheetPanelClass"
        :role="isSheetModal ? 'dialog' : undefined"
        :aria-modal="isSheetModal ? 'true' : undefined"
        :aria-labelledby="isSheetModal ? 'add-position-title' : undefined"
        @keydown="onKeydown"
      >
        <!-- Sheet header stays on top while the form scrolls -->
        <div
          class="sticky top-0 z-10 -mx-4 flex flex-col gap-3 bg-brand-sidebar px-4 pt-2 pb-3 sm:pt-4 lg:hidden"
        >
          <span
            class="mx-auto h-1 w-10 rounded-full bg-brand-border-light sm:hidden"
            aria-hidden="true"
          />
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <h2 id="add-position-title" class="text-base font-bold text-brand-primary">
                {{ editingAssetType ? 'Edit position' : 'Add position' }}
              </h2>
              <p class="text-sm text-brand-secondary">
                {{
                  editingAssetType
                    ? `Changing a ${editingAssetType} holding`
                    : 'Add a holding to this portfolio'
                }}
              </p>
            </div>
            <BaseButton
              variant="ghost"
              size="icon"
              class="-mr-2 shrink-0"
              aria-label="Close position form"
              @click="closeSheet"
            >
              <BaseIcon name="close" />
            </BaseButton>
          </div>
          <UiSegmented
            v-if="!editingAssetType"
            v-model="activeKind"
            :options="kindOptions"
            label="Asset type"
            class="flex w-full *:flex-1"
          />
        </div>

        <div class="grid min-w-0 grid-cols-1 gap-4 pb-0 md:gap-6 lg:grid-cols-2">
          <!-- Stock form -->
          <BaseCard
            :title="isCompact ? undefined : 'Add new stock'"
            subtitle="Add an equity position to portfolio"
            :flush="isCompact"
            class="flex min-w-0 flex-col max-lg:overflow-visible max-lg:border-0 max-lg:bg-transparent max-lg:shadow-none"
            :class="activeKind !== 'stock' && 'max-lg:hidden'"
          >
            <template #icon>
              <BaseIcon name="stock" size="md" />
            </template>

            <div class="flex flex-1 flex-col gap-5">
              <div class="flex flex-col gap-3">
                <p class="text-xs font-semibold uppercase tracking-wider text-brand-secondary">
                  Asset
                </p>
                <div class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 @sm:gap-4">
                  <BaseInput
                    v-model="localStockForm.ticker"
                    label="Ticker symbol"
                    placeholder="AAPL"
                    :disabled="isSaving || editingAssetType === 'crypto'"
                    mono
                  />
                  <BaseInput
                    v-model="localStockForm.name"
                    label="Stock name"
                    placeholder="Apple Inc."
                    :max-length="100"
                    :disabled="isSaving || editingAssetType === 'crypto'"
                  />
                </div>
              </div>

              <div class="flex flex-col gap-3">
                <p class="text-xs font-semibold uppercase tracking-wider text-brand-secondary">
                  Purchase
                </p>
                <div class="grid grid-cols-2 gap-3 @sm:gap-4">
                  <BaseInput
                    v-model="localStockForm.quantity"
                    type="number"
                    min="0.00000001"
                    step="any"
                    label="Quantity"
                    placeholder="0"
                    :disabled="isSaving || editingAssetType === 'crypto'"
                    mono
                  />
                  <BaseInput
                    v-model="localStockForm.price"
                    type="number"
                    min="0.00000001"
                    step="any"
                    label="Purchase price"
                    placeholder="$ 0.00"
                    :disabled="isSaving || editingAssetType === 'crypto'"
                    mono
                  />
                  <BaseDatePicker
                    v-model="localStockForm.date"
                    class="col-span-2"
                    label="Date purchased"
                    :disabled="isSaving || editingAssetType === 'crypto'"
                  />
                </div>
              </div>

              <div
                class="sticky bottom-0 z-10 mt-auto flex gap-2 border-t border-brand-border bg-brand-sidebar pt-4 max-lg:-mx-4 max-lg:px-4 max-lg:pt-3 max-lg:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] lg:static lg:bg-transparent"
              >
                <BaseButton
                  variant="primary"
                  class="flex-1 gap-2"
                  :disabled="editingAssetType === 'crypto'"
                  :loading="isSaving && editingAssetType !== 'crypto'"
                  @click="handleAddStock"
                >
                  <BaseIcon name="plus" />
                  {{ editingAssetType === 'stock' ? 'Save stock changes' : 'Add stock' }}
                </BaseButton>
                <BaseButton
                  v-if="editingAssetType === 'stock'"
                  variant="secondary"
                  :disabled="isSaving"
                  @click="$emit('cancel-edit')"
                >
                  Cancel edit
                </BaseButton>
              </div>
            </div>
          </BaseCard>

          <!-- Crypto form -->
          <BaseCard
            :title="isCompact ? undefined : 'Add new cryptocurrency'"
            subtitle="Add an on-chain asset to portfolio"
            :flush="isCompact"
            class="flex min-w-0 flex-col max-lg:overflow-visible max-lg:border-0 max-lg:bg-transparent max-lg:shadow-none"
            :class="activeKind !== 'crypto' && 'max-lg:hidden'"
          >
            <template #icon>
              <BaseIcon name="crypto" size="md" />
            </template>

            <div class="flex flex-1 flex-col gap-5">
              <div class="flex flex-col gap-3">
                <p class="text-xs font-semibold uppercase tracking-wider text-brand-secondary">
                  Asset
                </p>
                <div class="grid grid-cols-1 gap-4 @sm:grid-cols-2">
                  <BaseInput
                    v-model="localCryptoForm.search"
                    label="Coin / token search"
                    placeholder="Search BTC, ETH..."
                    :disabled="isSaving || editingAssetType === 'stock'"
                  />
                  <BaseInput
                    v-model="localCryptoForm.name"
                    label="Cryptocurrency name"
                    placeholder="Bitcoin"
                    :max-length="100"
                    :disabled="isSaving || editingAssetType === 'stock'"
                  />
                </div>
              </div>

              <div class="flex flex-col gap-3">
                <p class="text-xs font-semibold uppercase tracking-wider text-brand-secondary">
                  Purchase
                </p>
                <div class="grid grid-cols-2 gap-3 @sm:gap-4">
                  <BaseInput
                    v-model="localCryptoForm.quantity"
                    type="number"
                    min="0.00000001"
                    step="any"
                    label="Quantity"
                    placeholder="0.00"
                    :disabled="isSaving || editingAssetType === 'stock'"
                    mono
                  />
                  <BaseInput
                    v-model="localCryptoForm.price"
                    type="number"
                    min="0.00000001"
                    step="any"
                    label="Price per coin"
                    placeholder="$ 0.00"
                    :disabled="isSaving || editingAssetType === 'stock'"
                    mono
                  />
                  <!-- Network select: same control height as the inputs -->
                  <div class="col-span-2 flex flex-col gap-1.5">
                    <label id="crypto-network-label" class="ui-field-label"> Select network </label>
                    <BaseSelect
                      v-model="localCryptoForm.network"
                      :options="networkOptions"
                      aria-labelledby="crypto-network-label"
                      placeholder="Choose network"
                      :disabled="isSaving || editingAssetType === 'stock'"
                    />
                  </div>
                </div>
              </div>

              <div
                class="sticky bottom-0 z-10 mt-auto flex gap-2 border-t border-brand-border bg-brand-sidebar pt-4 max-lg:-mx-4 max-lg:px-4 max-lg:pt-3 max-lg:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] lg:static lg:bg-transparent"
              >
                <BaseButton
                  variant="primary"
                  class="flex-1 gap-2"
                  :disabled="editingAssetType === 'stock'"
                  :loading="isSaving && editingAssetType !== 'stock'"
                  @click="handleAddCrypto"
                >
                  <BaseIcon name="plus" />
                  {{ editingAssetType === 'crypto' ? 'Save crypto changes' : 'Add crypto' }}
                </BaseButton>
                <BaseButton
                  v-if="editingAssetType === 'crypto'"
                  variant="secondary"
                  :disabled="isSaving"
                  @click="$emit('cancel-edit')"
                >
                  Cancel edit
                </BaseButton>
              </div>
            </div>
          </BaseCard>
        </div>
      </div>
    </Transition>
  </div>
</template>
