import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { getApiErrorMessage } from '../../utils/apiError';
import { DEMO_USER, MOCKS_ENABLED } from '../../mocks/config';

export function useLoginForm() {
  const router = useRouter();
  const authStore = useAuthStore();

  const email = ref('');
  const password = ref('');
  const showPassword = ref(false);
  const rememberMe = ref(false);

  const emailError = ref('');
  const passwordError = ref('');
  const generalError = ref('');
  const isLoading = ref(false);

  const togglePasswordVisibility = () => {
    showPassword.value = !showPassword.value;
  };

  /**
   * Handle login form submission
   */
  const handleSubmit = async () => {
    emailError.value = '';
    passwordError.value = '';
    generalError.value = '';

    if (!email.value) {
      emailError.value = 'Email address or username is required';
      return;
    }
    if (!password.value) {
      passwordError.value = 'Password is required';
      return;
    }

    isLoading.value = true;
    try {
      await authStore.login(email.value, password.value);
      // Redirect to main dashboard after successful authentication
      router.push('/');
    } catch (err: unknown) {
      generalError.value = getApiErrorMessage(err, 'Invalid email or password.');
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Mock mode only: fill in the seeded demo account and sign in
   */
  const loginAsDemo = async () => {
    email.value = DEMO_USER.email;
    password.value = DEMO_USER.password;
    await handleSubmit();
  };

  /**
   * Navigate to registration view
   */
  const register = () => {
    router.push('/register');
  };

  return {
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
    mocksEnabled: MOCKS_ENABLED,
    demoUser: DEMO_USER,
    loginAsDemo,
  };
}
