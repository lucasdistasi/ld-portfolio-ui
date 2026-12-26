import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeCEXTransaction } from '../api/makeCEXTransaction';
import { upsertStablecoinHolding } from '../api/upsertStablecoinHolding';
import type { CryptoTransactionRequest } from '../types/requests/cryptoTransactionRequest';
import type { StablecoinHoldingRequest } from '../types/requests/stablecoinHoldingRequest';
import { useMakeCEXTransaction } from './useMakeCEXTransaction';
import { useUpsertStablecoinHolding } from './useUpsertStablecoinHolding';

vi.mock('../api/makeCEXTransaction.ts', () => ({
  makeCEXTransaction: vi.fn(),
}));

vi.mock('../api/upsertStablecoinHolding.ts', () => ({
  upsertStablecoinHolding: vi.fn(),
}));

describe('Crypto mutation cache invalidation', () => {
  let queryClient: QueryClient | undefined;

  beforeEach(() => {
    vi.mocked(makeCEXTransaction).mockReset().mockResolvedValue(undefined);
    vi.mocked(upsertStablecoinHolding).mockReset().mockResolvedValue({
      id: 'holding-1',
      coinGeckoId: 'tether',
      coinMarketCapId: 825,
      holding: 100,
      platformId: 'platform-1',
    });
  });

  afterEach(() => {
    queryClient?.clear();
    queryClient = undefined;
    vi.restoreAllMocks();
  });

  it('invalidates crypto and platform detail queries after creating a transaction', async () => {
    const client = createQueryClient();
    queryClient = client;
    const invalidateQueries = vi.spyOn(client, 'invalidateQueries').mockResolvedValue();
    const wrapper = createWrapper(client);
    const { result } = renderHook(() => useMakeCEXTransaction(), { wrapper });
    const request = {
      platformId: 'platform-1',
      side: 'BUY',
      occurredAt: '2026-12-26T12:00:00Z',
      baseAsset: { coingeckoId: 'bitcoin', coinMarketCapId: 1 },
      quoteAsset: { coingeckoId: 'usd', coinMarketCapId: 0 },
      baseQuantity: '0.1',
      quoteAmount: '10000',
      unitPrice: '100000',
      fee: null,
    } satisfies CryptoTransactionRequest;

    await act(async () => {
      await result.current.mutateAsync({ request, idempotencyKey: 'transaction-key' });
    });

    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['getCryptoCatalog'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['getCryptoDetails'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['getPlatformDetails'] });
  });

  it('invalidates crypto and platform detail queries after upserting a stablecoin', async () => {
    const client = createQueryClient();
    queryClient = client;
    const invalidateQueries = vi.spyOn(client, 'invalidateQueries').mockResolvedValue();
    const wrapper = createWrapper(client);
    const { result } = renderHook(() => useUpsertStablecoinHolding(), { wrapper });
    const request = {
      coinGeckoId: 'tether',
      coinMarketCapId: 825,
      quantity: 100,
      platformId: 'platform-1',
    } satisfies StablecoinHoldingRequest;

    await act(async () => {
      await result.current.mutateAsync(request);
    });

    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['getCryptoCatalog'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['getCryptoDetails'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['getPlatformDetails'] });
  });
});

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { gcTime: Infinity, retry: false },
      mutations: { gcTime: Infinity, retry: false },
    },
  });
}

function createWrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}
