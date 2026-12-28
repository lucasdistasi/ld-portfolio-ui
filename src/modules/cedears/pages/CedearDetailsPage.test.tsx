import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { CedearDetailsPage } from './CedearDetailsPage';
import CedearsPage from './CedearsPage';

const CEDEARS_API_URL = env.api.cedearsBalanceTrackerApiBaseUrl;
const CEDEARS_INSIGHTS_URL = `${CEDEARS_API_URL}/v1/insights/cedears`;
const CEDEAR_DETAILS_URL = `${CEDEARS_API_URL}/cedears/:ticker`;
const BROKERS_URL = `${CEDEARS_API_URL}/v1/brokers`;

function cedearInsights(ticker: string) {
  return {
    ticker,
    quantity: 20,
    percentage: {
      ars: 100,
      usd: 100,
    },
    balance: {
      ars: '1000000.00',
      usd: '2500.00',
    },
    currentPrice: {
      ars: '125000.00',
      usd: '125.00',
    },
    lastDayPercentageChange: {
      ars: 1.25,
      usd: -0.5,
    },
    ratio: 20,
  };
}

function cedearDetails() {
  return {
    cedearInfo: {
      ticker: 'SPY',
      name: 'SPDR S&P 500 ETF Trust',
      ratio: 20,
      price: {
        ars: '125000.00',
        usd: '125.00',
      },
      lastDayChange: {
        ars: 1.25,
        usd: -0.5,
      },
    },
    balance: {
      ars: '1000000.00',
      usd: '2500.00',
    },
    brokers: [
      {
        brokerId: '4b2f6d2d-9e08-4bfc-a5b1-d228654b1653',
        name: 'IOL',
        quantity: 12,
        balance: {
          ars: '800000.00',
          usd: '1500.00',
        },
        percentage: 61,
      },
      {
        brokerId: 'b1767d88-1f8f-4245-87fc-ac10cb2ffb6c',
        name: 'Balanz',
        quantity: 8,
        balance: {
          ars: '200000.00',
          usd: '1000.00',
        },
        percentage: 39,
      },
    ],
  };
}

function renderCedearRoutes(initialEntry: string) {
  return renderWithQueryClient(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/cedears" element={<CedearsPage />} />
        <Route path="/cedears/:ticker" element={<CedearDetailsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CedearDetailsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  it('opens from the CEDEAR list, loads normalized ticker details, and switches broker distribution currency', async () => {
    const user = userEvent.setup();
    const detailRequests: URL[] = [];
    const brokerRequests: URL[] = [];

    server.use(
      http.get(CEDEARS_INSIGHTS_URL, () => HttpResponse.json([cedearInsights('SPY')])),
      http.get(BROKERS_URL, ({ request }) => {
        brokerRequests.push(new URL(request.url));
        return HttpResponse.json([]);
      }),
      http.get(CEDEAR_DETAILS_URL, ({ request }) => {
        detailRequests.push(new URL(request.url));
        return HttpResponse.json(cedearDetails());
      }),
    );

    renderCedearRoutes('/cedears');

    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'View' }));

    expect(await screen.findByRole('heading', { name: 'SPDR S&P 500 ETF Trust (SPY)' })).toBeInTheDocument();
    expect(detailRequests).toHaveLength(1);
    expect(brokerRequests).toHaveLength(0);
    expect(detailRequests[0]?.pathname).toBe('/cedears/SPY');
    expect(screen.getByText('AR$ 1.000.000,00')).toBeInTheDocument();
    expect(screen.getByText('U$D 2,500.00')).toBeInTheDocument();

    const quantityCard = screen
      .getByText('Quantity', { selector: '[data-slot="card-title"]' })
      .closest('[data-slot="card"]');
    expect(quantityCard).not.toBeNull();
    expect(within(quantityCard as HTMLElement).getByText('20')).toBeInTheDocument();

    const ratioCard = screen.getByText('CEDEAR Ratio').closest('[data-slot="card"]');
    expect(ratioCard).not.toBeNull();
    expect(within(ratioCard as HTMLElement).getByText('20:1')).toBeInTheDocument();

    const priceCard = screen.getByText('Price').closest('[data-slot="card"]');
    expect(priceCard).not.toBeNull();
    expect(priceCard).toHaveTextContent('AR$ 125.000,00');
    expect(priceCard).toHaveTextContent('U$D 125.00');

    const changeCard = screen.getByText('24h Change').closest('[data-slot="card"]');
    expect(changeCard).not.toBeNull();
    expect(changeCard).toHaveTextContent('ARS +1.25%');
    expect(changeCard).toHaveTextContent('USD -0.50%');
    expect(screen.getByRole('cell', { name: 'IOL' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Balanz' })).toBeInTheDocument();

    const iolRow = screen.getByRole('cell', { name: 'IOL' }).closest('tr');
    expect(iolRow).not.toBeNull();
    expect(within(iolRow!).getByText('12')).toBeInTheDocument();
    expect(within(iolRow!).getByText('AR$ 800.000,00')).toBeInTheDocument();
    expect(within(iolRow!).getByText('U$D 1,500.00')).toBeInTheDocument();
    expect(within(iolRow!).getByText('61.0%')).toBeInTheDocument();
    expect(within(iolRow!).getByRole('link', { name: 'View IOL details' })).toHaveAttribute(
      'href',
      '/cedears/brokers/4b2f6d2d-9e08-4bfc-a5b1-d228654b1653',
    );

    const balanzRow = screen.getByRole('cell', { name: 'Balanz' }).closest('tr');
    expect(balanzRow).not.toBeNull();
    expect(within(balanzRow!).getByText('8')).toBeInTheDocument();
    expect(within(balanzRow!).getByText('AR$ 200.000,00')).toBeInTheDocument();
    expect(within(balanzRow!).getByText('U$D 1,000.00')).toBeInTheDocument();
    expect(within(balanzRow!).getByText('39.0%')).toBeInTheDocument();
    expect(within(balanzRow!).getByRole('link', { name: 'View Balanz details' })).toHaveAttribute(
      'href',
      '/cedears/brokers/b1767d88-1f8f-4245-87fc-ac10cb2ffb6c',
    );
    expect(screen.getByText('80.0%')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'USD' }));

    expect(screen.getByRole('link', { name: 'Back to CEDEARs' })).toHaveAttribute('href', '/cedears');
    expect(screen.getByText('60.0%')).toBeInTheDocument();

    act(() => usePrivacyMode.getState().toggle());

    expect(screen.queryByText('AR$ 1.000.000,00')).not.toBeInTheDocument();
    expect(screen.queryByText('U$D 2,500.00')).not.toBeInTheDocument();
    expect(screen.getByText('AR$ 125.000,00')).toBeInTheDocument();
    expect(screen.getByText('U$D 125.00')).toBeInTheDocument();

    expect(within(quantityCard as HTMLElement).getByText('••••••')).toBeInTheDocument();
    const maskedIolRow = screen.getByRole('cell', { name: 'IOL' }).closest('tr');
    expect(maskedIolRow).not.toBeNull();
    expect(within(maskedIolRow!).getAllByText('••••••')).toHaveLength(3);
    expect(within(maskedIolRow!).getByText('61.0%')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to CEDEARs' }));
    expect(await screen.findByRole('heading', { name: 'CEDEARs' })).toBeInTheDocument();
  });

  it('loads normalized ticker details from a direct lowercase URL', async () => {
    const detailRequests: URL[] = [];

    server.use(
      http.get(CEDEAR_DETAILS_URL, ({ request }) => {
        detailRequests.push(new URL(request.url));
        return HttpResponse.json(cedearDetails());
      }),
    );

    renderCedearRoutes('/cedears/spy');

    expect(await screen.findByRole('heading', { name: 'SPDR S&P 500 ETF Trust (SPY)' })).toBeInTheDocument();
    expect(detailRequests).toHaveLength(1);
    expect(detailRequests[0]?.pathname).toBe('/cedears/SPY');
  });

  it('shows the no-portfolio state when the details endpoint returns 404', async () => {
    const detailRequests: URL[] = [];

    server.use(
      http.get(CEDEAR_DETAILS_URL, ({ request }) => {
        detailRequests.push(new URL(request.url));
        return HttpResponse.json(
          {
            title: 'CEDEAR not found',
            status: 404,
            detail: 'No portfolio data exists for this ticker.',
            errors: [],
          },
          { status: 404 },
        );
      }),
    );

    renderCedearRoutes('/cedears/spy');

    expect(await screen.findByText('No portfolio data found for SPY.')).toBeInTheDocument();
    expect(detailRequests[0]?.pathname).toBe('/cedears/SPY');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows an API error for non-404 detail failures', async () => {
    server.use(
      http.get(CEDEAR_DETAILS_URL, () =>
        HttpResponse.json(
          {
            title: 'Service unavailable',
            status: 503,
            detail: 'The CEDEAR details service is temporarily unavailable.',
            errors: [],
          },
          { status: 503 },
        ),
      ),
    );

    renderCedearRoutes('/cedears/SPY');

    expect(await screen.findByText('The CEDEAR details service is temporarily unavailable.')).toBeInTheDocument();
    expect(screen.getByText('Error (503)')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
