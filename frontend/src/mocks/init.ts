import { MOCKS_ENABLED } from './config';

export async function initMocks() {
  if (!MOCKS_ENABLED) {
    return;
  }

  // Dynamic import keeps MSW out of the production bundle
  const { worker } = await import('./browser');

  // Start the Service Worker and wait for it to be ready
  await worker.start({
    onUnhandledFrame: 'bypass', // Ignore unhandled requests (like loading local .vue files or Vite assets)
  });

  console.log('[MSW] Mock mode enabled. Demo login: john@company.com / Password123!');
}
