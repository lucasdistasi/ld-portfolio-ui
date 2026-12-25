import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { env } from '@/shared/config/env';
import { PrivacyModeToggle } from '@/shared/components/PrivacyModeToggle';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { PlatformsPage } from './PlatformsPage';

const PLATFORM_INSIGHTS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/platforms`;
const PLATFORMS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/platforms`;

const renderPlatformsPage = () =>
  renderWithQueryClient(
    <MemoryRouter>
      <PlatformsPage />
    </MemoryRouter>,
  );

describe('PlatformsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
    server.use(
      http.get(PLATFORMS_URL, () =>
        HttpResponse.json([
          {
            id: 'platform-1',
            name: 'Binance',
            type: 'CEX',
            canEdit: false,
            canDelete: false,
          },
          {
            id: 'platform-2',
            name: 'Ledger',
            type: 'COLD_WALLET',
            canEdit: true,
            canDelete: true,
          },
        ]),
      ),
    );
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  it('renders platform balances and allocations from the insights endpoint', async () => {
    server.use(
      http.get(PLATFORM_INSIGHTS_URL, () =>
        HttpResponse.json({
          platforms: [
            {
              id: 'platform-1',
              name: 'Binance',
              type: 'CEX',
              balances: { usd: '12500.50' },
              allocationPercentage: 62.5,
            },
            {
              id: 'platform-2',
              name: 'Ledger',
              type: 'COLD_WALLET',
              balances: { usd: null },
              allocationPercentage: null,
            },
          ],
        }),
      ),
    );

    renderPlatformsPage();

    const table = await screen.findByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Type' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Balance (USD)' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Allocation' })).toBeInTheDocument();

    const binanceRow = within(table).getByRole('row', { name: /Binance/ });
    expect(within(binanceRow).getByText('$12,500.50')).toBeInTheDocument();
    expect(within(binanceRow).getByText('62.50%')).toBeInTheDocument();
    expect(within(binanceRow).getByRole('button', { name: 'Edit' })).toBeDisabled();
    expect(within(binanceRow).getByRole('button', { name: 'Delete' })).toBeDisabled();

    const ledgerRow = within(table).getByRole('row', { name: /Ledger/ });
    expect(within(ledgerRow).getAllByText('—')).toHaveLength(2);
    expect(within(ledgerRow).getByRole('button', { name: 'Edit' })).toBeEnabled();
    expect(within(ledgerRow).getByRole('button', { name: 'Delete' })).toBeEnabled();
  });

  it('shows an empty state when the insights endpoint has no platforms', async () => {
    server.use(http.get(PLATFORM_INSIGHTS_URL, () => HttpResponse.json({ platforms: [] })));

    renderPlatformsPage();

    expect(await screen.findByText('No platforms found')).toBeInTheDocument();
  });

  it('hides USD balances when privacy mode is enabled while keeping allocations visible', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(PLATFORM_INSIGHTS_URL, () =>
        HttpResponse.json({
          platforms: [
            {
              id: 'platform-1',
              name: 'Binance',
              type: 'CEX',
              balances: { usd: '12500.50' },
              allocationPercentage: 62.5,
            },
          ],
        }),
      ),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <PrivacyModeToggle />
        <PlatformsPage />
      </MemoryRouter>,
    );

    const table = await screen.findByRole('table');
    const binanceRow = within(table).getByRole('row', { name: /Binance/ });
    expect(within(binanceRow).getByText('$12,500.50')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Toggle privacy mode' }));

    expect(within(binanceRow).getByText('••••••')).toBeInTheDocument();
    expect(within(binanceRow).queryByText('$12,500.50')).not.toBeInTheDocument();
    expect(within(binanceRow).getByText('62.50%')).toBeInTheDocument();
  });
});
