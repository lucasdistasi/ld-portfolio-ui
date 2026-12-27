import { useState } from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { AddStablecoinDialog } from './AddStablecoinDialog';

const PLATFORMS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/platforms`;
const CRYPTO_CATALOG_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/cryptos/catalog`;
const STABLECOIN_HOLDINGS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/cryptos/stablecoins`;
const PLATFORM_ID = '123e4567-e89b-12d3-a456-426614174000';
const USER_STABLECOINS = [
  {
    coinGeckoId: 'tether',
    coinMarketCapId: 825,
    name: 'Tether',
    ticker: 'USDT',
    image: 'https://example.com/tether.png',
  },
  {
    coinGeckoId: 'frax',
    coinMarketCapId: 6952,
    name: 'Frax',
    ticker: 'FRAX',
    image: null,
  },
];
const PLATFORMS = [
  { id: PLATFORM_ID, name: 'Binance', type: 'CEX' },
  { id: '223e4567-e89b-12d3-a456-426614174000', name: 'Ledger', type: 'COLD_WALLET' },
];

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('AddStablecoinDialog', () => {
  beforeEach(() => {
    server.use(http.get(CRYPTO_CATALOG_URL, () => HttpResponse.json({ cryptos: [] })));
  });

  it('shows the requested stablecoin choices and fields for Other', async () => {
    const user = userEvent.setup();
    let requestedParams: [string, string][] = [];
    server.use(
      http.get(CRYPTO_CATALOG_URL, ({ request }) => {
        requestedParams = [...new URL(request.url).searchParams.entries()];
        return HttpResponse.json({ cryptos: USER_STABLECOINS });
      }),
      http.get(PLATFORMS_URL, () => HttpResponse.json(PLATFORMS)),
    );

    renderWithQueryClient(<AddStablecoinDialog open onClose={vi.fn()} />);

    const stablecoinCombobox = screen.getByRole('combobox', { name: 'Stablecoin' });
    await user.click(stablecoinCombobox);
    const tetherOption = screen.getByRole('option', { name: 'Tether (USDT)' });
    expect(screen.getAllByRole('option', { name: 'Tether (USDT)' })).toHaveLength(1);
    expect(await screen.findByRole('option', { name: 'Frax (FRAX)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Frax (FRAX)' }).querySelector('img')).toHaveAttribute(
      'src',
      '/crypto-placeholder.svg',
    );
    const usdCoinOption = screen.getByRole('option', { name: 'USD Coin (USDC)' });
    expect(tetherOption.querySelector('img')).toHaveAttribute(
      'src',
      'https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661',
    );
    expect(usdCoinOption.querySelector('img')).toHaveAttribute(
      'src',
      'https://coin-images.coingecko.com/coins/images/6319/large/USDC.png?1769615602',
    );
    expect(screen.getByRole('option', { name: 'Dai (DAI)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'First Digital USD (FDUSD)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Ethena USDe (USDe)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Other' })).toBeInTheDocument();
    await waitFor(() => expect(requestedParams).toEqual([['stablecoinsOnly', 'true']]));

    await user.click(tetherOption);
    expect(stablecoinCombobox.querySelector('img')).toHaveAttribute(
      'src',
      'https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661',
    );

    await user.click(stablecoinCombobox);
    await user.click(screen.getByRole('option', { name: 'Other' }));
    expect(stablecoinCombobox.querySelector('img')).toBeNull();

    expect(screen.getByLabelText('CoinGecko ID')).toBeInTheDocument();
    expect(screen.getByLabelText('CoinMarketCap ID')).toBeInTheDocument();
    expect(screen.getByLabelText('Quantity')).toHaveAttribute('type', 'number');
    expect(screen.getByRole('note')).toHaveTextContent(
      'This replaces the current balance with the quantity entered instead of adding to it.',
    );
    expect(screen.getByText('Total quantity owned on the selected platform.')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Platform' })).toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Platform' }));
    expect(await screen.findByRole('option', { name: 'Binance' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Ledger' })).toBeInTheDocument();
  });

  it('shows the balance information when reopened', async () => {
    const user = userEvent.setup();
    function DialogToggle() {
      const [open, setOpen] = useState(false);

      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open Add Stablecoin
          </button>
          <AddStablecoinDialog open={open} onClose={() => setOpen(false)} />
        </>
      );
    }

    renderWithQueryClient(<DialogToggle />);

    await user.click(screen.getByRole('button', { name: 'Open Add Stablecoin' }));
    expect(await screen.findByRole('note')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Open Add Stablecoin' }));
    expect(await screen.findByRole('note')).toBeInTheDocument();
  });

  it('uses the fixed platform while loading the unfiltered user stablecoin catalog', async () => {
    const user = userEvent.setup();
    let requestedParams: [string, string][] = [];
    let requestBody: unknown;
    server.use(
      http.get(CRYPTO_CATALOG_URL, ({ request }) => {
        requestedParams = [...new URL(request.url).searchParams.entries()];
        return HttpResponse.json({ cryptos: USER_STABLECOINS });
      }),
      http.put(STABLECOIN_HOLDINGS_URL, async ({ request }) => {
        requestBody = await request.json();
        return HttpResponse.json({
          id: '323e4567-e89b-12d3-a456-426614174000',
          coinGeckoId: 'frax',
          coinMarketCapId: 6952,
          holding: 100,
          platformId: PLATFORM_ID,
        });
      }),
    );

    renderWithQueryClient(
      <AddStablecoinDialog open onClose={vi.fn()} platformId={PLATFORM_ID} platformName="Binance" />,
    );

    const platformInput = screen.getByLabelText('Platform');
    expect(platformInput).toHaveValue('Binance');
    expect(platformInput).toHaveAttribute('readonly');
    expect(screen.queryByRole('combobox', { name: 'Platform' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Stablecoin' }));
    await user.click(await screen.findByRole('option', { name: 'Frax (FRAX)' }));
    await user.type(screen.getByLabelText('Quantity'), '100');
    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    await waitFor(() =>
      expect(requestBody).toEqual({
        coinGeckoId: 'frax',
        coinMarketCapId: 6952,
        quantity: 100,
        platformId: PLATFORM_ID,
      }),
    );
    expect(requestedParams).toEqual([['stablecoinsOnly', 'true']]);
  });

  it('requires a stablecoin selection before submitting', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    server.use(http.get(PLATFORMS_URL, () => HttpResponse.json(PLATFORMS)));

    renderWithQueryClient(<AddStablecoinDialog open onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Select a stablecoin.')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('sends the stablecoin holding to the API and closes on success', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    let requestBody: unknown;
    server.use(
      http.get(PLATFORMS_URL, () => HttpResponse.json(PLATFORMS)),
      http.put(STABLECOIN_HOLDINGS_URL, async ({ request }) => {
        requestBody = await request.json();
        return HttpResponse.json({
          id: '323e4567-e89b-12d3-a456-426614174000',
          coinGeckoId: 'tether',
          coinMarketCapId: 825,
          holding: 100.25,
          platformId: PLATFORM_ID,
        });
      }),
    );

    renderWithQueryClient(<AddStablecoinDialog open onClose={onClose} />);

    await user.click(screen.getByRole('combobox', { name: 'Stablecoin' }));
    await user.click(await screen.findByRole('option', { name: 'Tether (USDT)' }));
    await user.type(screen.getByLabelText('Quantity'), '100.25');
    await user.click(screen.getByRole('combobox', { name: 'Platform' }));
    await user.click(await screen.findByRole('option', { name: 'Binance' }));
    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(requestBody).toEqual({
      coinGeckoId: 'tether',
      coinMarketCapId: 825,
      quantity: 100.25,
      platformId: PLATFORM_ID,
    });
  });

  it('displays backend errors and keeps the dialog open', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    server.use(
      http.get(PLATFORMS_URL, () => HttpResponse.json(PLATFORMS)),
      http.put(STABLECOIN_HOLDINGS_URL, () =>
        HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Not Found',
            status: 404,
            detail: 'Platform not found',
            instance: '/v1/cryptos/stablecoins',
            errors: ['Platform not found'],
          },
          { status: 404, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    );

    renderWithQueryClient(<AddStablecoinDialog open onClose={onClose} />);

    await user.click(screen.getByRole('combobox', { name: 'Stablecoin' }));
    await user.click(await screen.findByRole('option', { name: 'Tether (USDT)' }));
    await user.type(screen.getByLabelText('Quantity'), '100.25');
    await user.click(screen.getByRole('combobox', { name: 'Platform' }));
    await user.click(await screen.findByRole('option', { name: 'Binance' }));
    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    expect(await screen.findByText('Not Found (404)')).toBeInTheDocument();
    expect(screen.getByText('Platform not found')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('validates in mock mode before closing without calling the real endpoint', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const putHandler = vi.fn(() => HttpResponse.json({}));
    vi.stubEnv('MODE', 'mock');
    server.use(
      http.get(PLATFORMS_URL, () => HttpResponse.json(PLATFORMS)),
      http.put(STABLECOIN_HOLDINGS_URL, putHandler),
    );

    renderWithQueryClient(<AddStablecoinDialog open onClose={onClose} />);
    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    expect(screen.getByText('Select a stablecoin.')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    await user.click(screen.getByRole('combobox', { name: 'Stablecoin' }));
    await user.click(await screen.findByRole('option', { name: 'Tether (USDT)' }));
    const quantityInput = screen.getByLabelText('Quantity');
    await user.type(quantityInput, '0');
    await user.click(screen.getByRole('combobox', { name: 'Platform' }));
    await user.click(await screen.findByRole('option', { name: 'Binance' }));
    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    expect(screen.getByText('Quantity must be greater than zero')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    await user.clear(quantityInput);
    await user.type(quantityInput, '25.5');
    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(putHandler).not.toHaveBeenCalled();
  });

  it('shows a validation error instead of sending a zero quantity', async () => {
    const user = userEvent.setup();
    const putHandler = vi.fn(() => HttpResponse.json({}));
    server.use(
      http.get(PLATFORMS_URL, () => HttpResponse.json(PLATFORMS)),
      http.put(STABLECOIN_HOLDINGS_URL, putHandler),
    );

    renderWithQueryClient(<AddStablecoinDialog open onClose={vi.fn()} />);

    await user.click(screen.getByRole('combobox', { name: 'Stablecoin' }));
    await user.click(await screen.findByRole('option', { name: 'Tether (USDT)' }));
    await user.type(screen.getByLabelText('Quantity'), '0');
    await user.click(screen.getByRole('combobox', { name: 'Platform' }));
    await user.click(await screen.findByRole('option', { name: 'Binance' }));
    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    expect(screen.getByText('Quantity must be greater than zero')).toBeInTheDocument();
    expect(putHandler).not.toHaveBeenCalled();
  });
});
