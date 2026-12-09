<script setup lang="ts">
import { toRef } from 'vue';
import { usePortfolioAddForms } from '../../composables/portfolio/usePortfolioAddForms';
import type { CryptoFormModel, StockFormModel } from '../../types/portfolios';
import BaseCard from '../BaseCard.vue';
import BaseButton from '../BaseButton.vue';
import BaseInput from '../BaseInput.vue';
import BaseSelect from '../BaseSelect.vue';
import BaseDatePicker from '../BaseDatePicker.vue';
import BaseIcon from '../icons/PortfolioIcons.vue';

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

const networkOptions = [
  { label: 'Ethereum (ERC-20)', value: 'ethereum' },
  { label: 'Solana (SPL)', value: 'solana' },
  { label: 'Bitcoin Network', value: 'bitcoin' },
  { label: 'Binance Smart Chain', value: 'bsc' },
];
</script>

<template>
  <div class="portfolio-add-forms-grid my-4 grid min-w-0 grid-cols-1 gap-4 sm:my-5 sm:gap-5">
    <!-- Add New Stock Card -->
    <BaseCard
      variant="standard"
      class="dashboard-item-enter flex min-w-0 flex-col justify-between"
      style="--dashboard-item-index: 0"
    >
      <div>
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-bold text-white tracking-tight">Add new stock</h3>
            <p class="text-[11px] text-brand-secondary mt-0.5">
              Add an equity position to portfolio
            </p>
          </div>
          <div
            class="portfolio-add-form-icon size-9 sm:size-10 lg:size-12 rounded-lg bg-brand-sidebar border border-brand-border flex items-center justify-center text-brand-accent"
          >
            <BaseIcon name="stock" />
          </div>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseInput
              v-model="localStockForm.ticker"
              class="portfolio-add-form-control"
              label="Ticker symbol"
              placeholder="AAPL"
              :disabled="isSaving || editingAssetType === 'crypto'"
              mono
            />
            <BaseInput
              v-model="localStockForm.quantity"
              class="portfolio-add-form-control"
              type="number"
              min="0.00000001"
              step="any"
              label="Quantity"
              placeholder="0"
              :disabled="isSaving || editingAssetType === 'crypto'"
              mono
            />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseInput
              v-model="localStockForm.name"
              class="portfolio-add-form-control sm:col-span-2"
              label="Stock name"
              placeholder="Apple Inc."
              :max-length="100"
              :disabled="isSaving || editingAssetType === 'crypto'"
            />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseInput
              v-model="localStockForm.price"
              class="portfolio-add-form-control"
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
              class="portfolio-add-form-control"
              label="Date purchased"
              :disabled="isSaving || editingAssetType === 'crypto'"
            />
          </div>
        </div>
      </div>

      <div class="mt-6 flex gap-2 border-t border-brand-border pt-4">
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
    </BaseCard>

    <!-- Add New Cryptocurrency Card -->
    <BaseCard
      variant="standard"
      class="dashboard-item-enter flex min-w-0 flex-col justify-between"
      style="--dashboard-item-index: 1"
    >
      <div>
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-bold text-white tracking-tight">Add new cryptocurrency</h3>
            <p class="text-[11px] text-brand-secondary mt-0.5">
              Add an on-chain asset to portfolio
            </p>
          </div>
          <div
            class="portfolio-add-form-icon size-9 sm:size-10 lg:size-12 rounded-lg bg-brand-sidebar border border-brand-border flex items-center justify-center text-data-violet"
          >
            <BaseIcon name="crypto" />
          </div>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseInput
              v-model="localCryptoForm.search"
              class="portfolio-add-form-control"
              label="Coin / token search"
              placeholder="Search BTC, ETH..."
              :disabled="isSaving || editingAssetType === 'stock'"
            />
            <BaseInput
              v-model="localCryptoForm.quantity"
              class="portfolio-add-form-control"
              type="number"
              min="0.00000001"
              step="any"
              label="Quantity"
              placeholder="0.00"
              :disabled="isSaving || editingAssetType === 'stock'"
              mono
            />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseInput
              v-model="localCryptoForm.name"
              class="portfolio-add-form-control sm:col-span-2"
              label="Cryptocurrency name"
              placeholder="Bitcoin"
              :max-length="100"
              :disabled="isSaving || editingAssetType === 'stock'"
            />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseInput
              v-model="localCryptoForm.price"
              class="portfolio-add-form-control"
              type="number"
              min="0.00000001"
              step="any"
              label="Price per coin"
              placeholder="$ 0.00"
              :disabled="isSaving || editingAssetType === 'stock'"
              mono
            />
            <!-- Network Select -->
            <div class="flex flex-col gap-1.5">
              <label
                id="crypto-network-label"
                class="text-xs font-medium text-brand-secondary uppercase tracking-wider"
              >
                Select network
              </label>
              <BaseSelect
                v-model="localCryptoForm.network"
                class="portfolio-add-form-control"
                :options="networkOptions"
                aria-labelledby="crypto-network-label"
                placeholder="Choose network"
                :disabled="isSaving || editingAssetType === 'stock'"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="mt-6 flex gap-2 border-t border-brand-border pt-4">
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
    </BaseCard>
  </div>
</template>

<style src="./PortfolioAddForms.css"></style>
