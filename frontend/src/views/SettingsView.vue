<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useRiskStore } from '../stores/risk';
import { useToastStore } from '../stores/toast';
import { useSettings } from '../composables/settings/useSettings';
import { getInitials } from '../composables/layout/useAppLayout';
import type { RiskMethod } from '../types/risk';
import PageHeader from '../components/layout/PageHeader.vue';
import BaseCard from '../components/base/BaseCard.vue';
import BaseButton from '../components/base/BaseButton.vue';
import UiSegmented from '../components/ui/UiSegmented.vue';
import UiSwitch from '../components/ui/UiSwitch.vue';

const auth = useAuthStore();
const toast = useToastStore();
const risk = useRiskStore();
const router = useRouter();
const { settings, reset } = useSettings();

const fullName = computed(() => auth.user?.fullName || 'User');
const email = computed(() => auth.user?.email || 'no data');
const initials = computed(() => getInitials(auth.user?.fullName));
const role = computed(() => auth.user?.role ?? '');

const methodOptions: { label: string; value: RiskMethod }[] = [
  { label: 'Scoring', value: 'SCORING' },
  { label: 'Historical VaR', value: 'HISTORICAL_VAR' },
];

const methodHint = computed(() =>
  settings.defaultMethod === 'SCORING'
    ? 'Rule-based 0–100 score from concentration, volatility and correlation.'
    : 'Potential loss estimated from how the portfolio behaved in the past.',
);

// Apply the new default right away, not only after a reload
watch(
  () => settings.defaultMethod,
  (method) => {
    risk.riskMethod = method;
  },
);

function resetDefaults() {
  reset();
  toast.success('Preferences restored to defaults.', 'Settings');
}

function signOut() {
  auth.logout();
  void router.push({ name: 'login' });
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      overline="Account"
      title="Settings"
      description="Manage your account and application preferences."
      class="ui-enter"
    />

    <div class="grid items-stretch gap-4 md:gap-6 lg:grid-cols-2">
      <!-- Profile -->
      <BaseCard
        as="section"
        title="Profile"
        subtitle="How you appear in RiskLens"
        class="ui-enter"
        style="--enter-delay: 40ms"
      >
        <div class="flex items-center gap-4">
          <span
            class="grid size-14 shrink-0 place-items-center rounded-full bg-brand-accent-soft text-lg font-semibold text-brand-accent ring-1 ring-brand-accent/25 ring-inset"
            aria-hidden="true"
          >
            {{ initials }}
          </span>
          <div class="min-w-0">
            <p class="truncate text-base font-semibold text-brand-primary">{{ fullName }}</p>
            <p class="truncate text-sm text-brand-secondary">{{ email }}</p>
          </div>
        </div>

        <dl class="mt-5 divide-y divide-brand-border/60 border-t border-brand-border/60 text-sm">
          <div class="flex items-center justify-between gap-4 py-3">
            <dt class="text-brand-secondary">Full name</dt>
            <dd class="truncate font-medium text-brand-primary">{{ fullName }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4 py-3">
            <dt class="text-brand-secondary">Email</dt>
            <dd class="truncate font-medium text-brand-primary">{{ email }}</dd>
          </div>
          <div v-if="role" class="flex items-center justify-between gap-4 py-3 pb-0">
            <dt class="text-brand-secondary">Role</dt>
            <dd class="font-medium text-brand-primary capitalize">{{ role.toLowerCase() }}</dd>
          </div>
        </dl>
      </BaseCard>

      <!-- Preferences -->
      <BaseCard
        as="section"
        title="Preferences"
        subtitle="Defaults for new risk calculations"
        class="ui-enter"
        style="--enter-delay: 80ms"
      >
        <div class="flex flex-1 flex-col gap-2">
          <span id="settings-method-label" class="ui-field-label">Default calculation method</span>
          <UiSegmented
            v-model="settings.defaultMethod"
            :options="methodOptions"
            label="Default calculation method"
            mode="radio"
            class="min-h-11 w-full items-stretch *:flex-1 *:justify-center sm:w-fit"
          />
          <p class="text-xs text-brand-secondary">{{ methodHint }}</p>
        </div>

        <div class="mt-5 flex justify-end border-t border-brand-border/60 pt-4">
          <BaseButton variant="ghost" size="sm" @click="resetDefaults"
            >Reset to defaults</BaseButton
          >
        </div>
      </BaseCard>

      <!-- Notifications -->
      <BaseCard
        as="section"
        title="Notifications"
        subtitle="Choose what is worth your attention"
        class="ui-enter"
        style="--enter-delay: 120ms"
      >
        <UiSwitch
          v-model="settings.highRiskAlerts"
          label="High risk alerts"
          hint="When a portfolio moves into the High zone."
        />
        <UiSwitch
          v-model="settings.assessmentDone"
          label="Assessment finished"
          hint="When a risk calculation completes."
        />
        <UiSwitch
          v-model="settings.weeklyDigest"
          label="Weekly digest"
          hint="Value and risk changes, once a week."
        />
      </BaseCard>

      <!-- Session -->
      <BaseCard
        as="section"
        title="Session"
        subtitle="Access to this device"
        class="ui-enter"
        style="--enter-delay: 160ms"
      >
        <p class="text-sm text-brand-secondary">
          You are signed in as <span class="font-medium text-brand-primary">{{ email }}</span
          >. Sign out to end the session on this device.
        </p>
        <div class="mt-5 flex border-t border-brand-border/60 pt-4 lg:mt-auto">
          <BaseButton variant="danger" size="md" class="w-full sm:w-auto" @click="signOut">
            Sign out
          </BaseButton>
        </div>
      </BaseCard>
    </div>
  </div>
</template>
