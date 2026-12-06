<script setup lang="ts">
import { useRegisterForm } from '../composables/auth/useRegisterForm';
import BaseButton from '../components/BaseButton.vue';
import BaseInput from '../components/BaseInput.vue';
import BaseCard from '../components/BaseCard.vue';
import PasswordRequirements from '../components/PasswordRequirements.vue';
import AuthIcon from '../components/icons/AuthIcons.vue';

const {
  fullName,
  email,
  password,
  confirmPassword,
  showPassword,
  showConfirmPassword,
  agreeTerms,
  agreePrivacy,
  isPasswordFocused,
  fullNameError,
  emailError,
  passwordError,
  confirmPasswordError,
  termsError,
  generalError,
  isLoading,
  togglePasswordVisibility,
  toggleConfirmPasswordVisibility,
  setPasswordFocus,
  hasMinLength,
  hasUpperCase,
  hasNumber,
  hasSpecialChar,
  handleRegister,
  goToLogin,
} = useRegisterForm();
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
      class="auth-main auth-register-main relative flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8"
    >
      <BaseCard variant="auth" class="auth-panel auth-register-panel w-full">
        <!-- Card header -->
        <div class="auth-intro mb-6 text-center">
          <div
            class="auth-brand-icon mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-brand-surface text-brand-accent border border-brand-border"
          >
            <AuthIcon name="user" :size="24" />
          </div>
          <span class="text-xs font-semibold uppercase tracking-wider text-brand-accent">
            Portfolio intelligence
          </span>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-brand-primary">
            Create your account
          </h1>
          <p class="mt-2 text-sm text-brand-secondary">
            Start monitoring portfolio exposure and downside risk with institutional-grade
            analytics.
          </p>
        </div>

        <!-- General error -->
        <div
          v-if="generalError"
          class="mb-4 rounded-lg bg-market-danger/10 border border-market-danger/20 p-3 text-xs text-market-danger text-center font-medium"
        >
          {{ generalError }}
        </div>

        <!-- Registration form -->
        <form
          class="auth-form auth-register-form space-y-4"
          novalidate
          @submit.prevent="handleRegister"
        >
          <!-- Full name field -->
          <div class="auth-register-field space-y-1">
            <BaseInput
              v-model="fullName"
              label="Full name"
              type="text"
              placeholder="John Doe"
              :error="fullNameError"
            >
              <template #prefix>
                <AuthIcon name="user" :size="16" class="text-brand-secondary mr-2.5 shrink-0" />
              </template>
            </BaseInput>
          </div>

          <!-- Email field -->
          <div class="auth-register-field space-y-1">
            <BaseInput
              v-model="email"
              label="Email address"
              type="email"
              placeholder="name@company.com"
              :error="emailError"
            >
              <template #prefix>
                <AuthIcon name="mail" :size="16" class="text-brand-secondary mr-2.5 shrink-0" />
              </template>
            </BaseInput>
          </div>

          <!-- Password field -->
          <div class="auth-register-field space-y-1">
            <!-- Wrapper to track password field focus -->
            <div @focusin="setPasswordFocus(true)" @focusout="setPasswordFocus(false)">
              <BaseInput
                v-model="password"
                label="Password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Minimum 8 characters"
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
            <PasswordRequirements
              v-if="isPasswordFocused || password.length > 0"
              class="auth-password-requirements"
              :has-min-length="hasMinLength"
              :has-upper-case="hasUpperCase"
              :has-number="hasNumber"
              :has-special-char="hasSpecialChar"
            />
          </div>

          <!-- Confirm password field -->
          <div class="auth-register-field space-y-1">
            <BaseInput
              v-model="confirmPassword"
              label="Confirm password"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="Re-enter your password"
              :error="confirmPasswordError"
            >
              <template #prefix>
                <AuthIcon name="lock" :size="16" class="text-brand-secondary mr-2.5 shrink-0" />
              </template>
              <template #suffix>
                <button
                  type="button"
                  class="text-brand-secondary hover:text-brand-primary transition-colors"
                  :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
                  @click="toggleConfirmPasswordVisibility"
                >
                  <AuthIcon :name="showConfirmPassword ? 'eye-off' : 'eye'" :size="16" />
                </button>
              </template>
            </BaseInput>
          </div>

          <!-- Terms agreements checkboxes -->
          <div class="auth-register-wide space-y-2 pt-1">
            <BaseInput
              v-model="agreeTerms"
              label="I agree to the Terms of Service"
              type="checkbox"
              :error="termsError"
            />
            <BaseInput
              v-model="agreePrivacy"
              label="I acknowledge the Privacy Policy"
              type="checkbox"
            />
          </div>

          <!-- Submit button -->
          <BaseButton
            variant="primary"
            class="auth-register-wide w-full mt-2"
            size="md"
            type="submit"
            :disabled="isLoading"
          >
            <span>{{ isLoading ? 'Creating account...' : 'Create account' }}</span>
          </BaseButton>
        </form>

        <!-- Navigate to login screen -->
        <div class="auth-switch mt-6 text-center text-sm text-brand-secondary">
          <span>Already have an account?</span>
          <button
            type="button"
            class="ml-1 font-semibold text-brand-accent hover:underline"
            @click="goToLogin"
          >
            Login here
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
