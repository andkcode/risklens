import type { LoginCredentials, RegisterData, AuthResponse, User } from '../types/auth';
import { axiosInstance } from '../api/client';

export const authService = {
  /**
   * Authenticate user with email and password
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthResponse>('/api/v1/auth/login', credentials);
    return response.data;
  },

  /**
   * Register a new user account
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthResponse>('/api/v1/auth/register', data);
    return response.data;
  },

  /**
   * Get current authenticated user profile
   */
  async getMe(): Promise<User> {
    const response = await axiosInstance.get<User>('/api/v1/auth/me');
    return response.data;
  },
};
