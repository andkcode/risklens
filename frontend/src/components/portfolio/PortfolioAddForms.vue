<script setup lang="ts">
import { toRef } from 'vue';
import { usePortfolioAddForms } from '../../composables/portfolio/usePortfolioAddForms';
import type { CryptoFormModel, StockFormModel } from '../../types/portfolios';
import BaseCard from '../BaseCard.vue';
import BaseButton from '../BaseButton.vue';
import BaseInput from '../BaseInput.vue';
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
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 my-6">
    <!-- Add New Stock Card -->
    <BaseCard variant="standard" class="p-5 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-bold text-white tracking-tight">Add new stock</h3>
            <p class="text-[11px] text-brand-secondary mt-0.5">
              Add an equity position to portfolio
            </p>
          </div>
          <div
            class="size-8 rounded-lg bg-brand-sidebar border border-brand-border flex items-center justify-center text-brand-accent"
          >
            <BaseIcon name="stock" />
          </div>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseInput
              v-model="localStockForm.ticker"
              label="Ticker symbol"
              placeholder="AAPL"
              :disabled="isSaving || editingAssetType === 'crypto'"
              mono
            />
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
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <BaseInput
              v-model="localStockForm.date"
              type="date"
              label="Date purchased"
              :disabled="isSaving || editingAssetType === 'crypto'"
              mono
            />
          </div>
        </div>
      </div>

      <div class="mt-6 pt-4 border-t border-brand-border">
        <BaseButton
          variant="primary"
          class="w-full py-2 bg-brand-accent hover:bg-blue-600 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(47,112,223,0.3)] transition-colors"
          :disabled="editingAssetType === 'crypto'"
          :loading="isSaving && editingAssetType !== 'crypto'"
          @click="handleAddStock"
        >
          <BaseIcon name="plus" />
          {{ editingAssetType === 'stock' ? 'Save stock changes' : 'Add stock' }}
        </BaseButton>
      </div>
    </BaseCard>

    <!-- Add New Cryptocurrency Card -->
    <BaseCard variant="standard" class="p-5 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-bold text-white tracking-tight">Add new cryptocurrency</h3>
            <p class="text-[11px] text-brand-secondary mt-0.5">
              Add an on-chain asset to portfolio
            </p>
          </div>
          <div
            class="size-8 rounded-lg bg-brand-sidebar border border-brand-border flex items-center justify-center text-purple-400"
          >
            <BaseIcon name="crypto" />
          </div>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseInput
              v-model="localCryptoForm.search"
              label="Coin / token search"
              placeholder="Search BTC, ETH..."
              :disabled="isSaving || editingAssetType === 'stock'"
            />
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
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <!-- Network Select -->
            <div class="flex flex-col gap-1.5">
              <label class="text-[9px] font-medium text-[#aeb6c0] uppercase tracking-wider">
                Select network
              </label>
              <div
                class="relative flex items-center h-10 px-3 bg-brand-surface border border-brand-border rounded-md transition-all focus-within:border-brand-accent"
              >
                <select
                  v-model="localCryptoForm.network"
                  :disabled="isSaving || editingAssetType === 'stock'"
                  class="w-full bg-transparent border-0 outline-0 text-[11px] text-white appearance-none cursor-pointer"
                >
                  <option value="" disabled class="bg-brand-surface text-brand-muted">
                    Choose network
                  </option>
                  <option value="ethereum" class="bg-brand-surface text-white">
                    Ethereum (ERC-20)
                  </option>
                  <option value="solana" class="bg-brand-surface text-white">Solana (SPL)</option>
                  <option value="bitcoin" class="bg-brand-surface text-white">
                    Bitcoin Network
                  </option>
                  <option value="bsc" class="bg-brand-surface text-white">
                    Binance Smart Chain
                  </option>
                </select>
                <div
                  class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-brand-muted"
                >
                  <svg class="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-6 pt-4 border-t border-brand-border">
        <BaseButton
          variant="primary"
          class="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(124,58,237,0.3)] transition-colors"
          :disabled="editingAssetType === 'stock'"
          :loading="isSaving && editingAssetType !== 'stock'"
          @click="handleAddCrypto"
        >
          <BaseIcon name="plus" />
          {{ editingAssetType === 'crypto' ? 'Save crypto changes' : 'Add crypto' }}
        </BaseButton>
      </div>
    </BaseCard>
    <div v-if="editingAssetType" class="lg:col-span-2 flex justify-end">
      <BaseButton variant="secondary" size="sm" @click="$emit('cancel-edit')"
        >Cancel edit</BaseButton
      >
    </div>
  </div>
</template>
