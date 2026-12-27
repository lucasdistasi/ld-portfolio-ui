import { act, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { cryptoBitcoinDetails } from '@/modules/mocks/data/crypto';
import { cryptoHandlers } from '@/modules/mocks/handlers/crypto';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { CryptoDetailsPage } from './CryptoDetailsPage';

const DETAILS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/cryptos/:coingeckoCryptoId`;

function renderCryptoDetails(id: string) {
  return renderWithQueryClient(
    <MemoryRouter initialEntries={[`/cryptos/${id}`]}>
      <Routes>
        <Route path="/cryptos/:id" element={<CryptoDetailsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CryptoDetailsPage', () => {
  beforeEach(() => {
    server.use(...cryptoHandlers);
  });

  it('shows every platform in the table and only the top limit plus backend Others in the chart', async () => {
    const { queryClient } = renderCryptoDetails('bitcoin');

    const cryptoHeading = await screen.findByRole('heading', { name: /Bitcoin.*BTC/ });
    expect(cryptoHeading.querySelector('img')).toHaveAttribute('src', cryptoBitcoinDetails.cryptoInfo.image);
    expect(await screen.findByText('Total Value (USD)')).toBeInTheDocument();

    const usdCard = screen.getByText('Total Value (USD)').closest<HTMLElement>('[data-slot="card"]');
    expect(usdCard?.querySelector('img')).toHaveAttribute('alt', 'Tether');
    expect(screen.getByText('Total Quantity')).toBeInTheDocument();

    const btcCard = screen.getByText('Total Value (BTC)').closest<HTMLElement>('[data-slot="card"]');
    expect(btcCard?.querySelector('img')).toHaveAttribute('alt', 'Bitcoin');
    expect(screen.getByText('$10,000.00')).toBeInTheDocument();
    expect(screen.getByText('0.5')).toBeInTheDocument();
    expect(screen.getByText('0.5 BTC')).toBeInTheDocument();

    const table = await screen.findByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'BTC Balance' })).toBeInTheDocument();
    expect(within(table).getByText('0.1 BTC')).toBeInTheDocument();

    const tableRows = within(table).getAllByRole('row').slice(1);
    expect(tableRows).toHaveLength(12);
    expect(within(table).getByText('Gemini')).toBeInTheDocument();
    expect(within(table).getByText('Crypto.com')).toBeInTheDocument();
    expect(within(table).queryByText('Others')).not.toBeInTheDocument();

    const chart = screen.getByText('Platform Distribution').closest<HTMLElement>('[data-slot="card"]');
    expect(chart).not.toBeNull();
    expect(within(chart!).getAllByText(/^\d+\.\d{2}%$/)).toHaveLength(11);

    for (const platform of cryptoBitcoinDetails.platforms.slice(0, 10)) {
      expect(within(chart!).getByText(platform.platformName)).toBeInTheDocument();
    }

    expect(within(chart!).getByText('Others')).toBeInTheDocument();
    expect(within(chart!).queryByText('Gemini')).not.toBeInTheDocument();
    expect(within(chart!).queryByText('Crypto.com')).not.toBeInTheDocument();
    expect(queryClient.getQueryData(['getCryptoDetails', 'bitcoin'])).toEqual(cryptoBitcoinDetails);
  });

  it('does not add an Others chart entry when the endpoint returns others null', async () => {
    renderCryptoDetails('ethereum');

    expect(await screen.findByRole('heading', { name: /Ethereum.*ETH/ })).toBeInTheDocument();

    const table = await screen.findByRole('table');
    const tableRows = within(table).getAllByRole('row').slice(1);
    expect(tableRows).toHaveLength(2);

    const chart = screen.getByText('Platform Distribution').closest<HTMLElement>('[data-slot="card"]');
    expect(chart).not.toBeNull();
    expect(within(chart!).getAllByText(/^\d+\.\d{2}%$/)).toHaveLength(2);
    expect(within(chart!).queryByText('Others')).not.toBeInTheDocument();
  });

  it('renders unavailable USD values and allocations as unavailable instead of zero', async () => {
    renderCryptoDetails('unpriced-crypto');

    expect(await screen.findByText('Total Quantity')).toBeInTheDocument();
    const cryptoHeading = screen.getByRole('heading', { name: 'Unpriced-crypto' });
    expect(cryptoHeading.querySelector('img')).toHaveAttribute('src', '/crypto-placeholder.svg');
    expect(screen.queryByText('$0.00')).not.toBeInTheDocument();
    expect(screen.queryByText('0.0%')).not.toBeInTheDocument();
    expect(screen.queryByText('0.00%')).not.toBeInTheDocument();
    expect(screen.getByText('No distribution data available.')).toBeInTheDocument();

    const walletRow = screen.getByRole('row', { name: /Unpriced Wallet/ });
    expect(within(walletRow).getByText('0.5')).toBeInTheDocument();
    expect(within(walletRow).getAllByText('—')).toHaveLength(3);
    expect(screen.getByText('Total Value (BTC)').closest('[data-slot="card"]')).toHaveTextContent('—');
  });

  it('keeps the existing page layout visible while the detail request is loading', async () => {
    let finishRequest!: () => void;
    const pendingResponse = new Promise<void>((resolve) => {
      finishRequest = resolve;
    });
    server.use(
      http.get(DETAILS_URL, async () => {
        await pendingResponse;
        return HttpResponse.json(cryptoBitcoinDetails);
      }),
    );

    renderCryptoDetails('bitcoin');

    expect(screen.getByRole('heading', { name: 'Bitcoin' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading crypto details' })).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    act(() => finishRequest());
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });

  it('shows an error state without removing the page heading', async () => {
    server.use(
      http.get(DETAILS_URL, () =>
        HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Service Unavailable',
            status: 503,
            detail: 'Crypto insights are temporarily unavailable',
          },
          { status: 503 },
        ),
      ),
    );

    renderCryptoDetails('bitcoin');

    expect(await screen.findByText('Error (503)')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bitcoin' })).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
