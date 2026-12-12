import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authService } from '../services/authService';
import type { User } from '../types/auth';
import { MOCKS_ENABLED } from '../mocks/config';

export type { User } from '../types/auth';

export const useAuthStore = defineStore('auth', () => {
  const storedToken = localStorage.getItem('access_token');

  // Drop stale mock tokens when running against the real backend
  if (!MOCKS_ENABLED && storedToken?.startsWith('mock-jwt-token-')) {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  const token = ref<string | null>(localStorage.getItem('access_token'));

  const user = ref<User | null>(null);

  const isAuthenticated = computed(() => !!token.value);

  async function login(email: string, password: string): Promise<void> {
    try {
      const response = await authService.login({ email, password });
      token.value = response.accessToken;
      user.value = response.user;

      if (token.value) {
        localStorage.setItem('access_token', token.value);
        if (response.refreshToken) {
          localStorage.setItem('refresh_token', response.refreshToken);
        } else {
          localStorage.removeItem('refresh_token');
        }
      }
    } catch (error) {
      console.error('Login action error:', error);
      throw error;
    }
  }

  async function register(fullName: string, email: string, password: string): Promise<void> {
    try {
      const response = await authService.register({ fullName, email, password });
      token.value = response.accessToken;
      user.value = response.user;

      if (token.value) {
        localStorage.setItem('access_token', token.value);
        if (response.refreshToken) {
          localStorage.setItem('refresh_token', response.refreshToken);
        } else {
          localStorage.removeItem('refresh_token');
        }
      }
    } catch (error) {
      console.error('Register action error:', error);
      throw error;
    }
  }

  // Restore the profile after a page reload, when only the token is persisted
  async function fetchCurrentUser(): Promise<void> {
    if (!token.value || user.value) return;
    try {
      user.value = await authService.getMe();
    } catch (error) {
      console.error('Failed to load current user:', error);
    }
  }

  function logout(): void {
    token.value = null;
    user.value = null;
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    register,
    logout,
    fetchCurrentUser,
  };
});
