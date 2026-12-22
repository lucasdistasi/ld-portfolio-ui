import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CryptoTransactionResponse } from '@/modules/transactions/types/responses/cryptoTransactionResponse';
import type { PageResponse } from '@/shared/types/pageResponse';
import { formatDateTime } from '@/shared/utils/formatDateTime';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { selectOptionWithKeyboard } from '@/test/selectOptionWithKeyboard';
import { server } from '@/test/server';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { transactionHandlers } from '@/modules/mocks/handlers/transactions';
import { TransactionsPage } from './TransactionsPage';

const TRANSACTIONS_URL = `${env.api.transactionServiceApiBaseUrl}/v1/crypto-transactions`;

function transaction(overrides: Partial<CryptoTransactionResponse> = {}): CryptoTransactionResponse {
  return {
    id: 'crypto-transaction-1',
    ticker: 'BTC',
    name: 'Bitcoin',
    transactionType: 'BUY',
    netAmount: '3086.419725',
    currency: 'USDT',
    exchange: 'Binance',
    date: '2026-01-15T10:05:00',
    ...overrides,
  };
}

function pageResponse(
  content: CryptoTransactionResponse[],
  page: number,
  size: number,
  totalElements = content.length,
): PageResponse<CryptoTransactionResponse> {
  const totalPages = Math.ceil(totalElements / size);

  return {
    page,
    totalPages,
    totalElements,
    currentPageSize: content.length,
    hasNextPage: page + 1 < totalPages,
    hasPreviousPage: page > 0,
    content,
  };
}

describe('Crypto TransactionsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    usePrivacyMode.setState({ isHidden: false });
    server.use(...transactionHandlers);
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    usePrivacyMode.setState({ isHidden: false });
  });

  it('loads mock transactions through the MSW endpoint and formats date and currency', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<TransactionsPage />);

    expect(await screen.findAllByRole('cell', { name: 'BTC' })).not.toHaveLength(0);
    expect(screen.getByRole('cell', { name: 'USD 3,120.00' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: formatDateTime('2026-05-01T21:14:00') })).toBeInTheDocument();

    const viewButtons = await screen.findAllByRole('button', { name: 'View Bitcoin transaction details' });
    await user.click(viewButtons[0]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByText('Transaction ID').nextElementSibling).toHaveTextContent('1');
    expect(dialog.getByText('Net Amount').nextElementSibling).toHaveTextContent('USD 3,120.00');
    expect(dialog.getByText('Date').nextElementSibling).toHaveTextContent(formatDateTime('2026-05-01T21:14:00'));
  });

  it.each([
    { field: 'Ticker', search: 'bt', result: 'BTC', excluded: 'ETH' },
    { field: 'Crypto name', search: 'cOiN', result: 'Bitcoin', excluded: 'Ethereum' },
    { field: 'Exchange', search: 'BINANCE', result: 'Binance', excluded: 'Coinbase' },
    { field: 'Exchange', search: 'binance', result: 'Binance', excluded: 'Coinbase' },
    { field: 'Exchange', search: 'BINance', result: 'Binance', excluded: 'Coinbase' },
    { field: 'Exchange', search: 'bin', result: 'Binance', excluded: 'Coinbase' },
    { field: 'Exchange', search: 'BIN', result: 'Binance', excluded: 'Coinbase' },
  ])(
    'MSW text filter uses case-insensitive contains for $field="$search"',
    async ({ field, search, result, excluded }) => {
      const user = userEvent.setup();
      renderWithQueryClient(<TransactionsPage />);
      await screen.findByRole('table');

      await user.type(screen.getByRole('textbox', { name: field }), search);
      await user.click(screen.getByRole('button', { name: 'Apply' }));

      await waitFor(() => {
        expect(screen.getAllByRole('cell', { name: result })).not.toHaveLength(0);
        expect(screen.queryByRole('cell', { name: excluded })).not.toBeInTheDocument();
      });
    },
  );

  it('applies text filters when Enter is pressed', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('table');

    await user.type(screen.getByRole('textbox', { name: 'Exchange' }), 'bin');
    await user.keyboard('{Enter}');

    await waitFor(() => {
      expect(screen.getAllByRole('cell', { name: 'Binance' })).not.toHaveLength(0);
      expect(screen.queryByRole('cell', { name: 'Coinbase' })).not.toBeInTheDocument();
    });
  });

  it('sends applied filters and sorting to the transaction service', async () => {
    const user = userEvent.setup();
    const requests: URL[] = [];

    server.use(
      http.get(TRANSACTIONS_URL, ({ request }) => {
        requests.push(new URL(request.url));
        return HttpResponse.json(pageResponse([transaction()], 0, 10));
      }),
    );

    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('cell', { name: 'BTC' });

    await user.type(screen.getByRole('textbox', { name: 'Ticker' }), 'BTC');
    await user.type(screen.getByRole('textbox', { name: 'Crypto name' }), 'Bitcoin');
    await user.type(screen.getByRole('textbox', { name: 'Exchange' }), 'Binance');
    await user.type(screen.getByRole('spinbutton', { name: 'Net amount (native currency) ≥' }), '100');
    await user.type(screen.getByRole('spinbutton', { name: 'Net amount (native currency) ≤' }), '500');
    fireEvent.change(screen.getByLabelText('Date from'), { target: { value: '2026-01-01' } });
    fireEvent.change(screen.getByLabelText('Date to'), { target: { value: '2026-01-31' } });
    await selectOptionWithKeyboard(user, 'Type', 'Sell');
    await selectOptionWithKeyboard(user, 'Sort by', 'Net Amount');
    await selectOptionWithKeyboard(user, 'Direction', 'Ascending');
    await user.click(screen.getByRole('button', { name: 'Apply' }));

    await waitFor(() => expect(requests).toHaveLength(2));
    const params = requests[1].searchParams;

    expect(params.get('page')).toBe('0');
    expect(params.get('size')).toBe('10');
    expect(params.get('sortBy')).toBe('NET_AMOUNT');
    expect(params.get('sortOrder')).toBe('ASC');
    expect(params.get('ticker')).toBe('BTC');
    expect(params.get('name')).toBe('Bitcoin');
    expect(params.get('transactionType')).toBe('SELL');
    expect(params.get('netAmountGreaterThan')).toBe('100');
    expect(params.get('netAmountLessThan')).toBe('500');
    expect(params.get('exchange')).toBe('Binance');
    expect(params.get('dateFrom')).toBe('2026-01-01');
    expect(params.get('dateTo')).toBe('2026-01-31');
  });

  it('requests the next page from the service', async () => {
    const requests: URL[] = [];
    server.use(
      http.get(TRANSACTIONS_URL, async ({ request }) => {
        await delay(10);
        const url = new URL(request.url);
        requests.push(url);
        const page = Number(url.searchParams.get('page') ?? 0);

        return HttpResponse.json(pageResponse([transaction({ id: `page-${page}` })], page, 10, 21));
      }),
    );

    const user = userEvent.setup();
    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('cell', { name: 'BTC' });
    await user.click(screen.getByRole('button', { name: 'Page 2' }));

    await waitFor(() => expect(requests).toHaveLength(2));
    expect(requests[1].searchParams.get('page')).toBe('1');
  });

  it('shows the empty state when the service returns no content', async () => {
    server.use(http.get(TRANSACTIONS_URL, () => new HttpResponse(null, { status: 204 })));

    renderWithQueryClient(<TransactionsPage />);

    expect(await screen.findByText('No transactions found.')).toBeInTheDocument();
  });
});
