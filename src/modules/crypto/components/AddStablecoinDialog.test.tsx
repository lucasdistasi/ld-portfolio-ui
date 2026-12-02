import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { AddStablecoinDialog } from './AddStablecoinDialog';

const PLATFORMS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/platforms`;
const PLATFORMS = [
  { id: 'binance-id', name: 'Binance', type: 'CEX' },
  { id: 'ledger-id', name: 'Ledger', type: 'COLD_WALLET' },
];

describe('AddStablecoinDialog', () => {
  it('shows the requested stablecoin choices and fields for Other', async () => {
    const user = userEvent.setup();
    server.use(http.get(PLATFORMS_URL, () => HttpResponse.json(PLATFORMS)));

    renderWithQueryClient(<AddStablecoinDialog open onClose={vi.fn()} />);

    const stablecoinCombobox = screen.getByRole('combobox', { name: 'Stablecoin' });
    await user.click(stablecoinCombobox);
    const tetherOption = screen.getByRole('option', { name: 'Tether (USDT)' });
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
    expect(screen.getByText('Total quantity owned on the selected platform.')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Platform' })).toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Platform' }));
    expect(await screen.findByRole('option', { name: 'Binance' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Ledger' })).toBeInTheDocument();
  });

  it('keeps the Add Stablecoin button presentational for now', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    server.use(http.get(PLATFORMS_URL, () => HttpResponse.json(PLATFORMS)));

    renderWithQueryClient(<AddStablecoinDialog open onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
