import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { cryptoPlatformDetails, cryptoPlatformDetailsUnpriced } from '@/modules/mocks/data/crypto';
import { cryptoHandlers } from '@/modules/mocks/handlers/crypto';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { PlatformDetailsPage } from './PlatformDetailsPage';

const PLATFORM_ID = cryptoPlatformDetails.platformInfo.id;
const UNPRICED_PLATFORM_ID = cryptoPlatformDetailsUnpriced.platformInfo.id;
const DETAILS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/platforms/:platformId`;

function renderPlatformDetailsPage(platformId = PLATFORM_ID) {
  return renderWithQueryClient(
    <MemoryRouter initialEntries={[`/cryptos/platforms/${platformId}`]}>
      <Routes>
        <Route path="/cryptos/platforms/:id" element={<PlatformDetailsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('PlatformDetailsPage', () => {
  beforeEach(() => {
    server.use(...cryptoHandlers);
  });

  it('shows all crypto rows in the table and only the top limit plus backend Others in the chart', async () => {
    const { queryClient } = renderPlatformDetailsPage();

    expect(await screen.findByRole('heading', { name: 'Binance' })).toBeInTheDocument();
    expect(screen.getByText('Total Value (USD)')).toBeInTheDocument();
    const usdCard = screen.getByText('Total Value (USD)').closest<HTMLElement>('[data-slot="card"]');
    expect(usdCard?.querySelector('img')).toHaveAttribute('alt', 'Tether');
    expect(screen.getByText('$47,676.40')).toBeInTheDocument();
    expect(screen.getByText('Total Value (BTC)')).toBeInTheDocument();
    const btcCard = screen.getByText('Total Value (BTC)').closest<HTMLElement>('[data-slot="card"]');
    expect(btcCard?.querySelector('img')).toHaveAttribute('alt', 'Bitcoin');
    expect(screen.getByText('₿ 0.7640')).toBeInTheDocument();

    const table = await screen.findByRole('table');
    const tableRows = within(table).getAllByRole('row').slice(1);
    expect(tableRows).toHaveLength(cryptoPlatformDetails.cryptos.length);
    for (const crypto of cryptoPlatformDetails.cryptos) {
      expect(within(table).getAllByText(crypto.name!).length).toBeGreaterThan(0);
    }
    expect(within(table).queryByText('Others')).not.toBeInTheDocument();

    const chart = screen.getByText('Crypto Distribution').closest<HTMLElement>('[data-slot="card"]');
    expect(chart).not.toBeNull();
    expect(within(chart!).getAllByText(/^\d+\.\d{2}%$/)).toHaveLength(11);
    for (const crypto of cryptoPlatformDetails.cryptos.slice(0, 10)) {
      expect(within(chart!).getByText(crypto.symbol!)).toBeInTheDocument();
    }
    expect(within(chart!).getByText('Others')).toBeInTheDocument();
    expect(within(chart!).queryByText('LTC')).not.toBeInTheDocument();
    expect(within(chart!).queryByText('XLM')).not.toBeInTheDocument();
    expect(queryClient.getQueryData(['getPlatformDetails', PLATFORM_ID])).toEqual(cryptoPlatformDetails);
  });

  it('renders nullable valuation fields as unavailable and omits the chart aggregate when others is null', async () => {
    const { queryClient } = renderPlatformDetailsPage(UNPRICED_PLATFORM_ID);

    expect(await screen.findByRole('heading', { name: 'Coinbase' })).toBeInTheDocument();

    const table = await screen.findByRole('table');
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(1);

    const unpricedRow = within(table).getByText('unpriced-crypto').closest('tr');
    expect(unpricedRow).not.toBeNull();
    expect(within(unpricedRow!).getByText('1.25')).toBeInTheDocument();
    expect(within(unpricedRow!).getAllByText('—')).toHaveLength(2);
    expect(screen.queryByText('$0.00')).not.toBeInTheDocument();
    expect(screen.getByText('No distribution data available.')).toBeInTheDocument();
    expect(screen.queryByText('Others')).not.toBeInTheDocument();
    expect(queryClient.getQueryData(['getPlatformDetails', UNPRICED_PLATFORM_ID])).toMatchObject({
      balances: {
        usd: null,
      },
      valuation: {
        complete: false,
        unpricedCryptoCount: 1,
      },
      cryptos: [
        {
          name: null,
          symbol: null,
          allocationPercentage: null,
          valuationStatus: 'UNAVAILABLE',
        },
      ],
      others: null,
    });
  });

  it('shows an em dash when the response omits its optional BTC balance', async () => {
    const responseWithoutBtc = {
      ...cryptoPlatformDetails,
      balances: { usd: cryptoPlatformDetails.balances.usd },
    };
    server.use(http.get(DETAILS_URL, () => HttpResponse.json(responseWithoutBtc)));

    renderPlatformDetailsPage();

    await screen.findByRole('heading', { name: 'Binance' });
    const btcCard = screen.getByText('Total Value (BTC)').closest<HTMLElement>('[data-slot="card"]');
    expect(btcCard).not.toBeNull();
    expect(btcCard).toHaveTextContent('—');
    expect(btcCard).not.toHaveTextContent('₿ 0.7640');
  });

  it('keeps the existing Add Crypto Transaction action available', async () => {
    const user = userEvent.setup();
    renderPlatformDetailsPage();

    await screen.findByRole('table');
    await user.click(screen.getByRole('button', { name: 'Add Crypto Transaction' }));

    expect(screen.getByRole('dialog', { name: 'Add Transaction' })).toBeInTheDocument();
  });

  it('opens Add Stablecoin with the current platform fixed', async () => {
    const user = userEvent.setup();
    renderPlatformDetailsPage();

    await screen.findByRole('heading', { name: 'Binance' });
    await user.click(screen.getByRole('button', { name: 'Add Stablecoin' }));

    expect(screen.getByRole('dialog', { name: 'Add Stablecoin' })).toBeInTheDocument();
    expect(screen.getByLabelText('Platform')).toHaveValue('Binance');
    expect(screen.getByLabelText('Platform')).toHaveAttribute('readonly');
    expect(screen.queryByRole('combobox', { name: 'Platform' })).not.toBeInTheDocument();
  });

  it('keeps the page action and heading visible while loading platform details', async () => {
    let finishRequest!: () => void;
    const pendingResponse = new Promise<void>((resolve) => {
      finishRequest = resolve;
    });
    server.use(
      http.get(DETAILS_URL, async () => {
        await pendingResponse;
        return HttpResponse.json(cryptoPlatformDetails);
      }),
    );

    renderPlatformDetailsPage();

    expect(screen.getByRole('heading', { name: 'Platform details' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Crypto Transaction' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading platform details' })).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    act(() => finishRequest());
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });

  it('shows an error state without removing the page heading or action', async () => {
    server.use(
      http.get(DETAILS_URL, () =>
        HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Service Unavailable',
            status: 503,
            detail: 'Platform insights are temporarily unavailable',
          },
          { status: 503 },
        ),
      ),
    );

    renderPlatformDetailsPage();

    expect(await screen.findByText('Error (503)')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Platform details' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Crypto Transaction' })).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
