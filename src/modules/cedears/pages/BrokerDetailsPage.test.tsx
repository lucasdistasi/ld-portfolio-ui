import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BrokerDetailsResponse } from '@/modules/cedears/types/responses/brokerDetailsResponse';
import type { BrokerResponse } from '@/modules/cedears/types/responses/brokerResponse';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { BrokerDetailsPage } from './BrokerDetailsPage';
import { BrokersPage } from './BrokersPage';

const CEDEARS_API_URL = env.api.cedearsBalanceTrackerApiBaseUrl;
const BROKERS_URL = `${CEDEARS_API_URL}/v1/brokers`;
const BROKER_ID = 'broker-1';
const BROKER_DETAILS_URL = `${CEDEARS_API_URL}/brokers/${BROKER_ID}`;
const BROKER_DETAILS_ROUTE_URL = `${CEDEARS_API_URL}/brokers/:id`;
const BROKER_DETAILS_ROUTE = `/cedears/brokers/${BROKER_ID}`;

function brokerDetails(overrides: Partial<BrokerDetailsResponse> = {}): BrokerDetailsResponse {
  return {
    broker: {
      id: BROKER_ID,
      name: 'Northstar Capital',
    },
    balance: {
      ars: '900000.25',
      usd: '1800.75',
    },
    cedears: [
      {
        ticker: 'AAPL',
        quantity: 10,
        balance: {
          ars: '800000.00',
          usd: '1000.00',
        },
        percentageAllocation: {
          ars: 80,
          usd: 60,
        },
      },
      {
        ticker: 'MSFT',
        quantity: 5,
        balance: {
          ars: '100000.25',
          usd: '800.75',
        },
        percentageAllocation: {
          ars: 20,
          usd: 40,
        },
      },
    ],
    ...overrides,
  };
}

function renderBrokerRoutes(initialEntry: string) {
  return renderWithQueryClient(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/cedears/brokers" element={<BrokersPage />} />
        <Route path="/cedears/brokers/:id" element={<BrokerDetailsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('BrokerDetailsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  it('opens from the brokers list, displays the broker portfolio, and switches allocation currency', async () => {
    const user = userEvent.setup();
    const detailRequests: URL[] = [];

    server.use(
      http.get(BROKERS_URL, () =>
        HttpResponse.json([
          {
            id: BROKER_ID,
            name: 'Northstar Capital',
            canEdit: true,
            canDelete: true,
          } satisfies BrokerResponse,
        ]),
      ),
      http.get(BROKER_DETAILS_ROUTE_URL, ({ request }) => {
        detailRequests.push(new URL(request.url));
        return HttpResponse.json(brokerDetails());
      }),
    );

    renderBrokerRoutes('/cedears/brokers');

    expect(await screen.findByRole('cell', { name: 'Northstar Capital' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'View Insights' }));

    expect(await screen.findByRole('heading', { name: 'Northstar Capital' })).toBeInTheDocument();
    expect(detailRequests).toHaveLength(1);
    expect(detailRequests[0]?.pathname).toBe(`/brokers/${BROKER_ID}`);
    expect(screen.getByText('AR$900,000.25')).toBeInTheDocument();
    expect(screen.getByText('U$D1,800.75')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'AAPL' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'MSFT' })).toBeInTheDocument();

    const aaplRow = screen.getByRole('cell', { name: 'AAPL' }).closest('tr');
    expect(aaplRow).not.toBeNull();
    expect(within(aaplRow!).getByText('10')).toBeInTheDocument();
    expect(within(aaplRow!).getByText('U$D 1,000.00')).toBeInTheDocument();
    expect(within(aaplRow!).getByText('AR$ 800,000.00')).toBeInTheDocument();
    expect(within(aaplRow!).getByText('80.0%')).toBeInTheDocument();

    const msftRow = screen.getByRole('cell', { name: 'MSFT' }).closest('tr');
    expect(msftRow).not.toBeNull();
    expect(within(msftRow!).getByText('5')).toBeInTheDocument();
    expect(within(msftRow!).getByText('U$D 800.75')).toBeInTheDocument();
    expect(within(msftRow!).getByText('AR$ 100,000.25')).toBeInTheDocument();
    expect(within(msftRow!).getByText('20.0%')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: '% (ARS)' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '80.0%' })).toBeInTheDocument();

    const tableCurrencyGroup = screen.getByRole('group', { name: 'Table currency' });
    await user.click(within(tableCurrencyGroup).getByRole('button', { name: 'USD' }));

    expect(screen.getByRole('columnheader', { name: '% (USD)' })).toBeInTheDocument();
    expect(within(aaplRow!).getByText('60.0%')).toBeInTheDocument();
    expect(within(msftRow!).getByText('40.0%')).toBeInTheDocument();

    act(() => usePrivacyMode.getState().toggle());

    expect(screen.queryByText('AR$900,000.25')).not.toBeInTheDocument();
    expect(screen.queryByText('U$D1,800.75')).not.toBeInTheDocument();
    const maskedAaplRow = screen.getByRole('cell', { name: 'AAPL' }).closest('tr');
    expect(maskedAaplRow).not.toBeNull();
    expect(within(maskedAaplRow!).getAllByText('••••••')).toHaveLength(2);
    expect(within(maskedAaplRow!).getByText('60.0%')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Brokers' })).toHaveAttribute('href', '/cedears/brokers');
  });

  it('shows the no-CEDEARs state when the API returns no content', async () => {
    server.use(http.get(BROKER_DETAILS_URL, () => new HttpResponse(null, { status: 204 })));

    renderBrokerRoutes(BROKER_DETAILS_ROUTE);

    expect(await screen.findByText('No CEDEARs found for this broker.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows the no-positions state when a broker has an empty CEDEAR list', async () => {
    server.use(
      http.get(BROKER_DETAILS_URL, () =>
        HttpResponse.json(
          brokerDetails({
            cedears: [],
          }),
        ),
      ),
    );

    renderBrokerRoutes(BROKER_DETAILS_ROUTE);

    expect(await screen.findByText('No CEDEAR positions found.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('renders the API error state when broker details cannot be loaded', async () => {
    server.use(
      http.get(BROKER_DETAILS_URL, () =>
        HttpResponse.json(
          {
            title: 'Service unavailable',
            status: 503,
            detail: 'The broker details service is temporarily unavailable.',
            instance: `/brokers/${BROKER_ID}`,
            errors: [],
          },
          { status: 503 },
        ),
      ),
    );

    renderBrokerRoutes(BROKER_DETAILS_ROUTE);

    expect(await screen.findByText('The broker details service is temporarily unavailable.')).toBeInTheDocument();
    expect(screen.getByText('Error (503)')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
