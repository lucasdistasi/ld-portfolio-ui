import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PageResponse } from '@/shared/types/pageResponse';
import type { CedearTransactionResponse } from '@/modules/transactions/types/responses/cedearTransactionResponse';
import { env } from '@/shared/config/env';
import type { BrokerResponse } from '@/modules/cedears/types/responses/brokerResponse';
import { formatDateTime } from '@/shared/utils/formatDateTime';
import { server } from '@/test/server';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { selectOptionWithKeyboard } from '@/test/selectOptionWithKeyboard';
import { TransactionsPage } from './TransactionsPage';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { cedearHandlers } from '@/modules/mocks/handlers/cedears';

const TRANSACTIONS_URL = `${env.api.transactionServiceApiBaseUrl}/v1/cedear-transactions`;
const CEDEARS_TRANSACTIONS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/transactions`;
const BROKERS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/brokers`;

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

async function fillTransactionForm(
  user: ReturnType<typeof userEvent.setup>,
  dialog: HTMLElement,
  transaction: { ticker: string; quantity: string; subtotal: string },
) {
  await selectOptionWithKeyboard(user, 'Broker', 'IOL');
  await selectOptionWithKeyboard(user, 'Transaction type', 'BUY');
  await user.type(within(dialog).getByRole('textbox', { name: 'Ticker' }), transaction.ticker);
  await user.type(within(dialog).getByRole('textbox', { name: 'Quantity' }), transaction.quantity);
  await user.type(within(dialog).getByRole('textbox', { name: 'Subtotal' }), transaction.subtotal);
  fireEvent.change(within(dialog).getByLabelText('Date'), {
    target: { value: '2026-01-15T12:00' },
  });
}

async function applyTransactionFilters(
  user: ReturnType<typeof userEvent.setup>,
  { ticker, broker }: { ticker: string; broker?: string },
) {
  await user.type(screen.getByRole('textbox', { name: 'Ticker' }), ticker);

  if (broker) {
    await user.type(screen.getByRole('textbox', { name: 'Broker' }), broker);
  }

  await user.type(screen.getByRole('spinbutton', { name: 'Qty ≥' }), '2');
  await user.type(screen.getByRole('spinbutton', { name: 'Qty ≤' }), '8');

  fireEvent.change(screen.getByLabelText('Date from'), { target: { value: '2026-01-01' } });
  fireEvent.change(screen.getByLabelText('Date to'), { target: { value: '2026-01-31' } });

  await selectOptionWithKeyboard(user, 'Type', 'Sell');
  await selectOptionWithKeyboard(user, 'Sort by', 'Quantity');
  await selectOptionWithKeyboard(user, 'Direction', 'Ascending');
  await user.click(screen.getByRole('checkbox', { name: 'Split adjusted' }));
  await user.click(screen.getByRole('button', { name: 'Apply' }));
}

describe('Cedears TransactionsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
    vi.unstubAllEnvs();
  });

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

  it('opens transaction details from a row View button', async () => {
    const user = userEvent.setup();
    const cedearTransaction = transaction({ transactionType: 'SELL', splitAdjusted: true });
    server.use(http.get(TRANSACTIONS_URL, () => HttpResponse.json(pageResponse([cedearTransaction], 0, 10))));

    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('cell', { name: 'SPY' });
    await user.click(screen.getByRole('button', { name: 'View transaction transaction-1' }));

    const dialog = screen.getByRole('dialog', { name: 'Transaction Details' });
    expect(within(dialog).getByText('transaction-1')).toBeInTheDocument();
    expect(within(dialog).getByText(formatDateTime('2026-01-15T12:00:00.000Z'))).toBeInTheDocument();
    expect(within(dialog).getByText('SPY')).toBeInTheDocument();
    expect(within(dialog).getByText('SELL')).toBeInTheDocument();
    expect(within(dialog).getByText('5')).toBeInTheDocument();
    expect(within(dialog).getByText('ARS Cost Basis').parentElement).toHaveTextContent('ARS 5,000.00');
    expect(within(dialog).getByText('USD Cost Basis').parentElement).toHaveTextContent('USD 50.00');
    expect(within(dialog).getByText('1,000.00')).toBeInTheDocument();
    expect(within(dialog).getByText('IOL')).toBeInTheDocument();
    expect(within(dialog).getByText('Yes')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Transaction Details' })).not.toBeInTheDocument());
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

    await applyTransactionFilters(user, { ticker: 'SPY' });

    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'QQQ' })).not.toBeInTheDocument();
    const transactionRow = screen.getByRole('cell', { name: 'SPY' }).closest('tr');
    expect(transactionRow).not.toBeNull();
    expect(within(transactionRow!).getByText(formatDateTime('2026-01-15T12:00:00.000Z'))).toBeInTheDocument();
    expect(within(transactionRow!).getByText('SELL')).toBeInTheDocument();
    expect(within(transactionRow!).getByText('5')).toBeInTheDocument();
    expect(within(transactionRow!).getByText('ARS')).toBeInTheDocument();
    expect(within(transactionRow!).getByText('5,000.00')).toBeInTheDocument();
    expect(within(transactionRow!).getByText('USD')).toBeInTheDocument();
    expect(within(transactionRow!).getByText('50.00')).toBeInTheDocument();
    expect(within(transactionRow!).getByText('1,000.00')).toBeInTheDocument();
    expect(within(transactionRow!).getByText('IOL')).toBeInTheDocument();
    expect(within(transactionRow!).getByText('Yes')).toBeInTheDocument();

    act(() => usePrivacyMode.getState().toggle());

    const maskedTransactionRow = screen.getByRole('cell', { name: 'SPY' }).closest('tr');
    expect(maskedTransactionRow).not.toBeNull();
    expect(within(maskedTransactionRow!).getAllByText('••••••')).toHaveLength(3);
    expect(within(maskedTransactionRow!).queryByText('5,000.00')).not.toBeInTheDocument();
    expect(within(maskedTransactionRow!).queryByText('50.00')).not.toBeInTheDocument();
    expect(within(maskedTransactionRow!).getByText('1,000.00')).toBeInTheDocument();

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

  it('clears the applied filters and returns to the default first-page results', async () => {
    const user = userEvent.setup();
    const requestedUrls: URL[] = [];
    const qqqTransactions = Array.from({ length: 21 }, (_, index) =>
      transaction({
        id: `qqq-${index + 1}`,
        ticker: `QQQ${index + 1}`,
        transactionType: 'SELL',
        quantity: index + 1,
      }),
    );

    server.use(
      http.get(TRANSACTIONS_URL, ({ request }) => {
        const url = new URL(request.url);
        requestedUrls.push(url);
        const page = Number(url.searchParams.get('page') ?? 0);
        const size = Number(url.searchParams.get('size') ?? 10);

        if (url.searchParams.get('ticker') === 'QQQ') {
          return HttpResponse.json(
            pageResponse(qqqTransactions.slice(page * size, (page + 1) * size), page, size, qqqTransactions.length),
          );
        }

        return HttpResponse.json(pageResponse([transaction()], page, size));
      }),
    );

    renderWithQueryClient(<TransactionsPage />);
    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();

    await applyTransactionFilters(user, { ticker: 'QQQ', broker: 'IOL' });

    expect(await screen.findByRole('cell', { name: 'QQQ1' })).toBeInTheDocument();
    const appliedRequest = requestedUrls.at(-1);
    expect(appliedRequest?.searchParams.get('ticker')).toBe('QQQ');
    expect(appliedRequest?.searchParams.get('broker')).toBe('IOL');
    expect(appliedRequest?.searchParams.get('minQuantity')).toBe('2');
    expect(appliedRequest?.searchParams.get('maxQuantity')).toBe('8');
    expect(appliedRequest?.searchParams.get('transactionType')).toBe('SELL');
    expect(appliedRequest?.searchParams.get('sortBy')).toBe('QUANTITY');
    expect(appliedRequest?.searchParams.get('sortOrder')).toBe('ASC');
    expect(appliedRequest?.searchParams.get('splitAdjusted')).toBe('true');

    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(await screen.findByRole('cell', { name: 'QQQ11' })).toBeInTheDocument();
    expect(requestedUrls.at(-1)?.searchParams.get('page')).toBe('1');

    await selectOptionWithKeyboard(user, 'Results per page', '15');
    expect(await screen.findByRole('cell', { name: 'QQQ15' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(await screen.findByRole('cell', { name: 'QQQ16' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'QQQ11' })).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Ticker' })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: 'Broker' })).toHaveValue('');
    expect(screen.getByRole('spinbutton', { name: 'Qty ≥' })).toHaveValue(null);
    expect(screen.getByRole('spinbutton', { name: 'Qty ≤' })).toHaveValue(null);
    expect(screen.getByLabelText('Date from')).toHaveValue('');
    expect(screen.getByLabelText('Date to')).toHaveValue('');
    expect(screen.getByRole('checkbox', { name: 'Split adjusted' })).not.toBeChecked();
    expect(screen.getByRole('combobox', { name: 'Type' })).toHaveTextContent('All');
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent('Date');
    expect(screen.getByRole('combobox', { name: 'Direction' })).toHaveTextContent('Descending');

    await waitFor(() => {
      expect(requestedUrls.at(-1)?.searchParams.get('page')).toBe('0');
      expect(requestedUrls.at(-1)?.searchParams.get('size')).toBe('15');
    });
    const clearedRequest = requestedUrls.at(-1);
    expect(clearedRequest?.searchParams.get('page')).toBe('0');
    expect(clearedRequest?.searchParams.get('size')).toBe('15');
    for (const parameter of [
      'ticker',
      'broker',
      'minQuantity',
      'maxQuantity',
      'fromDate',
      'toDate',
      'transactionType',
      'sortBy',
      'sortOrder',
      'splitAdjusted',
    ]) {
      expect(clearedRequest?.searchParams.has(parameter)).toBe(false);
    }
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

  it('submits a transaction, closes the dialog, and refreshes the transaction list', async () => {
    const user = userEvent.setup();
    const requests: URL[] = [];
    let getCount = 0;
    let submittedTransaction: unknown;
    let idempotencyKey: string | null = null;

    server.use(
      http.get(TRANSACTIONS_URL, ({ request }) => {
        requests.push(new URL(request.url));
        getCount += 1;
        const content = getCount === 1 ? [transaction()] : [transaction({ id: 'transaction-2', ticker: 'AAPL' })];
        return HttpResponse.json(pageResponse(content, 0, 10));
      }),
      http.get(BROKERS_URL, () =>
        HttpResponse.json([
          {
            id: 'broker-1',
            name: 'IOL',
            canEdit: true,
            canDelete: true,
          } satisfies BrokerResponse,
        ]),
      ),
      http.post(CEDEARS_TRANSACTIONS_URL, async ({ request }) => {
        submittedTransaction = await request.json();
        idempotencyKey = request.headers.get('Idempotency-Key');
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderWithQueryClient(<TransactionsPage />);
    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Cedear Transaction' }));
    const dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });

    await fillTransactionForm(user, dialog, { ticker: 'AAPL', quantity: '3', subtotal: '1250.50' });
    await user.click(within(dialog).getByRole('button', { name: 'Add tax' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'Tax 1 name' }), 'Commission');
    await user.type(within(dialog).getByRole('textbox', { name: 'Tax 1 amount' }), '2.50');
    await user.click(within(dialog).getByRole('button', { name: 'Add Transaction' }));

    await waitFor(() =>
      expect(submittedTransaction).toEqual({
        ticker: 'AAPL',
        quantity: 3,
        type: 'BUY',
        subtotal: 1250.5,
        taxes: { Commission: 2.5 },
        brokerId: 'broker-1',
        date: '2026-01-15T12:00',
      }),
    );
    expect(idempotencyKey).toMatch(/^[0-9a-f-]{36}$/i);
    expect(await screen.findByRole('cell', { name: 'AAPL' })).toBeInTheDocument();
    expect(requests.length).toBeGreaterThan(1);
    expect(screen.queryByRole('dialog', { name: 'Add Cedear Transaction' })).not.toBeInTheDocument();
  });

  it('closes after a mock transaction POST without adding the transaction to the list', async () => {
    vi.stubEnv('MODE', 'mock');
    const user = userEvent.setup();
    server.use(
      http.get(TRANSACTIONS_URL, () => HttpResponse.json(pageResponse([transaction()], 0, 10))),
      http.get(BROKERS_URL, () =>
        HttpResponse.json([
          {
            id: 'broker-1',
            name: 'IOL',
            canEdit: true,
            canDelete: true,
          } satisfies BrokerResponse,
        ]),
      ),
      ...cedearHandlers,
    );

    renderWithQueryClient(<TransactionsPage />);
    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Cedear Transaction' }));
    const dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    await fillTransactionForm(user, dialog, { ticker: 'AAPL', quantity: '3', subtotal: '1250.50' });
    await user.click(within(dialog).getByRole('button', { name: 'Add Transaction' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Add Cedear Transaction' })).not.toBeInTheDocument();
    });
    expect(screen.queryByRole('cell', { name: 'AAPL' })).not.toBeInTheDocument();
  });

  it('keeps the transaction dialog open and displays API validation errors', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(TRANSACTIONS_URL, () => HttpResponse.json(pageResponse([transaction()], 0, 10))),
      http.get(BROKERS_URL, () =>
        HttpResponse.json([
          {
            id: 'broker-1',
            name: 'IOL',
            canEdit: true,
            canDelete: true,
          } satisfies BrokerResponse,
        ]),
      ),
      http.post(CEDEARS_TRANSACTIONS_URL, () =>
        HttpResponse.json(
          {
            title: 'Invalid transaction',
            status: 422,
            detail: 'The transaction could not be saved.',
            instance: '/v1/transactions',
            errors: ['Ticker is not supported.'],
          },
          { status: 422 },
        ),
      ),
    );

    renderWithQueryClient(<TransactionsPage />);
    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add Cedear Transaction' }));

    const dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    await fillTransactionForm(user, dialog, { ticker: 'INVALID', quantity: '1', subtotal: '10' });
    await user.click(within(dialog).getByRole('button', { name: 'Add Transaction' }));

    expect(await within(dialog).findByText('Invalid transaction (422)')).toBeInTheDocument();
    expect(within(dialog).getByText('Ticker is not supported.')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add Cedear Transaction' })).toBeInTheDocument();
  });
});
