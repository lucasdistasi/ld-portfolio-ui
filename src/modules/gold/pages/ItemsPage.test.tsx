import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PageResponse } from '@/shared/types/pageResponse';
import type { AurumResponse } from '@/modules/gold/types/responses/aurumResponse';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { selectOptionWithKeyboard } from '@/test/selectOptionWithKeyboard';
import { server } from '@/test/server';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { ItemsPage } from './ItemsPage';

const AURUM_URL = `${env.api.aurumBalanceTrackerApiBaseUrl}/v1/aurum`;
const VAULTS_URL = `${env.api.aurumBalanceTrackerApiBaseUrl}/v1/vaults`;
const TRANSACTIONS_BY_ITEM_URL = `${env.api.transactionServiceApiBaseUrl}/v1/gold-transactions/item/:itemId`;

const homeVault = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'HOME SAFE',
};

function item(overrides: Partial<AurumResponse> = {}): AurumResponse {
  return {
    id: 'gold-1',
    price: '1250.50',
    grams: '10.00',
    karat: 24,
    type: 'BAR',
    description: 'Gold bar 10 g',
    supplier: 'Casa de Moneda',
    vault: homeVault,
    unrealizedPnl: {
      netUnrealizedPnl: '50.00',
      percentageUnrealizedPnl: '4.0000',
    },
    ...overrides,
  };
}

function pageResponse(
  content: AurumResponse[],
  page: number,
  size: number,
  totalElements = content.length,
): PageResponse<AurumResponse> {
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

function registerPagedItems(items: AurumResponse[]) {
  const requests: URL[] = [];

  server.use(
    http.get(AURUM_URL, ({ request }) => {
      const url = new URL(request.url);
      requests.push(url);
      const page = Number(url.searchParams.get('page') ?? 0);
      const size = Number(url.searchParams.get('size') ?? 10);
      return HttpResponse.json(pageResponse(items.slice(page * size, (page + 1) * size), page, size, items.length));
    }),
  );

  return requests;
}

async function fillItemForm(user: ReturnType<typeof userEvent.setup>, dialog: HTMLElement) {
  await selectOptionWithKeyboard(user, 'Vault', homeVault.name);
  await user.type(within(dialog).getByRole('textbox', { name: 'Grams' }), '12.5');
  await selectOptionWithKeyboard(user, 'Karat', '24k');
  await user.type(within(dialog).getByRole('textbox', { name: 'Description' }), 'Gold bar 12.5 g');
  await selectOptionWithKeyboard(user, 'Aurum type', 'BAR');
  await user.type(within(dialog).getByRole('textbox', { name: 'Supplier' }), 'Casa de Moneda');
  await user.type(within(dialog).getByRole('textbox', { name: 'ARS Price' }), '1250000.50');
  await user.type(within(dialog).getByRole('textbox', { name: 'USD Price' }), '1250.50');
  await selectOptionWithKeyboard(user, 'Currency', 'USD');
  fireEvent.change(within(dialog).getByLabelText('Date'), {
    target: { value: '2026-10-09' },
  });
}

async function submitGoldItemForm(user: ReturnType<typeof userEvent.setup>) {
  renderWithQueryClient(<ItemsPage />);
  await screen.findByRole('cell', { name: 'Gold bar 10 g' });
  await user.click(screen.getByRole('button', { name: 'Add Gold Transaction' }));

  const dialog = screen.getByRole('dialog', { name: 'Add Gold Transaction' });
  await fillItemForm(user, dialog);
  await user.click(within(dialog).getByRole('button', { name: 'Add Item' }));

  return dialog;
}

describe('Gold ItemsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
    vi.unstubAllEnvs();
  });

  it('announces loading and renders item details and PnL from the API', async () => {
    server.use(
      http.get(AURUM_URL, async () => {
        await delay(50);
        return HttpResponse.json(
          pageResponse(
            [
              item(),
              item({
                id: 'gold-2',
                type: 'COIN',
                karat: 22,
                description: 'Gold coin at a loss',
                unrealizedPnl: {
                  netUnrealizedPnl: '-5.25',
                  percentageUnrealizedPnl: '-2.5000',
                },
              }),
              item({
                id: 'gold-3',
                description: 'Gold without PnL',
                unrealizedPnl: null,
              }),
            ],
            0,
            10,
          ),
        );
      }),
    );

    renderWithQueryClient(<ItemsPage />);

    expect(screen.getByRole('status', { name: 'Loading gold items' })).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'Gold bar 10 g' })).toBeInTheDocument();

    const row = screen.getByRole('cell', { name: 'Gold bar 10 g' }).closest('tr');
    expect(row).not.toBeNull();
    expect(within(row!).getByText('BAR')).toBeInTheDocument();
    expect(within(row!).getByText('24k')).toBeInTheDocument();
    expect(within(row!).getByText('10.00g')).toBeInTheDocument();
    expect(within(row!).getByText('$1,250.50')).toBeInTheDocument();
    expect(within(row!).getByText('+$50.00')).toBeInTheDocument();
    expect(within(row!).getByText('+4.00%')).toBeInTheDocument();
    expect(within(row!).getByText('HOME SAFE')).toBeInTheDocument();
    expect(within(row!).getByText('Casa de Moneda')).toBeInTheDocument();

    const lossRow = screen.getByRole('cell', { name: 'Gold coin at a loss' }).closest('tr');
    expect(lossRow).not.toBeNull();
    expect(within(lossRow!).getByText('-$5.25').closest('div')).toHaveClass('text-red-400');
    expect(within(lossRow!).getByText('-2.50%')).toBeInTheDocument();

    const missingPnlRow = screen.getByRole('cell', { name: 'Gold without PnL' }).closest('tr');
    expect(missingPnlRow).not.toBeNull();
    expect(within(missingPnlRow!).getByText('—')).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: 'Loading gold items' })).not.toBeInTheDocument();
  });

  it('masks item weight, valuation, and dollar PnL while leaving percentage PnL visible', async () => {
    registerPagedItems([item()]);
    usePrivacyMode.getState().toggle();

    renderWithQueryClient(<ItemsPage />);

    const row = (await screen.findByRole('cell', { name: 'Gold bar 10 g' })).closest('tr');
    expect(row).not.toBeNull();
    expect(within(row!).getAllByText('••••••')).toHaveLength(3);
    expect(within(row!).queryByText('10.00g')).not.toBeInTheDocument();
    expect(within(row!).queryByText('$1,250.50')).not.toBeInTheDocument();
    expect(within(row!).queryByText('+$50.00')).not.toBeInTheDocument();
    expect(within(row!).getByText('+4.00%')).toBeInTheDocument();
  });

  it('paginates items and resets to the first page when the page size changes', async () => {
    const user = userEvent.setup();
    const allItems = Array.from({ length: 21 }, (_, index) =>
      item({ id: `gold-${index + 1}`, description: `Gold item ${index + 1}` }),
    );
    const requests = registerPagedItems(allItems);

    renderWithQueryClient(<ItemsPage />);

    expect(await screen.findByRole('cell', { name: 'Gold item 10' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Table pagination' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(await screen.findByRole('cell', { name: 'Gold item 11' })).toBeInTheDocument();
    expect(requests.at(-1)?.searchParams.get('page')).toBe('1');

    await selectOptionWithKeyboard(user, 'Results per page', '15');
    expect(await screen.findByRole('cell', { name: 'Gold item 15' })).toBeInTheDocument();
    expect(requests.at(-1)?.searchParams.get('page')).toBe('0');
    expect(requests.at(-1)?.searchParams.get('size')).toBe('15');
    expect(screen.getByText('Showing 15 of 21 results')).toBeInTheDocument();
  });

  it('supports pagination ellipses, previous/next, and bounded page jumps', async () => {
    const user = userEvent.setup();
    const allItems = Array.from({ length: 121 }, (_, index) =>
      item({ id: `gold-${index + 1}`, description: `Gold item ${index + 1}` }),
    );
    registerPagedItems(allItems);

    renderWithQueryClient(<ItemsPage />);
    expect(await screen.findByRole('cell', { name: 'Gold item 10' })).toBeInTheDocument();
    expect(screen.getAllByText('...')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(await screen.findByRole('cell', { name: 'Gold item 11' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(await screen.findByRole('cell', { name: 'Gold item 1' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Jump back 10 pages' }));
    expect(await screen.findByRole('cell', { name: 'Gold item 1' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Jump forward 10 pages' }));
    expect(await screen.findByRole('cell', { name: 'Gold item 101' })).toBeInTheDocument();
    expect(screen.getAllByText('...')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Jump forward 10 pages' }));
    expect(await screen.findByRole('cell', { name: 'Gold item 121' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 13' })).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByRole('button', { name: 'Jump back 10 pages' }));
    expect(await screen.findByRole('cell', { name: 'Gold item 21' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(await screen.findByRole('cell', { name: 'Gold item 31' })).toBeInTheDocument();
  });

  it('opens item details with the matching transaction history', async () => {
    const user = userEvent.setup();
    const goldTransaction: GoldTransactionResponse = {
      id: 'gold-tx-1',
      itemId: 'gold-1',
      arsPrice: 1_250_000.5,
      usdPrice: 1250.5,
      currency: 'USD',
      transactionType: 'BUY',
      date: '2026-10-09',
    };

    server.use(
      http.get(AURUM_URL, () => HttpResponse.json(pageResponse([item()], 0, 10))),
      http.get(TRANSACTIONS_BY_ITEM_URL, ({ params }) =>
        params.itemId === 'gold-1' ? HttpResponse.json([goldTransaction]) : HttpResponse.json([]),
      ),
    );

    renderWithQueryClient(<ItemsPage />);
    await screen.findByRole('cell', { name: 'Gold bar 10 g' });
    await user.click(screen.getByRole('button', { name: 'View Gold bar 10 g details' }));

    const dialog = await screen.findByRole('dialog', { name: 'Item Details' });
    expect(within(dialog).getByText('Gold bar 10 g')).toBeInTheDocument();
    expect(within(dialog).getByText('Transactions Details')).toBeInTheDocument();
    expect(within(dialog).getByText('October 9, 2026')).toBeInTheDocument();
    expect(within(dialog).getByText('ARS 1,250,000.50')).toBeInTheDocument();
    expect(within(dialog).getByText('USD 1,250.50')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Item Details' })).not.toBeInTheDocument());
  });

  it('shows an empty transaction history when the selected item has none', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(AURUM_URL, () => HttpResponse.json(pageResponse([item()], 0, 10))),
      http.get(TRANSACTIONS_BY_ITEM_URL, () => new HttpResponse(null, { status: 204 })),
    );

    renderWithQueryClient(<ItemsPage />);
    await screen.findByRole('cell', { name: 'Gold bar 10 g' });
    await user.click(screen.getByRole('button', { name: 'View Gold bar 10 g details' }));

    const dialog = await screen.findByRole('dialog', { name: 'Item Details' });
    expect(await within(dialog).findByText('No transactions found for this item.')).toBeInTheDocument();
  });

  it('shows an error when item transaction history cannot be loaded', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(AURUM_URL, () => HttpResponse.json(pageResponse([item()], 0, 10))),
      http.get(TRANSACTIONS_BY_ITEM_URL, () => HttpResponse.json({ detail: 'Unavailable' }, { status: 503 })),
    );

    renderWithQueryClient(<ItemsPage />);
    await screen.findByRole('cell', { name: 'Gold bar 10 g' });
    await user.click(screen.getByRole('button', { name: 'View Gold bar 10 g details' }));

    const dialog = await screen.findByRole('dialog', { name: 'Item Details' });
    expect(await within(dialog).findByText('Failed to load transactions.')).toBeInTheDocument();
  });

  it('closes the add-transaction dialog when dismissed with Escape', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(AURUM_URL, () => HttpResponse.json(pageResponse([item()], 0, 10))),
      http.get(VAULTS_URL, () => HttpResponse.json([homeVault])),
    );

    renderWithQueryClient(<ItemsPage />);
    await screen.findByRole('cell', { name: 'Gold bar 10 g' });
    await user.click(screen.getByRole('button', { name: 'Add Gold Transaction' }));
    expect(screen.getByRole('dialog', { name: 'Add Gold Transaction' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Add Gold Transaction' })).not.toBeInTheDocument());
  });

  it('submits an item transaction with numeric values and refreshes the item list', async () => {
    const user = userEvent.setup();
    const submittedItem = item({ id: 'gold-2', description: 'Gold bar 12.5 g', grams: '12.50' });
    let requestBody: unknown;
    let idempotencyKey: string | null = null;
    let submitted = false;
    const requests: URL[] = [];

    server.use(
      http.get(AURUM_URL, ({ request }) => {
        requests.push(new URL(request.url));
        const content = submitted ? [item(), submittedItem] : [item()];
        return HttpResponse.json(pageResponse(content, 0, 10));
      }),
      http.get(VAULTS_URL, () => HttpResponse.json([homeVault])),
      http.post(AURUM_URL, async ({ request }) => {
        requestBody = await request.json();
        idempotencyKey = request.headers.get('Idempotency-Key');
        submitted = true;
        return HttpResponse.json({ id: 'gold-2', price: '1250.50', grams: '12.50', karat: 24 }, { status: 201 });
      }),
    );

    await submitGoldItemForm(user);

    await waitFor(() =>
      expect(requestBody).toEqual({
        grams: 12.5,
        karat: 24,
        arsPrice: 1250000.5,
        usdPrice: 1250.5,
        currency: 'USD',
        transactionType: 'BUY',
        date: '2026-10-09',
        description: 'Gold bar 12.5 g',
        type: 'BAR',
        vaultId: homeVault.id,
        supplier: 'Casa de Moneda',
      }),
    );
    expect(idempotencyKey).toMatch(/^[0-9a-f-]{36}$/i);
    expect(await screen.findByRole('cell', { name: 'Gold bar 12.5 g' })).toBeInTheDocument();
    expect(requests.length).toBeGreaterThan(1);
    expect(screen.queryByRole('dialog', { name: 'Add Gold Transaction' })).not.toBeInTheDocument();
  });

  it('closes after a mock POST without adding the item to the list', async () => {
    vi.stubEnv('MODE', 'mock');
    const user = userEvent.setup();
    let postRequests = 0;
    server.use(
      http.get(AURUM_URL, () => HttpResponse.json(pageResponse([item()], 0, 10))),
      http.get(VAULTS_URL, () => HttpResponse.json([homeVault])),
      http.post(AURUM_URL, () => {
        postRequests += 1;
        return HttpResponse.json(item({ id: 'gold-2' }), { status: 201 });
      }),
    );

    await submitGoldItemForm(user);

    await waitFor(() => {
      expect(postRequests).toBe(1);
      expect(screen.queryByRole('dialog', { name: 'Add Gold Transaction' })).not.toBeInTheDocument();
    });
    expect(screen.queryByRole('cell', { name: 'Gold bar 12.5 g' })).not.toBeInTheDocument();
  });

  it('keeps the transaction dialog open and reports API validation failures', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(AURUM_URL, () => HttpResponse.json(pageResponse([item()], 0, 10))),
      http.get(VAULTS_URL, () => HttpResponse.json([homeVault])),
      http.post(AURUM_URL, () =>
        HttpResponse.json(
          {
            title: 'Invalid gold item',
            status: 422,
            detail: 'The gold transaction could not be saved.',
            instance: '/v1/aurum',
            errors: ['The selected vault is unavailable.'],
          },
          { status: 422 },
        ),
      ),
    );

    const dialog = await submitGoldItemForm(user);

    expect(await within(dialog).findByText('Invalid gold item (422)')).toBeInTheDocument();
    expect(within(dialog).getByText('The selected vault is unavailable.')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add Gold Transaction' })).toBeInTheDocument();
  });
});
