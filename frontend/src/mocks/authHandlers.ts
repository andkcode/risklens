import { http, HttpResponse } from 'msw';
import type { RegisterData, LoginCredentials, AuthResponse, User } from '../types/auth';
import { DEMO_USER } from './config';

// Key for browser localStorage to persist mock users between reloads
const MOCK_USERS_STORAGE_KEY = 'risk_lens_mock_db_users';

interface MockUser extends RegisterData {
  id: string;
}

// Initialize mock database with a default user, syncing with localStorage
const getInitialUsers = (): MockUser[] => {
  const stored = localStorage.getItem(MOCK_USERS_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored) as MockUser[];
    } catch (error) {
      console.warn('Unable to restore mock users from local storage.', error);
    }
  }
  return [{ ...DEMO_USER }];
};

let mockUsers: MockUser[] = getInitialUsers();

// Guarantee the demo account exists even if localStorage holds an older user list
if (!mockUsers.some((u) => u.email === DEMO_USER.email)) {
  mockUsers = [{ ...DEMO_USER }, ...mockUsers];
}

// Helper to save users state
const saveMockUsers = (users: MockUser[]) => {
  mockUsers = users;
  localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(users));
};

export const authHandlers = [
  // 1. Register handler (Adds user to mock database)
  http.post('/api/v1/auth/register', async ({ request }) => {
    const body = (await request.json()) as RegisterData;

    // Check if user already exists
    const existingUser = mockUsers.find((u) => u.email === body.email);
    if (existingUser) {
      return HttpResponse.json(
        { message: 'User with this email address already exists.' },
        { status: 400 },
      );
    }

    // Create new user record
    const newUser: MockUser = {
      id: Date.now().toString(),
      email: body.email,
      password: body.password,
      fullName: body.fullName,
    };

    // Save to mock database
    saveMockUsers([...mockUsers, newUser]);

    // Return token and safe user object (excluding password)
    return HttpResponse.json<AuthResponse>({
      accessToken: `mock-jwt-token-${newUser.id}`,
      refreshToken: `mock-refresh-token-${newUser.id}`,
      user: { id: newUser.id, email: newUser.email, fullName: newUser.fullName },
    });
  }),

  // 2. Login handler (Validates credentials against mock database)
  http.post('/api/v1/auth/login', async ({ request }) => {
    const body = (await request.json()) as LoginCredentials;

    // Find user matching email and password
    const user = mockUsers.find((u) => u.email === body.email && u.password === body.password);

    if (!user) {
      return HttpResponse.json({ message: 'Invalid email or password.' }, { status: 401 });
    }

    return HttpResponse.json<AuthResponse>({
      accessToken: `mock-jwt-token-${user.id}`,
      refreshToken: `mock-refresh-token-${user.id}`,
      user: { id: user.id, email: user.email, fullName: user.fullName },
    });
  }),

  http.post('/api/v1/auth/refresh', async ({ request }) => {
    const body = (await request.json()) as { refreshToken?: string };
    const user = mockUsers.find(
      (candidate) => body.refreshToken === `mock-refresh-token-${candidate.id}`,
    );
    if (!user) return HttpResponse.json({ message: 'Invalid refresh token.' }, { status: 401 });

    return HttpResponse.json({
      accessToken: `mock-jwt-token-${user.id}`,
      refreshToken: `mock-refresh-token-${user.id}`,
    });
  }),

  // 3. Get current user handler
  http.get('/api/v1/auth/me', ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // For mock purposes, return the most recently active or first user
    const token = authHeader.slice('Bearer '.length);
    const matchingId = token.startsWith('mock-jwt-token-')
      ? token.slice('mock-jwt-token-'.length)
      : undefined;
    const user = mockUsers.find((candidate) => candidate.id === matchingId) || mockUsers[0];
    if (!user) return HttpResponse.json({ message: 'User not found.' }, { status: 404 });
    const currentUser: User = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
    };
    return HttpResponse.json(currentUser);
  }),
];
