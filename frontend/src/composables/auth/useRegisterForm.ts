import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { getApiErrorMessage } from '../../utils/apiError';

export function useRegisterForm() {
  const router = useRouter();
  const authStore = useAuthStore();

  const fullName = ref('');
  const email = ref('');
  const password = ref('');
  const confirmPassword = ref('');
  const showPassword = ref(false);
  const showConfirmPassword = ref(false);
  const agreeTerms = ref(false);
  const agreePrivacy = ref(false);
  const isPasswordFocused = ref(false);

  const fullNameError = ref('');
  const emailError = ref('');
  const passwordError = ref('');
  const confirmPasswordError = ref('');
  const termsError = ref('');
  const generalError = ref('');
  const isLoading = ref(false);

  // Password strength validation computed properties
  const hasMinLength = computed(() => password.value.length >= 8);
  const hasUpperCase = computed(() => /[A-Z]/.test(password.value));
  const hasNumber = computed(() => /\d/.test(password.value));
  const hasSpecialChar = computed(() => /[!@#$%^&*]/.test(password.value));

  const togglePasswordVisibility = () => {
    showPassword.value = !showPassword.value;
  };

  const toggleConfirmPasswordVisibility = () => {
    showConfirmPassword.value = !showConfirmPassword.value;
  };

  const setPasswordFocus = (focused: boolean) => {
    isPasswordFocused.value = focused;
  };

  // The warning goes away as soon as the missing agreements are ticked
  watch([agreeTerms, agreePrivacy], ([terms, privacy]) => {
    if (terms && privacy) termsError.value = '';
  });

  /**
   * Handle registration form submission
   */
  const handleRegister = async () => {
    fullNameError.value = '';
    emailError.value = '';
    passwordError.value = '';
    confirmPasswordError.value = '';
    termsError.value = '';
    generalError.value = '';

    if (!fullName.value) {
      fullNameError.value = 'Full name is required';
      return;
    }
    if (!email.value) {
      emailError.value = 'Email address is required';
      return;
    }
    if (!hasMinLength.value || !hasUpperCase.value || !hasNumber.value || !hasSpecialChar.value) {
      passwordError.value = 'Password does not meet security requirements';
      return;
    }
    if (password.value !== confirmPassword.value) {
      confirmPasswordError.value = 'Passwords do not match';
      return;
    }
    if (!agreeTerms.value || !agreePrivacy.value) {
      termsError.value = !agreeTerms.value
        ? agreePrivacy.value
          ? 'Accept the Terms of Service to create an account.'
          : 'Accept the Terms of Service and the Privacy Policy to create an account.'
        : 'Acknowledge the Privacy Policy to create an account.';
      return;
    }

    isLoading.value = true;
    try {
      // Register user via store -> authService -> MSW mock database
      await authStore.register(fullName.value, email.value, password.value);

      await router.push('/');
    } catch (err: unknown) {
      generalError.value = getApiErrorMessage(err, 'Registration failed. Try another email.');
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Navigate back to login view
   */
  const goToLogin = () => {
    router.push('/login');
  };

  return {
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
  };
}
