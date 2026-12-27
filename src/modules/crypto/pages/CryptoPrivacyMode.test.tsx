import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  cryptoBalanceDistribution,
  cryptoChanges,
  cryptoDatesBalance,
  cryptoBtcDatesBalance,
  cryptoInsightsSummary,
  cryptoPlatformDistribution,
} from '@/modules/mocks/data/crypto';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { cryptoHandlers } from '@/modules/mocks/handlers/crypto';
import { transactionHandlers } from '@/modules/mocks/handlers/transactions';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import CryptosPage from './CryptosPage';
import { InsightsPage } from './InsightsPage';
import { CryptoDetailsPage } from './CryptoDetailsPage';
import { PlatformDetailsPage } from './PlatformDetailsPage';
import { TransactionsPage } from './TransactionsPage';

const INSIGHTS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights`;
const CRYPTO_DATES_BALANCE_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/dates-balances`;
const CRYPTO_BTC_DATES_BALANCE_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/btc-dates-balances`;
const CRYPTO_CHANGES_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/cryptos/change`;
const CRYPTO_DISTRIBUTION_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/cryptos/balances`;
const PLATFORM_DISTRIBUTION_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/platforms/balances`;

function enablePrivacyMode() {
  act(() => usePrivacyMode.setState({ isHidden: true }));
}

function renderCryptoDetails(path: string) {
  server.use(...cryptoHandlers);

  return renderWithQueryClient(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/cryptos/:id" element={<CryptoDetailsPage />} />
        <Route path="/cryptos/platforms/:id" element={<PlatformDetailsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Crypto privacy mode', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  it('masks crypto balances, holdings, and dollar PnL while leaving prices and percentages visible', async () => {
    server.use(...cryptoHandlers);
    enablePrivacyMode();
    renderWithQueryClient(
      <MemoryRouter>
        <CryptosPage />
      </MemoryRouter>,
    );

    const bitcoinRow = (await screen.findByText('Bitcoin')).closest('tr');
    expect(bitcoinRow).not.toBeNull();
    expect(within(bitcoinRow!).getAllByText('••••••')).toHaveLength(4);
    expect(bitcoinRow).not.toHaveTextContent('$15,600.00');
    expect(bitcoinRow).not.toHaveTextContent('$1,850.00');
    expect(bitcoinRow).not.toHaveTextContent('$1,050.00');
    expect(within(bitcoinRow!).getByText('$62,400.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$58,200.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('+12.45%')).toBeInTheDocument();
  });

  it('masks crypto insight amounts and chart scales while preserving percentages and public market changes', async () => {
    server.use(
      http.get(INSIGHTS_URL, () => HttpResponse.json(cryptoInsightsSummary)),
      http.get(CRYPTO_DATES_BALANCE_URL, () => HttpResponse.json(cryptoDatesBalance)),
      http.get(CRYPTO_BTC_DATES_BALANCE_URL, () => HttpResponse.json(cryptoBtcDatesBalance)),
      http.get(CRYPTO_CHANGES_URL, () => HttpResponse.json(cryptoChanges)),
      http.get(CRYPTO_DISTRIBUTION_URL, () => HttpResponse.json(cryptoBalanceDistribution)),
      http.get(PLATFORM_DISTRIBUTION_URL, () => HttpResponse.json(cryptoPlatformDistribution)),
    );
    enablePrivacyMode();
    renderWithQueryClient(<InsightsPage />);

    await screen.findByText('Total Holdings');
    expect(screen.queryByText('$18,200.40')).not.toBeInTheDocument();
    expect(screen.queryByText('-$206.50')).not.toBeInTheDocument();
    expect(screen.queryByText('₿ 0.2917')).not.toBeInTheDocument();
    expect(screen.queryByText('+₿0.0031')).not.toBeInTheDocument();
    expect(screen.queryByText('$2,100.50')).not.toBeInTheDocument();
    expect(screen.queryByText('+$55.20')).not.toBeInTheDocument();
    expect(await screen.findByText('-1.12%')).toBeInTheDocument();
    expect(screen.getByText('+1.07%')).toBeInTheDocument();
    expect(screen.queryByText('+2.70')).not.toBeInTheDocument();
    expect(screen.getByText('$0.16')).toBeInTheDocument();
    expect(screen.getByText('+4.88%')).toBeInTheDocument();

    const dollarHistory = screen.getByText('Daily Balance - Last Week').closest('[data-slot="card"]');
    expect(dollarHistory).not.toBeNull();
    expect(dollarHistory).toHaveTextContent('••••••');
    expect(dollarHistory).not.toHaveTextContent('$2,300.00');
    expect(dollarHistory).toHaveTextContent('-11.22%');

    const btcHistory = screen.getByText('BTC Balance - Last Week').closest('[data-slot="card"]');
    expect(btcHistory).not.toBeNull();
    expect(btcHistory).toHaveTextContent('••••••');
    expect(btcHistory).not.toHaveTextContent('0.0095');
    expect(btcHistory).toHaveTextContent('+3.26%');
  });

  it('masks crypto detail position values', async () => {
    enablePrivacyMode();
    renderCryptoDetails('/cryptos/bitcoin');

    await screen.findByText('Total Quantity');
    expect(screen.queryByText('$10,000.00')).not.toBeInTheDocument();
    expect(screen.queryByText('0.5')).not.toBeInTheDocument();
    expect(screen.queryByText('0.5 BTC')).not.toBeInTheDocument();
    expect(screen.queryByText('$18,202.40')).not.toBeInTheDocument();
    expect(screen.queryByText('₿ 0.2917')).not.toBeInTheDocument();

    const binanceRow = screen.getByRole('cell', { name: 'Binance' }).closest('tr');
    expect(binanceRow).not.toBeNull();
    expect(within(binanceRow!).getAllByText('••••••')).toHaveLength(3);
    expect(within(binanceRow!).getByText('20.0%')).toBeInTheDocument();
  });

  it('keeps crypto detail table column widths stable when privacy mode is toggled', async () => {
    renderCryptoDetails('/cryptos/bitcoin');

    const table = await screen.findByRole('table');
    const quantityHeader = within(table).getByRole('columnheader', { name: 'Quantity' });
    const usdHeader = within(table).getByRole('columnheader', { name: 'USD Balance' });
    const btcHeader = within(table).getByRole('columnheader', { name: 'BTC Balance' });
    const actionsHeader = within(table).getAllByRole('columnheader').at(-1);
    const binanceRow = within(table).getByRole('row', { name: /Binance/ });

    expect(table).toHaveClass('table-fixed');
    expect(quantityHeader).toHaveClass('w-[13%]');
    expect(usdHeader).toHaveClass('w-[15%]');
    expect(btcHeader).toHaveClass('w-[15%]');
    expect(actionsHeader).toHaveClass('w-[27%]');
    expect(within(binanceRow).getByText('0.1 BTC')).toBeInTheDocument();

    act(() => usePrivacyMode.getState().toggle());

    expect(within(binanceRow).getAllByText('••••••')).toHaveLength(3);
    expect(within(binanceRow).queryByText('0.1 BTC')).not.toBeInTheDocument();
    expect(quantityHeader).toHaveClass('w-[13%]');
    expect(usdHeader).toHaveClass('w-[15%]');
    expect(btcHeader).toHaveClass('w-[15%]');
    expect(actionsHeader).toHaveClass('w-[27%]');

    act(() => usePrivacyMode.getState().toggle());
    expect(within(binanceRow).getByText('0.1 BTC')).toBeInTheDocument();
    expect(btcHeader).toHaveClass('w-[15%]');
  });

  it('masks platform balances, holdings, and available transfer quantity', async () => {
    const user = userEvent.setup();
    enablePrivacyMode();
    renderCryptoDetails('/cryptos/platforms/3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60');

    await screen.findByText('Bitcoin');
    expect(screen.queryByText('$47,676.40')).not.toBeInTheDocument();
    expect(screen.queryByText('₿ 0.7640')).not.toBeInTheDocument();

    const bitcoinRow = screen.getByText('Bitcoin').closest('tr');
    expect(bitcoinRow).not.toBeNull();
    expect(within(bitcoinRow!).getAllByText('••••••')).toHaveLength(2);
    expect(within(bitcoinRow!).getByText('38.2%')).toBeInTheDocument();

    await user.click(within(bitcoinRow!).getByRole('button', { name: 'Transfer' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('••••••')).toBeInTheDocument();
    expect(within(dialog).queryByText('0.2917')).not.toBeInTheDocument();
    expect(within(dialog).getByLabelText('Quantity to transfer')).toHaveAttribute('type', 'password');

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    const updatedBitcoinRow = screen.getByText('Bitcoin').closest('tr');
    expect(updatedBitcoinRow).not.toBeNull();
    await user.click(within(updatedBitcoinRow!).getByRole('button', { name: 'Edit' }));
    expect(screen.getByLabelText('Quantity')).toHaveAttribute('type', 'password');
  });

  it('keeps the transaction table column widths stable when privacy mode is toggled', async () => {
    server.use(...transactionHandlers);
    renderWithQueryClient(<TransactionsPage />);

    const table = await screen.findByRole('table');
    const amountHeader = within(table).getByRole('columnheader', { name: 'Net Amount' });
    expect(table).toHaveClass('table-fixed');
    expect(amountHeader).toHaveClass('w-48');
    expect(within(table).getByRole('columnheader', { name: 'Type' })).toHaveClass('w-20');

    const bitcoinRow = (await screen.findByText('Bitcoin')).closest('tr');
    expect(bitcoinRow).not.toBeNull();
    const amountCell = within(bitcoinRow!).getByRole('cell', { name: 'USD 3,120.00' });
    expect(amountCell).toHaveClass('w-48');
    expect(amountCell).toBeInTheDocument();

    act(() => usePrivacyMode.getState().toggle());
    expect(within(bitcoinRow!).getByText('••••••')).toBeInTheDocument();
    expect(bitcoinRow).toHaveTextContent('USD');
    expect(bitcoinRow).not.toHaveTextContent('3,120.00');
    expect(amountHeader).toHaveClass('w-48');

    act(() => usePrivacyMode.getState().toggle());
    expect(within(bitcoinRow!).getByRole('cell', { name: 'USD 3,120.00' })).toHaveClass('w-48');
  });
});
