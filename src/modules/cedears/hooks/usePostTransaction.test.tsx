import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postTransaction } from '../api/postTransaction';
import type { TransactionRequest } from '../types/requests/transactionRequest';
import { usePostTransaction } from './usePostTransaction';

vi.mock('../api/postTransaction.ts', () => ({
  postTransaction: vi.fn(),
}));

describe('usePostTransaction', () => {
  let queryClient: QueryClient | undefined;

  beforeEach(() => {
    vi.mocked(postTransaction).mockClear();
    vi.mocked(postTransaction).mockResolvedValue(undefined);
  });

  afterEach(() => {
    queryClient?.clear();
    queryClient = undefined;
    vi.restoreAllMocks();
  });

  it('creates a key when submitting, reuses it for an identical retry, and rotates it for a new request', async () => {
    const client = new QueryClient({
      defaultOptions: {
        queries: { gcTime: Infinity, retry: false },
        mutations: { gcTime: Infinity, retry: false },
      },
    });
    queryClient = client;
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => usePostTransaction(), { wrapper });
    const request = {
      ticker: 'SPY',
      quantity: 2,
      type: 'BUY',
      subtotal: 100,
      taxes: { Commission: 2.5 },
      brokerId: 'broker-1',
      date: '2026-01-15T12:00',
    } satisfies TransactionRequest;
    vi.mocked(postTransaction).mockRejectedValueOnce(new Error('Temporary failure'));

    await act(async () => {
      await expect(result.current.mutateAsync(request)).rejects.toThrow('Temporary failure');
    });
    await act(async () => {
      await result.current.mutateAsync(request);
    });
    await act(async () => {
      await result.current.mutateAsync({ ...request, quantity: 3 });
    });

    const firstKey = vi.mocked(postTransaction).mock.calls[0]?.[1];
    expect(firstKey).toMatch(/^[0-9a-f-]{36}$/i);
    expect(vi.mocked(postTransaction).mock.calls[1]?.[1]).toBe(firstKey);
    expect(vi.mocked(postTransaction).mock.calls[2]?.[1]).not.toBe(firstKey);
  });
});
