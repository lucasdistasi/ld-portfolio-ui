import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('env configuration', () => {
  it('throws when a required API base URL is missing', async () => {
    vi.stubEnv('VITE_API_PORTFOLIO_BALANCE_TRACKER_BASE_URL', '');
    vi.resetModules();

    await expect(import('./env')).rejects.toThrow(
      'Missing required env var: VITE_API_PORTFOLIO_BALANCE_TRACKER_BASE_URL.',
    );
  });
});
