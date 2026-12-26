import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PageResponse } from '@/shared/types/pageResponse';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse';
import type { AurumResponse } from '@/modules/gold/types/responses/aurumResponse';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { selectOptionWithKeyboard } from '@/test/selectOptionWithKeyboard';
import { server } from '@/test/server';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { goldHandlers } from '@/modules/mocks/handlers/gold';
import { TransactionsPage } from './TransactionsPage';

const TRANSACTIONS_URL = `${env.api.transactionServiceApiBaseUrl}/v1/gold-transactions`;
const AURUM_URL = `${env.api.aurumBalanceTrackerApiBaseUrl}/v1/aurum`;
const VAULTS_URL = `${env.api.aurumBalanceTrackerApiBaseUrl}/v1/vaults`;
const HOME_VAULT = { id: '00000000-0000-4000-8000-000000000001', name: 'HOME SAFE' };

function transaction(overrides: Partial<GoldTransactionResponse> = {}): GoldTransactionResponse {
  return {
    id: 'gold-tx-1',
    itemId: 'gold-1',
    arsPrice: 1_250_000.5,
    usdPrice: 1250.5,
    currency: 'USD',
    transactionType: 'BUY',
    date: '2026-10-09',
    ...overrides,
  };
}

function pageResponse(
  content: GoldTransactionResponse[],
  page: number,
  size: number,
  totalElements = content.length,
): PageResponse<GoldTransactionResponse> {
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

function registerTransactionsHandler(respond: (url: URL) => PageResponse<GoldTransactionResponse>): URL[] {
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

async function fillItemForm(user: ReturnType<typeof userEvent.setup>, dialog: HTMLElement) {
  await selectOptionWithKeyboard(user, 'Vault', HOME_VAULT.name);
  await user.type(within(dialog).getByRole('textbox', { name: 'Grams' }), '12.5');
  await selectOptionWithKeyboard(user, 'Karat', '24k');
  await user.type(within(dialog).getByRole('textbox', { name: 'Description' }), 'Gold bar 12.5 g');
  await selectOptionWithKeyboard(user, 'Aurum type', 'BAR');
  await user.type(within(dialog).getByRole('textbox', { name: 'Supplier' }), 'Casa de Moneda');
  await user.type(within(dialog).getByRole('textbox', { name: 'ARS Price' }), '1250000.50');
  await user.type(within(dialog).getByRole('textbox', { name: 'USD Price' }), '1250.50');
  await selectOptionWithKeyboard(user, 'Currency', 'USD');
  fireEvent.change(within(dialog).getByLabelText('Date'), { target: { value: '2026-10-09' } });
}

describe('Gold TransactionsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
    vi.unstubAllEnvs();
  });

  it('announces loading and renders transaction values from the API', async () => {
    server.use(
      http.get(TRANSACTIONS_URL, async () => {
        await delay(50);
        return HttpResponse.json(pageResponse([transaction()], 0, 10));
      }),
    );

    renderWithQueryClient(<TransactionsPage />);

    expect(screen.getByRole('status', { name: 'Loading gold transactions' })).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'October 9, 2026' })).toBeInTheDocument();

    const row = screen.getByRole('cell', { name: 'October 9, 2026' }).closest('tr');
    expect(row).not.toBeNull();
    expect(within(row!).getByText('BUY')).toBeInTheDocument();

    const cells = within(row!).getAllByRole('cell');
    expect(cells[2]).toHaveTextContent('USD');
    expect(cells[3]).toHaveTextContent('ARS 1,250,000.50');
    expect(cells[4]).toHaveTextContent('USD 1,250.50');
    expect(screen.queryByRole('status', { name: 'Loading gold transactions' })).not.toBeInTheDocument();
  });

  it('masks personal transaction amounts in the list', async () => {
    registerTransactionsHandler(() => pageResponse([transaction()], 0, 10));
    usePrivacyMode.getState().toggle();

    renderWithQueryClient(<TransactionsPage />);

    const row = (await screen.findByRole('cell', { name: 'October 9, 2026' })).closest('tr');
    expect(row).not.toBeNull();
    expect(within(row!).getAllByText('••••••')).toHaveLength(2);
    expect(row).not.toHaveTextContent('1,250,000.50');
    expect(row).not.toHaveTextContent('1,250.50');
  });

  it('applies price, currency, date, and sorting filters as query parameters', async () => {
    const user = userEvent.setup();
    const filtered = transaction({
      id: 'gold-tx-filtered',
      itemId: 'gold-filtered',
      currency: 'USD',
      transactionType: 'SELL',
      date: '2026-10-15',
    });
    const requests = registerTransactionsHandler((url) => {
      return url.searchParams.get('minPrice') === '1000'
        ? pageResponse([filtered], 0, 10)
        : pageResponse([transaction()], 0, 10);
    });

    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('cell', { name: 'October 9, 2026' });

    await selectOptionWithKeyboard(user, 'Price in', 'ARS');
    await user.type(screen.getByRole('spinbutton', { name: 'Price ≥' }), '1000');
    await user.type(screen.getByRole('spinbutton', { name: 'Price ≤' }), '2000000');
    await selectOptionWithKeyboard(user, 'Paid in', 'USD');
    fireEvent.change(screen.getByLabelText('Date from'), { target: { value: '2026-10-01' } });
    fireEvent.change(screen.getByLabelText('Date to'), { target: { value: '2026-10-31' } });
    await selectOptionWithKeyboard(user, 'Sort by', 'ARS Price');
    await selectOptionWithKeyboard(user, 'Direction', 'Ascending');
    await user.click(screen.getByRole('button', { name: 'Apply' }));

    expect(await screen.findByRole('cell', { name: 'October 15, 2026' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'October 9, 2026' })).not.toBeInTheDocument();

    const appliedRequest = requests.at(-1);
    expect(appliedRequest?.searchParams.get('page')).toBe('0');
    expect(appliedRequest?.searchParams.get('size')).toBe('10');
    expect(appliedRequest?.searchParams.get('currency')).toBe('ARS');
    expect(appliedRequest?.searchParams.get('minPrice')).toBe('1000');
    expect(appliedRequest?.searchParams.get('maxPrice')).toBe('2000000');
    expect(appliedRequest?.searchParams.get('transactionCurrency')).toBe('USD');
    expect(appliedRequest?.searchParams.get('fromDate')).toBe('2026-10-01');
    expect(appliedRequest?.searchParams.get('toDate')).toBe('2026-10-31');
    expect(appliedRequest?.searchParams.get('sortBy')).toBe('ARS_PRICE');
    expect(appliedRequest?.searchParams.get('sortOrder')).toBe('ASC');
  });

  it('blocks invalid price and date ranges without issuing another request', async () => {
    const user = userEvent.setup();
    const requests = registerTransactionsHandler(() => pageResponse([transaction()], 0, 10));

    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('cell', { name: 'October 9, 2026' });

    await user.type(screen.getByRole('spinbutton', { name: 'Price ≥' }), '5000');
    await user.type(screen.getByRole('spinbutton', { name: 'Price ≤' }), '100');
    fireEvent.change(screen.getByLabelText('Date from'), { target: { value: '2026-11-01' } });
    fireEvent.change(screen.getByLabelText('Date to'), { target: { value: '2026-10-01' } });

    expect(screen.getByText('Min price must be less than or equal to max price')).toBeInTheDocument();
    expect(screen.getByText('From date must be on or before to date')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
    expect(requests).toHaveLength(1);
  });

  it('changes pages, updates page size, and clears filters back to the first page', async () => {
    const user = userEvent.setup();
    const allTransactions = Array.from({ length: 21 }, (_, index) =>
      transaction({
        id: `gold-tx-${index + 1}`,
        date: `2026-10-${String((index % 28) + 1).padStart(2, '0')}`,
      }),
    );
    const requests = registerTransactionsHandler((url) => {
      const page = Number(url.searchParams.get('page') ?? 0);
      const size = Number(url.searchParams.get('size') ?? 10);
      const transactions = url.searchParams.get('currency') === 'ARS' ? [allTransactions[20]] : allTransactions;
      return pageResponse(transactions.slice(page * size, (page + 1) * size), page, size, transactions.length);
    });

    renderWithQueryClient(<TransactionsPage />);
    expect(await screen.findByRole('cell', { name: 'October 10, 2026' })).toBeInTheDocument();
    await selectOptionWithKeyboard(user, 'Price in', 'ARS');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByRole('cell', { name: 'October 21, 2026' })).toBeInTheDocument();
    expect(requests.at(-1)?.searchParams.get('currency')).toBe('ARS');

    await selectOptionWithKeyboard(user, 'Price in', 'USD');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    await screen.findByRole('cell', { name: 'October 10, 2026' });
    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(await screen.findByRole('cell', { name: 'October 11, 2026' })).toBeInTheDocument();
    expect(requests.at(-1)?.searchParams.get('page')).toBe('1');

    await selectOptionWithKeyboard(user, 'Results per page', '15');
    expect(await screen.findByRole('cell', { name: 'October 15, 2026' })).toBeInTheDocument();
    expect(requests.at(-1)?.searchParams.get('page')).toBe('0');
    expect(requests.at(-1)?.searchParams.get('size')).toBe('15');

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByRole('cell', { name: 'October 10, 2026' })).toBeInTheDocument();
    expect(requests.at(-1)?.searchParams.get('page')).toBe('0');
    expect(requests.at(-1)?.searchParams.get('size')).toBe('15');
    expect(requests.at(-1)?.searchParams.has('currency')).toBe(false);
    expect(screen.getByRole('combobox', { name: 'Price in' })).toHaveTextContent('USD');
  });

  it('shows the matching item details when a transaction is opened', async () => {
    const user = userEvent.setup();
    const goldItem: AurumResponse = {
      id: 'gold-1',
      price: '1250.50',
      grams: '10.00',
      karat: 24,
      type: 'BAR',
      description: 'Gold bar 10 g',
      supplier: 'Casa de Moneda',
      vault: HOME_VAULT,
      unrealizedPnl: {
        netUnrealizedPnl: '50.00',
        percentageUnrealizedPnl: '4.0000',
      },
    };

    server.use(
      http.get(TRANSACTIONS_URL, () => HttpResponse.json(pageResponse([transaction()], 0, 10))),
      http.get(`${AURUM_URL}/:itemId`, ({ params }) =>
        params.itemId === goldItem.id ? HttpResponse.json(goldItem) : HttpResponse.json({}, { status: 404 }),
      ),
    );

    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('cell', { name: 'October 9, 2026' });
    await user.click(screen.getByRole('button', { name: 'View transaction gold-tx-1' }));

    const dialog = await screen.findByRole('dialog', { name: 'Transaction Details' });
    expect(within(dialog).getByText('Gold bar 10 g')).toBeInTheDocument();
    expect(within(dialog).getByText('+$50.00')).toBeInTheDocument();
    expect(within(dialog).getByText('ARS 1,250,000.50')).toBeInTheDocument();
    expect(within(dialog).getByText('USD 1,250.50')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Transaction Details' })).not.toBeInTheDocument());
  });

  it('masks private values in transaction details while preserving PnL percentage', async () => {
    const user = userEvent.setup();
    const goldItem: AurumResponse = {
      id: 'gold-1',
      price: '1250.50',
      grams: '10.00',
      karat: 24,
      type: 'BAR',
      description: 'Gold bar 10 g',
      supplier: 'Casa de Moneda',
      vault: HOME_VAULT,
      unrealizedPnl: {
        netUnrealizedPnl: '50.00',
        percentageUnrealizedPnl: '4.0000',
      },
    };

    server.use(
      http.get(TRANSACTIONS_URL, () => HttpResponse.json(pageResponse([transaction()], 0, 10))),
      http.get(`${AURUM_URL}/:itemId`, () => HttpResponse.json(goldItem)),
    );
    usePrivacyMode.getState().toggle();

    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('cell', { name: 'October 9, 2026' });
    await user.click(screen.getByRole('button', { name: 'View transaction gold-tx-1' }));

    const dialog = await screen.findByRole('dialog', { name: 'Transaction Details' });
    expect(await within(dialog).findAllByText('••••••')).toHaveLength(5);
    expect(dialog).not.toHaveTextContent('1,250,000.50');
    expect(dialog).not.toHaveTextContent('1,250.50');
    expect(dialog).not.toHaveTextContent('+$50.00');
    expect(dialog).toHaveTextContent('+4.00%');
  });

  it('keeps transaction details open and shows an item API error', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(TRANSACTIONS_URL, () => HttpResponse.json(pageResponse([transaction()], 0, 10))),
      http.get(`${AURUM_URL}/:itemId`, () =>
        HttpResponse.json(
          {
            title: 'Item not found',
            status: 404,
            detail: 'The gold item could not be found.',
            instance: '/v1/aurum/gold-1',
            errors: ['The item may have been removed.'],
          },
          { status: 404 },
        ),
      ),
    );

    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('cell', { name: 'October 9, 2026' });
    await user.click(screen.getByRole('button', { name: 'View transaction gold-tx-1' }));

    const dialog = await screen.findByRole('dialog', { name: 'Transaction Details' });
    expect(await within(dialog).findByText('Item not found (404)')).toBeInTheDocument();
    expect(within(dialog).getByText('The item may have been removed.')).toBeInTheDocument();
    expect(within(dialog).getByText('October 9, 2026')).toBeInTheDocument();
  });

  it('submits a gold item and immediately shows the pending transaction row', async () => {
    const user = userEvent.setup();
    let submittedItem: unknown;

    server.use(
      http.get(TRANSACTIONS_URL, () => HttpResponse.json(pageResponse([transaction()], 0, 10))),
      http.get(VAULTS_URL, () => HttpResponse.json([HOME_VAULT])),
      http.post(AURUM_URL, async ({ request }) => {
        submittedItem = await request.json();
        return HttpResponse.json({ id: 'gold-new', price: '1250.50', grams: '12.50', karat: 24 }, { status: 201 });
      }),
    );

    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('cell', { name: 'October 9, 2026' });
    await user.click(screen.getByRole('button', { name: 'Add Gold Transaction' }));

    const dialog = screen.getByRole('dialog', { name: 'Add Gold Transaction' });
    await fillItemForm(user, dialog);
    await user.click(within(dialog).getByRole('button', { name: 'Add Item' }));

    expect(await screen.findByText('Processing...')).toBeInTheDocument();

    const pendingRow = screen.getAllByRole('row')[1];
    expect(pendingRow).toBeDefined();
    expect(within(pendingRow).getByRole('cell', { name: 'ARS 1,250,000.50' })).toBeInTheDocument();
    expect(within(pendingRow).getByRole('cell', { name: 'USD 1,250.50' })).toBeInTheDocument();

    await waitFor(() => expect(submittedItem).toMatchObject({ grams: 12.5, arsPrice: 1250000.5, usdPrice: 1250.5 }));
    expect(screen.queryByRole('dialog', { name: 'Add Gold Transaction' })).not.toBeInTheDocument();
  });

  it('closes after a mock POST without adding an optimistic transaction row', async () => {
    vi.stubEnv('MODE', 'mock');
    const user = userEvent.setup();
    const existingTransaction = transaction({ date: '2026-09-10' });
    server.use(
      http.get(TRANSACTIONS_URL, () => HttpResponse.json(pageResponse([existingTransaction], 0, 10))),
      ...goldHandlers,
    );

    renderWithQueryClient(<TransactionsPage />);
    await screen.findByRole('cell', { name: 'September 10, 2026' });
    await user.click(screen.getByRole('button', { name: 'Add Gold Transaction' }));

    const dialog = screen.getByRole('dialog', { name: 'Add Gold Transaction' });
    await fillItemForm(user, dialog);
    fireEvent.change(within(dialog).getByLabelText('Date'), { target: { value: '2026-11-12' } });
    await user.click(within(dialog).getByRole('button', { name: 'Add Item' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Add Gold Transaction' })).not.toBeInTheDocument();
    });
    expect(screen.queryByText('Processing...')).not.toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'November 12, 2026' })).not.toBeInTheDocument();
  });
});
