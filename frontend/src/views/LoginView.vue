<script setup lang="ts">
import { useLoginForm } from '../composables/auth/useLoginForm';
import BaseButton from '../components/base/BaseButton.vue';
import BaseInput from '../components/base/BaseInput.vue';
import AuthLayout from '../components/auth/AuthLayout.vue';
import AuthHeading from '../components/auth/AuthHeading.vue';
import PasswordToggle from '../components/auth/PasswordToggle.vue';
import AuthIcon from '../components/icons/AuthIcons.vue';

const {
  email,
  password,
  showPassword,
  rememberMe,
  emailError,
  passwordError,
  generalError,
  isLoading,
  togglePasswordVisibility,
  handleSubmit,
  register,
  mocksEnabled,
  demoUser,
  loginAsDemo,
} = useLoginForm();
</script>

<template>
  <AuthLayout logo-to="/login">
    <AuthHeading
      icon="security"
      title="Welcome back"
      description="Sign in to monitor exposure, stress‑test positions and manage portfolio risk."
    />

    <!-- General authentication error -->
    <div
      v-if="generalError"
      role="alert"
      class="mb-4 rounded-lg border border-market-danger/20 bg-market-danger/10 p-3 text-center text-sm font-medium text-market-danger"
    >
      {{ generalError }}
    </div>

    <!-- Login form -->
    <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
      <BaseInput
        v-model="email"
        label="Email address or username"
        type="text"
        auto-complete="email"
        input-mode="email"
        placeholder="name@company.com"
        :error="emailError"
      >
        <template #prefix>
          <AuthIcon name="mail" :size="16" class="mr-2.5 shrink-0 text-brand-secondary" />
        </template>
      </BaseInput>

      <BaseInput
        v-model="password"
        label="Password"
        :type="showPassword ? 'text' : 'password'"
        auto-complete="current-password"
        placeholder="Enter your password"
        :error="passwordError"
      >
        <template #prefix>
          <AuthIcon name="lock" :size="16" class="mr-2.5 shrink-0 text-brand-secondary" />
        </template>

        <template #suffix>
          <PasswordToggle :visible="showPassword" @toggle="togglePasswordVisibility" />
        </template>
      </BaseInput>

      <BaseInput v-model="rememberMe" label="Remember me" type="checkbox" />

      <BaseButton
        variant="primary"
        class="mt-2 w-full"
        size="lg"
        type="submit"
        :disabled="isLoading"
      >
        <span>{{ isLoading ? 'Authenticating...' : 'Sign in securely' }}</span>
      </BaseButton>
    </form>

    <!-- Mock mode only: one-click login without a backend -->
    <div
      v-if="mocksEnabled"
      class="mt-4 rounded-lg border border-dashed border-brand-accent/40 bg-brand-surface p-3 text-center text-sm text-brand-secondary"
    >
      <p class="mb-2">
        <span class="font-semibold text-brand-accent">Mock mode</span> · {{ demoUser.email }} /
        {{ demoUser.password }}
      </p>
      <BaseButton
        variant="secondary"
        class="w-full"
        size="lg"
        type="button"
        :disabled="isLoading"
        @click="loginAsDemo"
      >
        <span>Sign in as demo user</span>
      </BaseButton>
    </div>

    <div
      class="mt-6 border-t border-brand-border pt-5 text-center text-sm text-brand-secondary sm:text-base"
    >
      <span>Don't have an account?</span>
      <button
        type="button"
        class="ml-1 rounded font-semibold text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-focus"
        @click="register"
      >
        Register now
      </button>
    </div>
  </AuthLayout>
</template>
