import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { cryptoBitcoinDetails, cryptoPlatformDetails } from '@/modules/mocks/data/crypto';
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
const PLATFORMS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/platforms`;

describe('crypto row view actions', () => {
  beforeEach(() => {
    server.use(...cryptoHandlers, ...transactionHandlers);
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

  it('opens Edit and Transfer with the selected platform and Bitcoin balance', async () => {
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

    await user.click(within(binanceRow!).getByRole('button', { name: 'Edit' }));
    const editDialog = screen.getByRole('dialog', { name: 'Edit Bitcoin' });
    expect(within(editDialog).getByLabelText('Platform')).toHaveValue('Binance');
    expect(within(editDialog).getByLabelText('Quantity')).toHaveValue(0.1);
    await user.click(within(editDialog).getByRole('button', { name: 'Cancel' }));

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
