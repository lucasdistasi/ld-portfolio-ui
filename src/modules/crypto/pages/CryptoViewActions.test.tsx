import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cryptoBitcoinDetails, cryptoPlatformDetails, cryptoPlatforms } from '@/modules/mocks/data/crypto';
import { cryptoCatalog } from '@/modules/mocks/data/cryptoCatalog';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { cryptoHandlers } from '@/modules/mocks/handlers/crypto';
import { transactionHandlers } from '@/modules/mocks/handlers/transactions';
import { server } from '@/test/server';
import { CryptoDetailsPage } from './CryptoDetailsPage';
import { PlatformDetailsPage } from './PlatformDetailsPage';
import { TransactionsPage } from './TransactionsPage';
import { formatDateTime } from '@/shared/utils/formatDateTime';
import { env } from '@/shared/config/env';

const PLATFORM_ID = '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60';
const CRYPTO_CATALOG_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/cryptos/catalog`;
const BITCOIN_DETAILS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/cryptos/bitcoin`;
const PLATFORMS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/platforms`;
const TRANSFER_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/cryptos/transfers`;

// The balance is nested in spans (refresh spinner), so match the whole hint's text.
const hasAvailableBalance = (text: string) => (_: string, element: Element | null) =>
  element?.id === 'transfer-quantity-hint' && element.textContent === text;

describe('crypto row view actions', () => {
  beforeEach(() => {
    server.use(...cryptoHandlers, ...transactionHandlers);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('links each platform crypto holding to its CoinGecko detail route', async () => {
    renderWithQueryClient(
      <MemoryRouter initialEntries={[`/cryptos/platforms/${PLATFORM_ID}`]}>
        <Routes>
          <Route path="/cryptos/platforms/:id" element={<PlatformDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const table = await screen.findByRole('table');
    const links = within(table).getAllByRole('link', { name: /^View .+ details$/ });
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      cryptoPlatformDetails.cryptos.map((crypto) => `/cryptos/${crypto.coingeckoId}`),
    );
  });

  it('links every platform on a crypto detail page to its platform route', async () => {
    renderWithQueryClient(
      <MemoryRouter initialEntries={['/cryptos/bitcoin']}>
        <Routes>
          <Route path="/cryptos/:id" element={<CryptoDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const table = await screen.findByRole('table');
    const links = within(table).getAllByRole('link', { name: /^View .+ details$/ });
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      cryptoBitcoinDetails.platforms.map((platform) => `/cryptos/platforms/${platform.platformId}`),
    );
  });

  it('disables Edit and opens Transfer with the selected platform and Bitcoin balance', async () => {
    const user = userEvent.setup();
    let requestedPlatformId: string | null = null;
    let requestedIncludeTracked: string | null = null;
    server.use(
      http.get(CRYPTO_CATALOG_URL, ({ request }) => {
        const requestUrl = new URL(request.url);
        requestedPlatformId = requestUrl.searchParams.get('platformId');
        requestedIncludeTracked = requestUrl.searchParams.get('includeTracked');
        return HttpResponse.json({ cryptos: cryptoCatalog });
      }),
    );

    renderWithQueryClient(
      <MemoryRouter initialEntries={['/cryptos/bitcoin']}>
        <Routes>
          <Route path="/cryptos/:id" element={<CryptoDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const binanceCell = await screen.findByRole('cell', { name: 'Binance' });
    const binanceRow = binanceCell.closest('tr');
    expect(binanceRow).not.toBeNull();

    const editButton = within(binanceRow!).getByRole('button', { name: 'Edit' });
    expect(editButton).toBeDisabled();
    expect(editButton).toHaveAttribute('title', 'Editing crypto holdings is not available yet.');
    expect(screen.queryByRole('dialog', { name: 'Edit Bitcoin' })).not.toBeInTheDocument();

    await user.click(within(binanceRow!).getByRole('button', { name: 'Transfer' }));
    const transferDialog = screen.getByRole('dialog', { name: 'Transfer Bitcoin' });
    expect(within(transferDialog).getByLabelText('From platform')).toHaveValue('Binance');
    expect(within(transferDialog).getByLabelText('Quantity to transfer')).toHaveAttribute('max', '0.1');

    const feeCryptoSelect = within(transferDialog).getByRole('combobox', { name: 'Network fee crypto' });
    await waitFor(() => expect(feeCryptoSelect).toHaveTextContent('Bitcoin (BTC)'));
    expect(requestedPlatformId).toBe(PLATFORM_ID);
    expect(requestedIncludeTracked).toBeNull();

    await user.click(within(transferDialog).getByRole('combobox', { name: 'Network fee crypto' }));
    const bitcoinOption = await screen.findByRole('option', { name: 'Bitcoin (BTC)' });
    expect(bitcoinOption.querySelector('img')).toHaveAttribute('src', cryptoCatalog[0]?.image);
    await user.click(bitcoinOption);

    await user.click(within(transferDialog).getByRole('combobox', { name: 'To platform' }));
    expect(await screen.findByRole('option', { name: 'Coinbase' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Kraken' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'OKX' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Binance' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: 'Coinbase' }));
    await user.click(within(transferDialog).getByRole('button', { name: 'Cancel' }));
  });

  it('loads destination platforms from the API when Transfer opens and excludes the source platform', async () => {
    const user = userEvent.setup();
    let platformRequests = 0;
    server.use(
      http.get(PLATFORMS_URL, () => {
        platformRequests += 1;
        return HttpResponse.json([
          { id: PLATFORM_ID, name: 'Binance', type: 'CEX', canEdit: false, canDelete: false },
          { id: 'destination-platform-id', name: 'Live Destination', type: 'DEX', canEdit: false, canDelete: false },
        ]);
      }),
    );

    renderWithQueryClient(
      <MemoryRouter initialEntries={['/cryptos/bitcoin']}>
        <Routes>
          <Route path="/cryptos/:id" element={<CryptoDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const binanceCell = await screen.findByRole('cell', { name: 'Binance' });
    const binanceRow = binanceCell.closest('tr');
    expect(binanceRow).not.toBeNull();
    expect(platformRequests).toBe(0);

    await user.click(within(binanceRow!).getByRole('button', { name: 'Transfer' }));
    const transferDialog = await screen.findByRole('dialog', { name: 'Transfer Bitcoin' });
    await user.click(within(transferDialog).getByRole('combobox', { name: 'To platform' }));

    expect(await screen.findByRole('option', { name: 'Live Destination' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Binance' })).not.toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Coinbase' })).not.toBeInTheDocument();
    expect(platformRequests).toBe(1);
  });

  it('refreshes the source balance when Transfer opens and from the dialog', async () => {
    const user = userEvent.setup();
    let detailsRequests = 0;
    server.use(
      http.get(BITCOIN_DETAILS_URL, () => {
        detailsRequests += 1;
        let quantity = '0.3';
        if (detailsRequests === 1) quantity = '0.1';
        else if (detailsRequests === 2) quantity = '0.2';

        return HttpResponse.json({
          ...cryptoBitcoinDetails,
          platforms: cryptoBitcoinDetails.platforms.map((platform) =>
            platform.platformId === PLATFORM_ID ? { ...platform, quantity } : platform,
          ),
        });
      }),
    );

    renderWithQueryClient(
      <MemoryRouter initialEntries={['/cryptos/bitcoin']}>
        <Routes>
          <Route path="/cryptos/:id" element={<CryptoDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const binanceCell = await screen.findByRole('cell', { name: 'Binance' });
    const binanceRow = binanceCell.closest('tr');
    expect(binanceRow).not.toBeNull();
    await user.click(within(binanceRow!).getByRole('button', { name: 'Transfer' }));

    const dialog = await screen.findByRole('dialog', { name: 'Transfer Bitcoin' });
    await waitFor(() => {
      expect(detailsRequests).toBe(2);
      expect(within(dialog).getByLabelText('Quantity to transfer')).toHaveAttribute('max', '0.2');
    });
    expect(within(dialog).getByText(hasAvailableBalance('Available: 0.2'))).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Refresh balance' }));
    await waitFor(() => {
      expect(detailsRequests).toBe(3);
      expect(within(dialog).getByLabelText('Quantity to transfer')).toHaveAttribute('max', '0.3');
    });
    expect(within(dialog).getByText(hasAvailableBalance('Available: 0.3'))).toBeInTheDocument();
  });

  it('prevents a same-asset fee from making the destination quantity zero or the source debit exceed balance', async () => {
    const user = userEvent.setup();

    renderWithQueryClient(
      <MemoryRouter initialEntries={['/cryptos/bitcoin']}>
        <Routes>
          <Route path="/cryptos/:id" element={<CryptoDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const binanceCell = await screen.findByRole('cell', { name: 'Binance' });
    const binanceRow = binanceCell.closest('tr');
    expect(binanceRow).not.toBeNull();
    await user.click(within(binanceRow!).getByRole('button', { name: 'Transfer' }));
    const dialog = await screen.findByRole('dialog', { name: 'Transfer Bitcoin' });
    const quantityInput = within(dialog).getByLabelText('Quantity to transfer');
    const feeInput = within(dialog).getByLabelText('Network fee amount');
    await waitFor(() => expect(quantityInput).not.toBeDisabled());
    await waitFor(() =>
      expect(within(dialog).getByRole('combobox', { name: 'Network fee crypto' })).toHaveTextContent('Bitcoin (BTC)'),
    );
    await user.type(quantityInput, '0.001');
    await user.type(feeInput, '0.001');
    await user.click(within(dialog).getByRole('combobox', { name: 'To platform' }));
    await user.click(await screen.findByRole('option', { name: 'Coinbase' }));

    expect(
      within(dialog).getByText('Quantity must be greater than the fee when it is paid in the transferred crypto.'),
    ).toBeInTheDocument();
    const submitButton = within(dialog).getByRole('button', { name: 'Transfer' });
    expect(submitButton).toBeDisabled();

    await user.clear(quantityInput);
    await user.type(quantityInput, '0.1');
    await user.click(within(dialog).getByRole('checkbox', { name: 'Send full quantity' }));
    expect(
      within(dialog).getByText('Available balance must cover the quantity plus the network fee.'),
    ).toBeInTheDocument();
    expect(submitButton).toBeDisabled();

    await user.clear(quantityInput);
    await user.type(quantityInput, '0.099');
    expect(submitButton).toBeEnabled();
  });

  it('refreshes source balance after a backend validation failure and keeps the dialog open', async () => {
    const user = userEvent.setup();
    let detailsRequests = 0;
    server.use(
      http.get(BITCOIN_DETAILS_URL, () => {
        detailsRequests += 1;
        const quantity = detailsRequests < 3 ? '0.1' : '0.04';
        return HttpResponse.json({
          ...cryptoBitcoinDetails,
          platforms: cryptoBitcoinDetails.platforms.map((platform) =>
            platform.platformId === PLATFORM_ID ? { ...platform, quantity } : platform,
          ),
        });
      }),
      http.post(TRANSFER_URL, () =>
        HttpResponse.json(
          {
            title: 'Bad Request',
            status: 400,
            detail: 'Insufficient balance',
            errors: ['Insufficient balance'],
          },
          { status: 400 },
        ),
      ),
    );

    renderWithQueryClient(
      <MemoryRouter initialEntries={['/cryptos/bitcoin']}>
        <Routes>
          <Route path="/cryptos/:id" element={<CryptoDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const binanceCell = await screen.findByRole('cell', { name: 'Binance' });
    const binanceRow = binanceCell.closest('tr');
    expect(binanceRow).not.toBeNull();
    await user.click(within(binanceRow!).getByRole('button', { name: 'Transfer' }));
    const dialog = await screen.findByRole('dialog', { name: 'Transfer Bitcoin' });
    await waitFor(() => expect(within(dialog).getByLabelText('Quantity to transfer')).not.toBeDisabled());
    await user.type(within(dialog).getByLabelText('Quantity to transfer'), '0.05');
    await user.click(within(dialog).getByRole('combobox', { name: 'To platform' }));
    await user.click(await screen.findByRole('option', { name: 'Coinbase' }));
    await user.click(within(dialog).getByRole('button', { name: 'Transfer' }));

    expect(await screen.findByText('Bad Request (400)')).toBeInTheDocument();
    await waitFor(() => {
      expect(detailsRequests).toBeGreaterThanOrEqual(3);
      expect(within(dialog).getByText(hasAvailableBalance('Available: 0.04'))).toBeInTheDocument();
      expect(within(dialog).getByText('Quantity cannot exceed the available amount.')).toBeInTheDocument();
    });
    expect(screen.getByRole('dialog', { name: 'Transfer Bitcoin' })).toBeInTheDocument();
  });

  it('sends a validated transfer and reuses the idempotency key only for retries of the same request', async () => {
    const user = userEvent.setup();
    const transferAttempts: { body: unknown; idempotencyKey: string | null }[] = [];
    server.use(
      http.post(TRANSFER_URL, async ({ request }) => {
        transferAttempts.push({
          body: await request.json(),
          idempotencyKey: request.headers.get('Idempotency-Key'),
        });

        if (transferAttempts.length < 3) {
          return HttpResponse.json(
            { title: 'Temporary failure', status: 503, errors: ['Please retry'] },
            { status: 503 },
          );
        }

        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderWithQueryClient(
      <MemoryRouter initialEntries={['/cryptos/bitcoin']}>
        <Routes>
          <Route path="/cryptos/:id" element={<CryptoDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const binanceCell = await screen.findByRole('cell', { name: 'Binance' });
    const binanceRow = binanceCell.closest('tr');
    expect(binanceRow).not.toBeNull();
    await user.click(within(binanceRow!).getByRole('button', { name: 'Transfer' }));
    const dialog = await screen.findByRole('dialog', { name: 'Transfer Bitcoin' });

    const quantityInput = within(dialog).getByLabelText('Quantity to transfer');
    await user.type(quantityInput, '0.05');
    const feeInput = within(dialog).getByLabelText('Network fee amount');
    await user.type(feeInput, '0');
    expect(within(dialog).getByRole('button', { name: 'Transfer' })).toBeDisabled();

    await user.clear(feeInput);
    await user.type(feeInput, '0.001');
    await waitFor(() =>
      expect(within(dialog).getByRole('combobox', { name: 'Network fee crypto' })).toHaveTextContent('Bitcoin (BTC)'),
    );
    await user.click(within(dialog).getByRole('combobox', { name: 'To platform' }));
    await user.click(await screen.findByRole('option', { name: 'Coinbase' }));

    const submitButton = within(dialog).getByRole('button', { name: 'Transfer' });
    await user.click(submitButton);
    expect(await screen.findByText('Temporary failure (503)')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Transfer Bitcoin' })).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Transfer' }));
    expect(await screen.findByText('Temporary failure (503)')).toBeInTheDocument();

    await user.clear(quantityInput);
    await user.type(quantityInput, '0.04');
    await user.click(within(dialog).getByRole('button', { name: 'Transfer' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Transfer Bitcoin' })).not.toBeInTheDocument());

    const sourceHoldingId = cryptoBitcoinDetails.platforms.find(
      ({ platformId }) => platformId === PLATFORM_ID,
    )?.holdingId;
    const destinationPlatformId = cryptoPlatforms.find(({ name }) => name === 'Coinbase')?.id;
    expect(transferAttempts).toHaveLength(3);
    expect(transferAttempts[0]?.body).toEqual({
      holdingId: sourceHoldingId,
      targetPlatformId: destinationPlatformId,
      quantityToTransfer: '0.05',
      sendFullQuantity: false,
      fee: {
        amount: '0.001',
        asset: {
          coingeckoId: cryptoCatalog[0]?.coinGeckoId,
          coinMarketCapId: cryptoCatalog[0]?.coinMarketCapId,
        },
      },
    });
    expect(transferAttempts[0]?.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/i);
    expect(transferAttempts[1]?.idempotencyKey).toBe(transferAttempts[0]?.idempotencyKey);
    expect(transferAttempts[2]?.idempotencyKey).not.toBe(transferAttempts[0]?.idempotencyKey);
  });

  it('validates and closes without sending a transfer in mock mode', async () => {
    const user = userEvent.setup();
    let transferRequestCount = 0;
    vi.stubEnv('MODE', 'mock');
    server.use(
      http.post(TRANSFER_URL, () => {
        transferRequestCount += 1;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderWithQueryClient(
      <MemoryRouter initialEntries={['/cryptos/bitcoin']}>
        <Routes>
          <Route path="/cryptos/:id" element={<CryptoDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const binanceCell = await screen.findByRole('cell', { name: 'Binance' });
    const binanceRow = binanceCell.closest('tr');
    expect(binanceRow).not.toBeNull();
    await user.click(within(binanceRow!).getByRole('button', { name: 'Transfer' }));
    const dialog = await screen.findByRole('dialog', { name: 'Transfer Bitcoin' });
    await user.type(within(dialog).getByLabelText('Quantity to transfer'), '0.05');
    await user.click(within(dialog).getByRole('combobox', { name: 'To platform' }));
    await user.click(await screen.findByRole('option', { name: 'Coinbase' }));

    await user.click(within(dialog).getByRole('button', { name: 'Transfer' }));

    expect(screen.queryByRole('dialog', { name: 'Transfer Bitcoin' })).not.toBeInTheDocument();
    expect(transferRequestCount).toBe(0);
  });

  it('loads the fee crypto catalog for the source platform on platform details', async () => {
    const user = userEvent.setup();
    let requestedPlatformId: string | null = null;
    let requestedIncludeTracked: string | null = null;
    server.use(
      http.get(CRYPTO_CATALOG_URL, ({ request }) => {
        const requestUrl = new URL(request.url);
        requestedPlatformId = requestUrl.searchParams.get('platformId');
        requestedIncludeTracked = requestUrl.searchParams.get('includeTracked');
        return HttpResponse.json({ cryptos: cryptoCatalog });
      }),
    );

    renderWithQueryClient(
      <MemoryRouter initialEntries={[`/cryptos/platforms/${PLATFORM_ID}`]}>
        <Routes>
          <Route path="/cryptos/platforms/:id" element={<PlatformDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const table = await screen.findByRole('table');
    const bitcoinRow = within(table).getByText('Bitcoin').closest('tr');
    expect(bitcoinRow).not.toBeNull();
    await user.click(within(bitcoinRow!).getByRole('button', { name: 'Transfer' }));

    const transferDialog = await screen.findByRole('dialog', { name: 'Transfer Bitcoin' });
    const feeCryptoSelect = within(transferDialog).getByRole('combobox', { name: 'Network fee crypto' });
    await waitFor(() => expect(feeCryptoSelect).toHaveTextContent('Bitcoin (BTC)'));
    expect(requestedPlatformId).toBe(PLATFORM_ID);
    expect(requestedIncludeTracked).toBeNull();
  });

  it('opens transaction details from a transaction row View button', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<TransactionsPage />);

    const table = await screen.findByRole('table');
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows.length).toBeGreaterThan(0);

    for (const row of rows) {
      expect(within(row).getByRole('button', { name: /^View .+ transaction details$/ })).toBeInTheDocument();
    }

    await user.click(within(rows[0]).getByRole('button', { name: /^View .+ transaction details$/ }));
    const dialog = screen.getByRole('dialog', { name: 'Transaction Details' });
    expect(within(dialog).getByText('Bitcoin (BTC)')).toBeInTheDocument();
    expect(within(dialog).getByText(formatDateTime('2026-05-01T21:14:00'))).toBeInTheDocument();
    expect(within(dialog).getByText('BUY')).toBeInTheDocument();
    expect(within(dialog).getByText('USD 3,120.00')).toBeInTheDocument();
    expect(within(dialog).getByText('Binance')).toBeInTheDocument();

    await user.click(within(dialog).getAllByRole('button', { name: 'Close' })[0]);
    expect(screen.queryByRole('dialog', { name: 'Transaction Details' })).not.toBeInTheDocument();
  });
});
