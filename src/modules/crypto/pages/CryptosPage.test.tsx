import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { allCryptoInsights } from '@/modules/mocks/data/crypto';
import { cryptoHandlers } from '@/modules/mocks/handlers/crypto';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import CryptosPage from './CryptosPage';

const ALL_CRYPTO_INSIGHTS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/cryptos`;
const PLATFORMS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/platforms`;

const renderCryptosPage = () =>
  renderWithQueryClient(
    <MemoryRouter>
      <CryptosPage />
    </MemoryRouter>,
  );

describe('CryptosPage', () => {
  beforeEach(() => {
    server.use(...cryptoHandlers);
  });

  it('renders the backend holdings and historical data in the table', async () => {
    renderCryptosPage();

    expect(document.title).toBe('Cryptos');

    const table = await screen.findByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(allCryptoInsights.cryptos.length + 1);
    expect(within(table).getByRole('columnheader', { name: '%' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Crypto' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Holdings' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Price' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: '30d change' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Avg Buy' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Avg Sell' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Realized PnL' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Unrealized PnL' })).toBeInTheDocument();

    const bitcoinRow = screen.getByText('BTC').closest('tr');
    expect(bitcoinRow).not.toBeNull();
    expect(within(bitcoinRow!).getByText('76.92%')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$15,600.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('0.25')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$62,400.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$58,200.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$61,150.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$1,850.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('+12.45%')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$1,050.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('+7.22%')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByRole('link', { name: 'View Bitcoin details' })).toHaveAttribute(
      'href',
      '/cryptos/bitcoin',
    );
    expect(screen.getByText(/Pricing is incomplete\. 1 crypto could not be valued/)).toBeInTheDocument();
    const ethereumRow = screen.getByText('ETH').closest('tr');
    expect(ethereumRow).not.toBeNull();
    expect(within(ethereumRow!).getAllByText('—').length).toBeGreaterThan(5);
    const unpricedRow = screen.getByRole('row', { name: /unpriced-crypto/ });
    expect(within(unpricedRow).getByText('0.75')).toBeInTheDocument();
    expect(within(unpricedRow).getAllByText('—').length).toBeGreaterThan(5);

    const addStablecoinButton = screen.getByRole('button', { name: 'Add Stablecoin' });
    expect(addStablecoinButton).toBeInTheDocument();
    expect(addStablecoinButton.querySelector('img')).toHaveAttribute(
      'src',
      'https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661',
    );
    expect(screen.getByRole('button', { name: 'Add Crypto Transaction' })).toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Market Cap' })).not.toBeInTheDocument();
  });

  it('re-numbers rows after sorting and searching', async () => {
    const user = userEvent.setup();
    renderCryptosPage();

    await screen.findByRole('table');
    await user.click(screen.getAllByRole('combobox')[0]);
    await user.click(await screen.findByRole('option', { name: 'Price' }));
    await user.click(screen.getByRole('button', { name: 'Apply' }));

    const firstRowAfterSort = within(screen.getByRole('table').querySelector('tbody')!).getAllByRole('row')[0];
    expect(within(firstRowAfterSort).getAllByRole('cell')[0]).toHaveTextContent('1');
    expect(within(firstRowAfterSort).getByText('ETH')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Name or ticker...'), 'Ethereum');
    const filteredRow = within(screen.getByRole('table').querySelector('tbody')!).getByRole('row');
    expect(within(filteredRow).getAllByRole('cell')[0]).toHaveTextContent('1');
    expect(within(filteredRow).getByText('ETH')).toBeInTheDocument();
  });

  it('clears search, sort field, and order back to their defaults', async () => {
    const user = userEvent.setup();
    renderCryptosPage();

    await screen.findByRole('table');
    await user.click(screen.getAllByRole('combobox')[0]);
    await user.click(await screen.findByRole('option', { name: 'Name' }));
    await user.click(screen.getAllByRole('combobox')[1]);
    await user.click(await screen.findByRole('option', { name: 'Descending' }));
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    await user.type(screen.getByPlaceholderText('Name or ticker...'), 'Ethereum');

    await user.click(screen.getByRole('button', { name: 'Clear' }));

    expect(screen.getByPlaceholderText('Name or ticker...')).toHaveValue('');
    expect(screen.getAllByRole('combobox')[0]).toHaveTextContent('Rank');
    expect(screen.getAllByRole('combobox')[1]).toHaveTextContent('Ascending');
    const rows = within(screen.getByRole('table').querySelector('tbody')!).getAllByRole('row');
    expect(rows).toHaveLength(allCryptoInsights.cryptos.length);
    expect(within(rows[0]).getByText('BTC')).toBeInTheDocument();
  });

  it('shows a distinct empty-portfolio state when the endpoint returns no cryptos', async () => {
    server.use(
      http.get(ALL_CRYPTO_INSIGHTS_URL, () =>
        HttpResponse.json({
          balances: { usd: '0' },
          cryptos: [],
        }),
      ),
    );

    renderCryptosPage();

    expect(await screen.findByText('No crypto holdings found')).toBeInTheDocument();
    expect(screen.queryByText('No cryptos match your search')).not.toBeInTheDocument();
  });

  it('renders unavailable values without replacing them with zero', async () => {
    server.use(
      http.get(ALL_CRYPTO_INSIGHTS_URL, () =>
        HttpResponse.json({
          balances: { usd: null },
          valuation: { complete: false, unpricedCryptoCount: 1 },
          cryptos: [
            {
              coingeckoId: 'unknown-coin',
              name: null,
              symbol: null,
              image: null,
              quantity: '5',
              price: { usd: null, btc: null },
              balances: { usd: null },
              allocationPercentage: null,
              priceChange: null,
              historicalSummary: null,
              valuationStatus: 'UNAVAILABLE',
            },
          ],
        }),
      ),
    );

    renderCryptosPage();

    expect(await screen.findByText(/Pricing is incomplete\. 1 crypto could not be valued/)).toBeInTheDocument();
    const unavailableRow = await screen.findByRole('row', { name: /unknown-coin/ });
    expect(within(unavailableRow).getByText('5')).toBeInTheDocument();
    expect(within(unavailableRow).getAllByText('—').length).toBeGreaterThan(5);
    expect(within(unavailableRow).queryByText('$0.00')).not.toBeInTheDocument();
  });

  it('shows the request error and lets the user retry', async () => {
    const user = userEvent.setup();
    let requestCount = 0;
    server.use(
      http.get(ALL_CRYPTO_INSIGHTS_URL, () => {
        requestCount += 1;
        if (requestCount === 1) {
          return HttpResponse.json(
            {
              title: 'Bad Gateway',
              status: 502,
              detail: 'Crypto insights service is unavailable.',
              errors: ['Crypto insights service is unavailable.'],
            },
            { status: 502, headers: { 'Content-Type': 'application/problem+json' } },
          );
        }

        return HttpResponse.json(allCryptoInsights);
      }),
    );

    renderCryptosPage();

    expect(await screen.findAllByText('Crypto insights service is unavailable.')).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('BTC')).toBeInTheDocument();
    expect(requestCount).toBe(2);
  });

  it('opens the add stablecoin dialog', async () => {
    const user = userEvent.setup();
    server.use(http.get(PLATFORMS_URL, () => HttpResponse.json([])));
    renderCryptosPage();

    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Add Stablecoin' })).toBeInTheDocument();
  });
});
