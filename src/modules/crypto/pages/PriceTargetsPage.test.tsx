import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '@/shared/config/env';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { cryptoCatalog } from '@/modules/mocks/data/cryptoCatalog';
import { cryptoPriceTargets } from '@/modules/mocks/data/priceTargets';
import { PriceTargetsPage } from './PriceTargetsPage';

const PRICE_TARGETS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/price-targets`;
const CRYPTO_CATALOG_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/cryptos/catalog`;

const renderPriceTargetsPage = () =>
  renderWithQueryClient(
    <MemoryRouter>
      <PriceTargetsPage />
    </MemoryRouter>,
  );

describe('PriceTargetsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
    vi.unstubAllEnvs();
  });

  it('shows current prices, targets, changes, and enables price target actions', async () => {
    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: cryptoPriceTargets.length,
          currentPageSize: cryptoPriceTargets.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content: cryptoPriceTargets,
        }),
      ),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    expect(screen.getByRole('button', { name: 'Add Price Target' })).toBeEnabled();
    expect(within(table).getAllByRole('row')).toHaveLength(cryptoPriceTargets.length + 1);
    const bitcoinEditButtons = screen.getAllByRole('button', { name: 'Edit Bitcoin price target' });
    const bitcoinDeleteButtons = screen.getAllByRole('button', { name: 'Delete Bitcoin price target' });
    expect(bitcoinEditButtons).toHaveLength(3);
    expect(bitcoinDeleteButtons).toHaveLength(3);
    bitcoinEditButtons.forEach((button) => expect(button).toBeEnabled());
    bitcoinDeleteButtons.forEach((button) => expect(button).toBeEnabled());

    const bitcoinRows = within(table).getAllByRole('row', { name: /Bitcoin/ });
    expect(bitcoinRows).toHaveLength(3);
    expect(within(bitcoinRows[0]).getByText('$46,821.00')).toBeInTheDocument();
    expect(within(bitcoinRows[0]).getByText('$100,000.00')).toBeInTheDocument();
    expect(within(bitcoinRows[0]).getByText('+$53,179.00')).toBeInTheDocument();
    expect(within(bitcoinRows[0]).getByText('+113.58%')).toBeInTheDocument();
    expect(within(bitcoinRows[1]).getByText('$105,000.00')).toBeInTheDocument();
    expect(within(bitcoinRows[1]).getByText('+$58,179.00')).toBeInTheDocument();
    expect(within(bitcoinRows[1]).getByText('+124.26%')).toBeInTheDocument();
    expect(within(bitcoinRows[2]).getByText('$115,000.00')).toBeInTheDocument();
    expect(within(bitcoinRows[2]).getByText('+$68,179.00')).toBeInTheDocument();
    expect(within(bitcoinRows[2]).getByText('+145.62%')).toBeInTheDocument();

    const ethereumRows = within(table).getAllByRole('row', { name: /Ethereum/ });
    expect(ethereumRows).toHaveLength(2);
    expect(within(ethereumRows[0]).getByText('$1,512.16')).toBeInTheDocument();
    expect(within(ethereumRows[0]).getByText('$1,000.00')).toBeInTheDocument();
    expect(within(ethereumRows[0]).getByText('-$512.16')).toBeInTheDocument();
    expect(within(ethereumRows[0]).getByText('-33.87%')).toBeInTheDocument();
    expect(within(ethereumRows[1]).getByText('$3,000.00')).toBeInTheDocument();
    expect(within(ethereumRows[1]).getByText('+$1,487.84')).toBeInTheDocument();
    expect(within(ethereumRows[1]).getByText('+98.39%')).toBeInTheDocument();

    const solanaRows = within(table).getAllByRole('row', { name: /Solana/ });
    expect(solanaRows).toHaveLength(2);
    expect(within(solanaRows[0]).getByText('$50.00')).toBeInTheDocument();
    expect(within(solanaRows[0]).getByText('-$8.98')).toBeInTheDocument();
    expect(within(solanaRows[0]).getByText('-15.23%')).toBeInTheDocument();
    expect(within(solanaRows[1]).getByText('$200.00')).toBeInTheDocument();

    const cardanoRow = within(table).getByRole('row', { name: /Cardano/ });
    expect(within(cardanoRow).getByText('$0.126274')).toBeInTheDocument();
    expect(within(cardanoRow).getByText('+$0.823726')).toBeInTheDocument();
    expect(within(cardanoRow).getByText('+652.33%')).toBeInTheDocument();
  });

  it('keeps price target values visible and column widths stable in privacy mode', async () => {
    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: cryptoPriceTargets.length,
          currentPageSize: cryptoPriceTargets.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content: cryptoPriceTargets,
        }),
      ),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    const currentHeader = within(table).getByRole('columnheader', { name: 'Current Price' });
    const targetHeader = within(table).getByRole('columnheader', { name: 'Target Price' });
    const bitcoinRow = within(table).getAllByRole('row', { name: /Bitcoin/ })[0];

    expect(table).toHaveClass('table-fixed');
    expect(currentHeader).toHaveClass('w-44');
    expect(targetHeader).toHaveClass('w-44');

    act(() => usePrivacyMode.getState().toggle());

    expect(within(bitcoinRow).getByText('$46,821.00')).toBeInTheDocument();
    expect(within(bitcoinRow).getByText('$100,000.00')).toBeInTheDocument();
    expect(within(bitcoinRow).getByText('+$53,179.00')).toBeInTheDocument();
    expect(within(bitcoinRow).queryByText('••••••')).not.toBeInTheDocument();
    expect(currentHeader).toHaveClass('w-44');
    expect(targetHeader).toHaveClass('w-44');
  });

  it('shows em dashes when the current USD valuation is unavailable', async () => {
    const unavailablePriceTarget = {
      ...cryptoPriceTargets[0],
      crypto: {
        ...cryptoPriceTargets[0].crypto,
        price: {
          usd: null,
          btc: null,
        },
        valuationStatus: 'UNAVAILABLE' as const,
      },
      changeToTarget: {
        usd: null,
        percentage: null,
      },
    };

    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: 1,
          currentPageSize: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [unavailablePriceTarget],
        }),
      ),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    const bitcoinRow = within(table).getByRole('row', { name: /Bitcoin/ });
    expect(within(bitcoinRow).getAllByText('—')).toHaveLength(3);
  });

  it('creates a price target from the crypto catalog and refreshes the list', async () => {
    const user = userEvent.setup();
    const createdTarget = {
      ...cryptoPriceTargets[0],
      targetPrice: { usd: '100000.00' },
    };
    let listedTargets: typeof cryptoPriceTargets = [];
    let postedRequest: { coinGeckoId: string; coinMarketCapId: number; targetPrice: string } | null = null;
    let requestedIncludeTracked = '';
    let requestedPlatformId: string | null = null;

    server.use(
      http.get(CRYPTO_CATALOG_URL, ({ request }) => {
        const url = new URL(request.url);
        requestedIncludeTracked = url.searchParams.get('includeTracked') ?? '';
        requestedPlatformId = url.searchParams.get('platformId');
        return HttpResponse.json({ cryptos: cryptoCatalog });
      }),
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: listedTargets.length > 0 ? 1 : 0,
          totalElements: listedTargets.length,
          currentPageSize: listedTargets.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content: listedTargets,
        }),
      ),
      http.post(PRICE_TARGETS_URL, async ({ request }) => {
        postedRequest = (await request.json()) as typeof postedRequest;
        listedTargets = [createdTarget];
        return HttpResponse.json(createdTarget, { status: 201 });
      }),
    );

    renderPriceTargetsPage();

    await user.click(screen.getByRole('button', { name: 'Add Price Target' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add Crypto Price Target' });
    await user.click(within(dialog).getByRole('combobox', { name: 'Crypto' }));
    await user.click(await screen.findByRole('option', { name: 'Bitcoin (BTC)' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'Target price (USD)' }), '100000.00');
    await user.click(within(dialog).getByRole('button', { name: 'Save Price Target' }));

    expect(screen.queryByRole('dialog', { name: 'Add Crypto Price Target' })).not.toBeInTheDocument();
    expect(await screen.findByRole('table', { name: 'Crypto price targets' })).toBeInTheDocument();
    expect(screen.getByText('$100,000.00')).toBeInTheDocument();
    expect(postedRequest).toEqual({
      coinGeckoId: 'bitcoin',
      coinMarketCapId: 1,
      targetPrice: '100000.00',
    });
    expect(requestedIncludeTracked).toBe('true');
    expect(requestedPlatformId).toBeNull();
  });

  it('confirms price target deletion, keeps it on cancel, and refreshes the list on success', async () => {
    const user = userEvent.setup();
    const priceTarget = cryptoPriceTargets[0];
    let listedPriceTargets = [priceTarget];
    let deletedPriceTargetId = '';

    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: listedPriceTargets.length > 0 ? 1 : 0,
          totalElements: listedPriceTargets.length,
          currentPageSize: listedPriceTargets.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content: listedPriceTargets,
        }),
      ),
      http.delete(`${PRICE_TARGETS_URL}/:priceTargetId`, ({ params }) => {
        deletedPriceTargetId = String(params.priceTargetId);
        listedPriceTargets = [];
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    await user.click(within(table).getByRole('button', { name: 'Delete Bitcoin price target' }));

    let dialog = await screen.findByRole('dialog', { name: 'Delete Bitcoin price target?' });
    expect(within(dialog).getByText('(BTC)')).toBeInTheDocument();
    expect(within(dialog).getByText('$100,000.00')).toBeInTheDocument();
    expect(dialog.querySelector('img')).toHaveAttribute('src', priceTarget.crypto.image);

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog', { name: 'Delete Bitcoin price target?' })).not.toBeInTheDocument();
    expect(deletedPriceTargetId).toBe('');
    expect(within(table).getByRole('row', { name: /Bitcoin/ })).toBeInTheDocument();

    await user.click(within(table).getByRole('button', { name: 'Delete Bitcoin price target' }));
    dialog = await screen.findByRole('dialog', { name: 'Delete Bitcoin price target?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete price target' }));

    expect(await screen.findByText('No price targets found.')).toBeInTheDocument();
    expect(deletedPriceTargetId).toBe(priceTarget.id);
  });

  it('loads the selected price target by ID, patches it, and refreshes the list', async () => {
    const user = userEvent.setup();
    const priceTarget = cryptoPriceTargets[0];
    const priceTargetDetails = {
      ...priceTarget,
      targetPrice: { usd: '125000' },
    };
    let listedPriceTargets = [priceTarget];
    let requestedPriceTargetId = '';
    let patchedPriceTargetId = '';
    let patchedRequest: { targetPrice: string } | null = null;

    server.use(
      http.get(PRICE_TARGETS_URL, () => {
        return HttpResponse.json({
          page: 0,
          totalPages: listedPriceTargets.length > 0 ? 1 : 0,
          totalElements: listedPriceTargets.length,
          currentPageSize: listedPriceTargets.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content: listedPriceTargets,
        });
      }),
      http.get(`${PRICE_TARGETS_URL}/:priceTargetId`, ({ params }) => {
        requestedPriceTargetId = String(params.priceTargetId);
        return HttpResponse.json(priceTargetDetails);
      }),
      http.patch(`${PRICE_TARGETS_URL}/:priceTargetId`, async ({ params, request }) => {
        patchedPriceTargetId = String(params.priceTargetId);
        patchedRequest = (await request.json()) as typeof patchedRequest;
        const updatedPriceTarget = {
          ...priceTargetDetails,
          targetPrice: { usd: patchedRequest?.targetPrice ?? '' },
        };
        listedPriceTargets = [updatedPriceTarget];
        return HttpResponse.json(updatedPriceTarget);
      }),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    await user.click(within(table).getByRole('button', { name: 'Edit Bitcoin price target' }));

    const dialog = await screen.findByRole('dialog', { name: 'Edit price target' });
    const targetPriceInput = within(dialog).getByRole('textbox', { name: 'Target price (USD)' });
    expect(targetPriceInput).toHaveValue('125000');
    expect(requestedPriceTargetId).toBe(priceTarget.id);

    await user.clear(targetPriceInput);
    await user.type(targetPriceInput, '130000');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(screen.queryByRole('dialog', { name: 'Edit price target' })).not.toBeInTheDocument();
    expect(await screen.findByText('$130,000.00')).toBeInTheDocument();
    expect(patchedPriceTargetId).toBe(priceTarget.id);
    expect(patchedRequest).toEqual({ targetPrice: '130000' });
  });

  it('validates a positive target price and closes without patching in mock mode', async () => {
    const user = userEvent.setup();
    const priceTarget = cryptoPriceTargets[0];
    let patchRequestCount = 0;

    vi.stubEnv('MODE', 'mock');
    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: 1,
          currentPageSize: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [priceTarget],
        }),
      ),
      http.patch(`${PRICE_TARGETS_URL}/:priceTargetId`, () => {
        patchRequestCount += 1;
        return HttpResponse.json(priceTarget);
      }),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    await user.click(within(table).getByRole('button', { name: 'Edit Bitcoin price target' }));

    const dialog = await screen.findByRole('dialog', { name: 'Edit price target' });
    const targetPriceInput = within(dialog).getByRole('textbox', { name: 'Target price (USD)' });
    await user.clear(targetPriceInput);
    await user.type(targetPriceInput, '0');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await within(dialog).findByText('Target price must be greater than zero.')).toBeInTheDocument();
    expect(patchRequestCount).toBe(0);

    await user.clear(targetPriceInput);
    await user.type(targetPriceInput, '200000');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(screen.queryByRole('dialog', { name: 'Edit price target' })).not.toBeInTheDocument();
    expect(patchRequestCount).toBe(0);
  });

  it('keeps the edit dialog open and shows a backend conflict when a duplicate target price is requested', async () => {
    const user = userEvent.setup();
    const priceTarget = cryptoPriceTargets[0];
    const conflictMessage = "A price target already exists for crypto 'bitcoin' at the requested price";

    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: 1,
          currentPageSize: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [priceTarget],
        }),
      ),
      http.get(`${PRICE_TARGETS_URL}/:priceTargetId`, () => HttpResponse.json(priceTarget)),
      http.patch(`${PRICE_TARGETS_URL}/:priceTargetId`, () =>
        HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Conflict',
            status: 409,
            detail: conflictMessage,
            errors: [conflictMessage],
          },
          { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    await user.click(within(table).getByRole('button', { name: 'Edit Bitcoin price target' }));

    const dialog = await screen.findByRole('dialog', { name: 'Edit price target' });
    const targetPriceInput = within(dialog).getByRole('textbox', { name: 'Target price (USD)' });
    await user.clear(targetPriceInput);
    await user.type(targetPriceInput, '105000');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await within(dialog).findByText(conflictMessage)).toBeInTheDocument();
    expect(within(dialog).getByText('Conflict (409)')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Edit price target' })).toBeInTheDocument();
  });

  it('returns to the previous page when deleting the only target on a later page', async () => {
    const user = userEvent.setup();
    const firstPageTarget = cryptoPriceTargets[0];
    const lastPageTarget = cryptoPriceTargets[5];
    let listedPriceTargets = [firstPageTarget, lastPageTarget];

    server.use(
      http.get(PRICE_TARGETS_URL, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'));
        const content = page === 0 ? listedPriceTargets.slice(0, 1) : listedPriceTargets.slice(1, 2);
        const totalPages = listedPriceTargets.length;

        return HttpResponse.json({
          page,
          totalPages,
          totalElements: listedPriceTargets.length,
          currentPageSize: content.length,
          hasNextPage: page + 1 < totalPages,
          hasPreviousPage: page > 0,
          content,
        });
      }),
      http.delete(`${PRICE_TARGETS_URL}/:priceTargetId`, ({ params }) => {
        listedPriceTargets = listedPriceTargets.filter((target) => target.id !== String(params.priceTargetId));
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderPriceTargetsPage();

    expect(await screen.findByText('Bitcoin')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(await screen.findByText('Ethereum')).toBeInTheDocument();

    const table = screen.getByRole('table', { name: 'Crypto price targets' });
    await user.click(within(table).getByRole('button', { name: 'Delete Ethereum price target' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete Ethereum price target?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete price target' }));

    expect(await screen.findByText('Bitcoin')).toBeInTheDocument();
    expect(screen.queryByText('Ethereum')).not.toBeInTheDocument();
  });

  it('closes the confirmation without deleting or changing the table in mock mode', async () => {
    const user = userEvent.setup();
    const priceTarget = cryptoPriceTargets[0];
    let deleteRequestCount = 0;

    vi.stubEnv('MODE', 'mock');
    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: 1,
          currentPageSize: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [priceTarget],
        }),
      ),
      http.delete(`${PRICE_TARGETS_URL}/:priceTargetId`, () => {
        deleteRequestCount += 1;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    await user.click(within(table).getByRole('button', { name: 'Delete Bitcoin price target' }));

    const dialog = await screen.findByRole('dialog', { name: 'Delete Bitcoin price target?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete price target' }));

    expect(screen.queryByRole('dialog', { name: 'Delete Bitcoin price target?' })).not.toBeInTheDocument();
    expect(within(table).getByRole('row', { name: /Bitcoin/ })).toBeInTheDocument();
    expect(deleteRequestCount).toBe(0);
  });

  it('validates manual target input in mock mode and closes without posting', async () => {
    const user = userEvent.setup();
    let postRequestCount = 0;

    vi.stubEnv('MODE', 'mock');
    server.use(
      http.get(CRYPTO_CATALOG_URL, () => HttpResponse.json({ cryptos: cryptoCatalog })),
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 0,
          totalElements: 0,
          currentPageSize: 0,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [],
        }),
      ),
      http.post(PRICE_TARGETS_URL, () => {
        postRequestCount += 1;
        return HttpResponse.json(cryptoPriceTargets[0], { status: 201 });
      }),
    );

    renderPriceTargetsPage();

    await user.click(screen.getByRole('button', { name: 'Add Price Target' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add Crypto Price Target' });
    await user.click(within(dialog).getByRole('combobox', { name: 'Crypto' }));
    await user.click(screen.getByRole('option', { name: 'Other' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'CoinGecko ID' }), 'bitcoin');
    await user.type(within(dialog).getByRole('textbox', { name: 'CoinMarketCap ID' }), '1');
    const targetPriceInput = within(dialog).getByRole('textbox', { name: 'Target price (USD)' });
    await user.type(targetPriceInput, '0');
    await user.click(within(dialog).getByRole('button', { name: 'Save Price Target' }));

    expect(await within(dialog).findByText('Target price must be greater than zero.')).toBeInTheDocument();
    expect(postRequestCount).toBe(0);

    await user.clear(targetPriceInput);
    await user.type(targetPriceInput, '100');
    await user.click(within(dialog).getByRole('button', { name: 'Save Price Target' }));

    expect(screen.queryByRole('dialog', { name: 'Add Crypto Price Target' })).not.toBeInTheDocument();
    expect(postRequestCount).toBe(0);
  });

  it('keeps the form open and shows a backend conflict when the target already exists', async () => {
    const user = userEvent.setup();
    const conflictMessage = "A price target already exists for crypto 'bitcoin' at the requested price";

    server.use(
      http.get(CRYPTO_CATALOG_URL, () => HttpResponse.json({ cryptos: cryptoCatalog })),
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 0,
          totalElements: 0,
          currentPageSize: 0,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [],
        }),
      ),
      http.post(PRICE_TARGETS_URL, () =>
        HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Conflict',
            status: 409,
            detail: conflictMessage,
            errors: [conflictMessage],
          },
          { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    );

    renderPriceTargetsPage();

    await user.click(screen.getByRole('button', { name: 'Add Price Target' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add Crypto Price Target' });
    await user.click(within(dialog).getByRole('combobox', { name: 'Crypto' }));
    await user.click(await screen.findByRole('option', { name: 'Bitcoin (BTC)' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'Target price (USD)' }), '100000');
    await user.click(within(dialog).getByRole('button', { name: 'Save Price Target' }));

    expect(await within(dialog).findByText(conflictMessage)).toBeInTheDocument();
    expect(within(dialog).getByText('Conflict (409)')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add Crypto Price Target' })).toBeInTheDocument();
    expect(within(dialog).getByRole('combobox', { name: 'Crypto' })).toHaveTextContent('Bitcoin (BTC)');
  });

  it('loads the requested page when pagination advances', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(PRICE_TARGETS_URL, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'));
        const priceTarget = page === 0 ? cryptoPriceTargets[0] : cryptoPriceTargets[5];

        return HttpResponse.json({
          page,
          totalPages: 2,
          totalElements: 11,
          currentPageSize: 1,
          hasNextPage: page === 0,
          hasPreviousPage: page > 0,
          content: [priceTarget],
        });
      }),
    );

    renderPriceTargetsPage();

    expect(await screen.findByText('Bitcoin')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next page' }));

    expect(await screen.findByText('Ethereum')).toBeInTheDocument();
    expect(screen.queryByText('Bitcoin')).not.toBeInTheDocument();
  });

  it('shows an empty state when there are no price targets', async () => {
    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 0,
          totalElements: 0,
          currentPageSize: 0,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [],
        }),
      ),
    );

    renderPriceTargetsPage();

    expect(await screen.findByText('No price targets found.')).toBeInTheDocument();
    expect(screen.queryByRole('table', { name: 'Crypto price targets' })).not.toBeInTheDocument();
  });
});
