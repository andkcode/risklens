<script setup lang="ts">
import { useRegisterForm } from '../composables/auth/useRegisterForm';
import BaseButton from '../components/base/BaseButton.vue';
import BaseInput from '../components/base/BaseInput.vue';
import AuthLayout from '../components/auth/AuthLayout.vue';
import AuthHeading from '../components/auth/AuthHeading.vue';
import PasswordToggle from '../components/auth/PasswordToggle.vue';
import PasswordRequirements from '../components/auth/PasswordRequirements.vue';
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
  <AuthLayout logo-to="/register">
    <AuthHeading
      icon="user"
      title="Create your account"
      description="Start monitoring portfolio exposure and downside risk with institutional-grade analytics."
    />

    <!-- General error -->
    <div
      v-if="generalError"
      role="alert"
      class="mb-4 rounded-lg border border-market-danger/20 bg-market-danger/10 p-3 text-center text-sm font-medium text-market-danger"
    >
      {{ generalError }}
    </div>

    <!-- Registration form -->
    <form class="space-y-4" novalidate @submit.prevent="handleRegister">
      <BaseInput
        v-model="fullName"
        label="Full name"
        type="text"
        auto-complete="name"
        placeholder="John Doe"
        :error="fullNameError"
      >
        <template #prefix>
          <AuthIcon name="user" :size="16" class="mr-2.5 shrink-0 text-brand-secondary" />
        </template>
      </BaseInput>

      <BaseInput
        v-model="email"
        label="Email address"
        type="email"
        auto-complete="email"
        input-mode="email"
        placeholder="name@company.com"
        :error="emailError"
      >
        <template #prefix>
          <AuthIcon name="mail" :size="16" class="mr-2.5 shrink-0 text-brand-secondary" />
        </template>
      </BaseInput>

      <div>
        <!-- Wrapper to track password field focus -->
        <div @focusin="setPasswordFocus(true)" @focusout="setPasswordFocus(false)">
          <BaseInput
            v-model="password"
            label="Password"
            :type="showPassword ? 'text' : 'password'"
            auto-complete="new-password"
            placeholder="Minimum 8 characters"
            :error="passwordError"
          >
            <template #prefix>
              <AuthIcon name="lock" :size="16" class="mr-2.5 shrink-0 text-brand-secondary" />
            </template>
            <template #suffix>
              <PasswordToggle :visible="showPassword" @toggle="togglePasswordVisibility" />
            </template>
          </BaseInput>
        </div>
        <PasswordRequirements
          v-if="isPasswordFocused || password.length > 0"
          class="mt-2"
          :has-min-length="hasMinLength"
          :has-upper-case="hasUpperCase"
          :has-number="hasNumber"
          :has-special-char="hasSpecialChar"
        />
      </div>

      <BaseInput
        v-model="confirmPassword"
        label="Confirm password"
        :type="showConfirmPassword ? 'text' : 'password'"
        auto-complete="new-password"
        placeholder="Re-enter your password"
        :error="confirmPasswordError"
      >
        <template #prefix>
          <AuthIcon name="lock" :size="16" class="mr-2.5 shrink-0 text-brand-secondary" />
        </template>
        <template #suffix>
          <PasswordToggle
            :visible="showConfirmPassword"
            @toggle="toggleConfirmPasswordVisibility"
          />
        </template>
      </BaseInput>

      <!-- Terms agreements: the warning sits right under the checkboxes -->
      <div class="pt-1">
        <div class="space-y-2">
          <BaseInput v-model="agreeTerms" label="I agree to the Terms of Service" type="checkbox" />
          <BaseInput
            v-model="agreePrivacy"
            label="I acknowledge the Privacy Policy"
            type="checkbox"
          />
        </div>
        <p
          v-if="termsError"
          role="alert"
          class="mt-2 flex items-start gap-2 rounded-lg border border-market-danger/25 bg-market-danger/10 px-3 py-2 text-sm text-market-danger"
        >
          <svg
            viewBox="0 0 20 20"
            class="mt-0.5 size-4 shrink-0"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M10 2 1.5 17h17L10 2Zm-.9 5.5h1.8v5H9.1v-5Zm0 6.4h1.8v1.8H9.1v-1.8Z" />
          </svg>
          <span>{{ termsError }}</span>
        </p>
      </div>

      <!-- Submit button -->
      <BaseButton
        variant="primary"
        class="mt-2 w-full"
        size="lg"
        type="submit"
        :disabled="isLoading"
      >
        <span>{{ isLoading ? 'Creating account...' : 'Create account' }}</span>
      </BaseButton>
    </form>

    <!-- Navigate to login screen -->
    <div
      class="mt-6 border-t border-brand-border pt-5 text-center text-sm text-brand-secondary sm:text-base"
    >
      <span>Already have an account?</span>
      <button
        type="button"
        class="ml-1 rounded font-semibold text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-focus"
        @click="goToLogin"
      >
        Login here
      </button>
    </div>
  </AuthLayout>
</template>
