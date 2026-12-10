<script setup lang="ts">
import { useLoginForm } from '../composables/auth/useLoginForm';
import BaseButton from '../components/BaseButton.vue';
import BaseInput from '../components/BaseInput.vue';
import BaseCard from '../components/BaseCard.vue';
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
  <div class="auth-screen flex min-h-screen flex-col bg-brand-bg text-brand-primary">
    <!-- 1. TOP HEADER -->
    <header
      class="auth-header flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-brand-border bg-brand-card px-4 py-2 sm:px-6 lg:px-8"
    >
      <div class="flex max-w-full min-w-0 flex-wrap items-center gap-3">
        <AuthIcon name="logo" />
      </div>

      <div class="flex min-w-0 items-center gap-2 text-xs font-medium text-brand-secondary">
        <AuthIcon name="security" class="text-market-success shrink-0" />
        <span class="min-w-0 overflow-wrap-anywhere">256-bit encrypted session</span>
      </div>
    </header>

    <!-- 2. MAIN CONTENT -->
    <main
      class="auth-main relative flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8"
    >
      <BaseCard variant="auth" class="auth-panel w-full">
        <!-- Card header -->
        <div class="auth-intro mb-6 text-center">
          <div
            class="auth-brand-icon mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-brand-surface text-brand-accent border border-brand-border"
          >
            <AuthIcon name="lock" :size="24" />
          </div>
          <span class="text-xs font-semibold uppercase tracking-wider text-brand-accent">
            Secure client access
          </span>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-brand-primary">Welcome back</h1>
          <p class="mt-2 text-sm text-brand-secondary">
            Sign in to monitor exposure, stress-test positions, and manage portfolio risk.
          </p>
        </div>

        <!-- General authentication error -->
        <div
          v-if="generalError"
          class="mb-4 rounded-lg bg-market-danger/10 border border-market-danger/20 p-3 text-xs text-market-danger text-center font-medium"
        >
          {{ generalError }}
        </div>

        <!-- Login form -->
        <form class="auth-form space-y-4" novalidate @submit.prevent="handleSubmit">
          <!-- Email field -->
          <div class="space-y-1">
            <BaseInput
              v-model="email"
              label="Email address or username"
              type="text"
              placeholder="name@company.com"
              :error="emailError"
            >
              <template #prefix>
                <AuthIcon name="mail" :size="16" class="text-brand-secondary mr-2.5 shrink-0" />
              </template>
            </BaseInput>
          </div>

          <!-- Password field -->
          <div class="space-y-1">
            <BaseInput
              v-model="password"
              label="Password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter your password"
              :error="passwordError"
            >
              <template #prefix>
                <AuthIcon name="lock" :size="16" class="text-brand-secondary mr-2.5 shrink-0" />
              </template>

              <template #suffix>
                <button
                  type="button"
                  class="text-brand-secondary hover:text-brand-primary transition-colors"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  @click="togglePasswordVisibility"
                >
                  <AuthIcon :name="showPassword ? 'eye-off' : 'eye'" :size="16" />
                </button>
              </template>
            </BaseInput>
          </div>

          <div class="flex items-center justify-between text-sm">
            <BaseInput v-model="rememberMe" label="Remember me" type="checkbox" />
            <button type="button" class="font-medium text-brand-accent hover:underline">
              Forgot password?
            </button>
          </div>

          <BaseButton
            variant="primary"
            class="w-full mt-2"
            size="md"
            type="submit"
            :disabled="isLoading"
          >
            <span>{{ isLoading ? 'Authenticating...' : 'Sign in securely' }}</span>
          </BaseButton>
        </form>

        <!-- Mock mode only: one-click login without a backend -->
        <div
          v-if="mocksEnabled"
          class="mt-4 rounded-lg border border-dashed border-brand-accent/40 bg-brand-surface p-3 text-center text-xs text-brand-secondary"
        >
          <p class="mb-2">
            <span class="font-semibold text-brand-accent">Mock mode</span> · {{ demoUser.email }} /
            {{ demoUser.password }}
          </p>
          <BaseButton
            variant="secondary"
            class="w-full"
            size="md"
            type="button"
            :disabled="isLoading"
            @click="loginAsDemo"
          >
            <span>Sign in as demo user</span>
          </BaseButton>
        </div>

        <div class="auth-switch mt-6 text-center text-sm text-brand-secondary">
          <span>Don't have an account?</span>
          <button
            type="button"
            class="ml-1 font-semibold text-brand-accent hover:underline"
            @click="register"
          >
            Register now
          </button>
        </div>
      </BaseCard>
    </main>

    <!-- 3. FOOTER -->
    <footer class="auth-footer py-4 text-center text-xs text-brand-secondary">
      <span>SOC 2 Type II · FINRA-grade security · Privacy-first analytics</span>
    </footer>
  </div>
</template>

<style src="../assets/styles/auth.css"></style>
