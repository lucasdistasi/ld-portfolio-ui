import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postGoldItem } from '../api/postGoldItem';
import type { GoldTransactionRequest } from '../types/requests/goldItemRequest';
import type { GoldItemResponse } from '../types/responses/aurumResponse';
import { usePostGoldItem } from './usePostGoldItem';

vi.mock('../api/postGoldItem.ts', () => ({
  postGoldItem: vi.fn(),
}));

describe('usePostGoldItem', () => {
  let queryClient: QueryClient | undefined;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(postGoldItem).mockResolvedValue({
      id: 'gold-1',
      price: '1250.50',
      grams: '10.00',
      karat: 24,
      type: 'BAR',
      description: 'Gold bar',
      supplier: 'Supplier',
      vault: { id: 'vault-1', name: 'Home Safe' },
    } satisfies GoldItemResponse);
  });

  afterEach(() => {
    queryClient?.clear();
    queryClient = undefined;
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('invalidates dependent queries immediately and transactions after the service delay', async () => {
    const client = new QueryClient({
      defaultOptions: {
        queries: { gcTime: Infinity, retry: false },
        mutations: { gcTime: Infinity, retry: false },
      },
    });
    queryClient = client;
    const invalidateQueries = vi.spyOn(client, 'invalidateQueries').mockResolvedValue();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => usePostGoldItem(), { wrapper });
    const request = {
      grams: 10,
      karat: 24,
      arsPrice: 1_250_000,
      usdPrice: 1250,
      currency: 'USD',
      transactionType: 'BUY',
      date: '2026-10-09',
      description: 'Gold bar',
      type: 'BAR',
      vaultId: 'vault-1',
      supplier: 'Supplier',
    } satisfies GoldTransactionRequest;

    await act(async () => {
      await result.current.mutateAsync(request);
    });

    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['getGoldItems'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['getBalanceByType'] });
    expect(invalidateQueries).not.toHaveBeenCalledWith({ queryKey: ['getGoldTransactions'] });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });

    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['getGoldTransactions'] });
  });
});
