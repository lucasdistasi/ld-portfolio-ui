import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { describe, expect, it } from 'vitest';
import type { PageResponse } from '@/shared/types/pageResponse';
import type { CedearTransactionResponse } from '@/modules/transactions/types/responses/cedearTransactionResponse';
import { env } from '@/shared/config/env';
import { server } from '@/test/server';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { TransactionsPage } from './TransactionsPage';

const TRANSACTIONS_URL = `${env.api.transactionServiceApiBaseUrl}/v1/cedear-transactions`;

function transaction(overrides: Partial<CedearTransactionResponse> = {}): CedearTransactionResponse {
  return {
    id: 'transaction-1',
    ticker: 'SPY',
    quantity: 5,
    transactionType: 'BUY',
    arsCostBasis: '5000.00',
    usdCostBasis: '50.00',
    ccl: '1000.00',
    broker: 'IOL',
    date: '2026-01-15T12:00:00.000Z',
    splitAdjusted: false,
    originalTransactionDetails: null,
    ...overrides,
  };
}

function pageResponse(
  content: CedearTransactionResponse[],
  page: number,
  size: number,
  totalElements = content.length,
): PageResponse<CedearTransactionResponse> {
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

function registerTransactionsHandler(respond: (url: URL) => PageResponse<CedearTransactionResponse>): URL[] {
  const requests: URL[] = [];

  server.use(
    http.get(TRANSACTIONS_URL, ({ request }) => {
      const url = new URL(request.url);
      requests.push(url);
      return HttpResponse.json(respond(url));
    }),
  );

  return requests;
}

async function selectOptionWithKeyboard(user: ReturnType<typeof userEvent.setup>, label: string, option: string) {
  const combobox = screen.getByRole('combobox', { name: label });
  combobox.focus();
  await user.keyboard('{ArrowDown}');
  await user.keyboard(option);
  await user.keyboard('{Enter}');
}

describe('Cedears TransactionsPage', () => {
  it('announces loading and then renders transactions returned by the API', async () => {
    const spy = transaction({ ticker: 'SPY' });
    server.use(
      http.get(TRANSACTIONS_URL, async () => {
        await delay(50);
        return HttpResponse.json(pageResponse([spy], 0, 10));
      }),
    );

    renderWithQueryClient(<TransactionsPage />);

    expect(screen.getByRole('status', { name: 'Loading transactions' })).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: 'Loading transactions' })).not.toBeInTheDocument();
  });

  it('submits the applied filters as query parameters and renders the matching rows', async () => {
    const user = userEvent.setup();
    const matchingTransaction = transaction({ ticker: 'SPY', transactionType: 'SELL', splitAdjusted: true });
    const requests = registerTransactionsHandler((url) =>
      pageResponse(
        url.searchParams.get('ticker') === 'SPY' ? [matchingTransaction] : [transaction({ ticker: 'QQQ' })],
        0,
        10,
      ),
    );

    renderWithQueryClient(<TransactionsPage />);
    expect(await screen.findByRole('cell', { name: 'QQQ' })).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: 'Ticker' }), 'SPY');
    await user.type(screen.getByRole('spinbutton', { name: 'Qty ≥' }), '2');
    await user.type(screen.getByRole('spinbutton', { name: 'Qty ≤' }), '8');
    fireEvent.change(screen.getByLabelText('Date from'), { target: { value: '2026-01-01' } });
    fireEvent.change(screen.getByLabelText('Date to'), { target: { value: '2026-01-31' } });

    await selectOptionWithKeyboard(user, 'Type', 'Sell');
    await selectOptionWithKeyboard(user, 'Sort by', 'Quantity');
    await selectOptionWithKeyboard(user, 'Direction', 'Ascending');
    await user.click(screen.getByRole('checkbox', { name: 'Split adjusted' }));
    await user.click(screen.getByRole('button', { name: 'Apply' }));

    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'QQQ' })).not.toBeInTheDocument();

    const appliedRequest = requests.at(-1);
    expect(appliedRequest).toBeDefined();
    expect(appliedRequest?.searchParams.get('page')).toBe('0');
    expect(appliedRequest?.searchParams.get('size')).toBe('10');
    expect(appliedRequest?.searchParams.get('sortBy')).toBe('QUANTITY');
    expect(appliedRequest?.searchParams.get('sortOrder')).toBe('ASC');
    expect(appliedRequest?.searchParams.get('ticker')).toBe('SPY');
    expect(appliedRequest?.searchParams.get('transactionType')).toBe('SELL');
    expect(appliedRequest?.searchParams.get('minQuantity')).toBe('2');
    expect(appliedRequest?.searchParams.get('maxQuantity')).toBe('8');
    expect(appliedRequest?.searchParams.get('fromDate')).toBe('2026-01-01');
    expect(appliedRequest?.searchParams.get('toDate')).toBe('2026-01-31');
    expect(appliedRequest?.searchParams.get('splitAdjusted')).toBe('true');
  });

  it('blocks requests for reversed quantity and date ranges', async () => {
    const user = userEvent.setup();
    const requests = registerTransactionsHandler(() => pageResponse([transaction()], 0, 10));

    renderWithQueryClient(<TransactionsPage />);
    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();

    await user.type(screen.getByRole('spinbutton', { name: 'Qty ≥' }), '10');
    await user.type(screen.getByRole('spinbutton', { name: 'Qty ≤' }), '2');
    fireEvent.change(screen.getByLabelText('Date from'), { target: { value: '2026-02-01' } });
    fireEvent.change(screen.getByLabelText('Date to'), { target: { value: '2026-01-01' } });

    expect(screen.getByText('Min quantity must be less than or equal to max quantity')).toBeInTheDocument();
    expect(screen.getByText('From date must be on or before to date')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
    expect(requests).toHaveLength(1);
  });

  it('changes pages and resets to the first page when the page size changes', async () => {
    const user = userEvent.setup();
    const allTransactions = Array.from({ length: 21 }, (_, index) =>
      transaction({ id: `transaction-${index + 1}`, ticker: `ASSET${index + 1}`, quantity: index + 1 }),
    );
    const requests = registerTransactionsHandler((url) => {
      const page = Number(url.searchParams.get('page') ?? 0);
      const size = Number(url.searchParams.get('size') ?? 10);
      return pageResponse(allTransactions.slice(page * size, (page + 1) * size), page, size, allTransactions.length);
    });

    renderWithQueryClient(<TransactionsPage />);
    expect(await screen.findByRole('cell', { name: 'ASSET10' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Table pagination' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(await screen.findByRole('cell', { name: 'ASSET11' })).toBeInTheDocument();
    expect(requests.at(-1)?.searchParams.get('page')).toBe('1');
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');

    await selectOptionWithKeyboard(user, 'Results per page', '15');

    expect(await screen.findByRole('cell', { name: 'ASSET15' })).toBeInTheDocument();
    expect(requests.at(-1)?.searchParams.get('page')).toBe('0');
    expect(requests.at(-1)?.searchParams.get('size')).toBe('15');
    expect(screen.getByText('Showing 15 of 21 results')).toBeInTheDocument();
  });

  it('renders the empty state when the API returns no transactions', async () => {
    registerTransactionsHandler(() => pageResponse([], 0, 10));

    renderWithQueryClient(<TransactionsPage />);

    expect(await screen.findByText('No transactions found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('renders a useful error state when the transaction API fails', async () => {
    server.use(
      http.get(TRANSACTIONS_URL, () =>
        HttpResponse.json(
          {
            title: 'Service unavailable',
            status: 503,
            detail: 'The transaction service is temporarily unavailable.',
            instance: '/v1/cedear-transactions',
            errors: [],
          },
          { status: 503 },
        ),
      ),
    );

    renderWithQueryClient(<TransactionsPage />);

    await waitFor(() => expect(screen.getByText('Error (503)')).toBeInTheDocument());
    expect(screen.getByText('The transaction service is temporarily unavailable.')).toBeInTheDocument();
  });
});
