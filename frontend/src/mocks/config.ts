/**
 * Mock mode is on by default in the dev server (`npm run dev`), so the app works
 * without a backend. Run `npm run dev:api` (or set VITE_USE_MOCKS=false) to hit the real API.
 * Mocks are never enabled in production builds.
 */
export const MOCKS_ENABLED =
  import.meta.env.DEV &&
  import.meta.env.MODE !== 'api' &&
  import.meta.env.VITE_USE_MOCKS !== 'false';

// Pre-seeded account available in mock mode
export const DEMO_USER = {
  id: '1',
  email: 'john@company.com',
  password: 'Password123!',
  fullName: 'John Doe',
} as const;
