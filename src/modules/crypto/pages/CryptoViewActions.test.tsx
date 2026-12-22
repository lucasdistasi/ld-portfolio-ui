import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { cryptoBitcoinDetails, cryptoPlatformDetails } from '@/modules/mocks/data/crypto';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { cryptoHandlers } from '@/modules/mocks/handlers/crypto';
import { transactionHandlers } from '@/modules/mocks/handlers/transactions';
import { server } from '@/test/server';
import { CryptoDetailsPage } from './CryptoDetailsPage';
import { PlatformDetailsPage } from './PlatformDetailsPage';
import { TransactionsPage } from './TransactionsPage';
import { formatDateTime } from '@/shared/utils/formatDateTime';

const PLATFORM_ID = '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60';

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
    expect(within(transferDialog).getByRole('combobox', { name: 'Network fee crypto' })).toHaveTextContent(
      'BTC — Bitcoin',
    );

    await user.click(within(transferDialog).getByRole('combobox', { name: 'To platform' }));
    expect(await screen.findByRole('option', { name: 'Coinbase' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Kraken' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'OKX' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Binance' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: 'Coinbase' }));
    await user.click(within(transferDialog).getByRole('button', { name: 'Cancel' }));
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
