import { act, screen, waitFor, within } from '@testing-library/react';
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

  it('updates an editable platform through the platform API', async () => {
    const user = userEvent.setup();
    let updatedPlatformId: string | undefined;
    let updateRequestBody: unknown;

    server.use(
      http.get(PLATFORM_INSIGHTS_URL, () =>
        HttpResponse.json({
          platforms: [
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
      http.put(`${PLATFORMS_URL}/:platformId`, async ({ params, request }) => {
        updatedPlatformId = String(params.platformId);
        updateRequestBody = await request.json();
        return HttpResponse.json({
          id: updatedPlatformId,
          name: 'Trezor',
          type: 'HOT_WALLET',
          canEdit: true,
          canDelete: true,
        });
      }),
    );

    renderPlatformsPage();

    const table = await screen.findByRole('table');
    const ledgerRow = within(table).getByRole('row', { name: /Ledger/ });
    await user.click(within(ledgerRow).getByRole('button', { name: 'Edit' }));

    expect(await screen.findByRole('heading', { name: 'Edit Platform' })).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveValue('Ledger');

    await user.clear(screen.getByLabelText('Name'));
    await user.type(screen.getByLabelText('Name'), 'Trezor');
    await user.click(screen.getByRole('combobox', { name: 'Type' }));
    await user.click(screen.getByRole('option', { name: 'HOT WALLET' }));
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(updatedPlatformId).toBe('platform-2');
      expect(updateRequestBody).toEqual({ name: 'Trezor', type: 'HOT_WALLET' });
      expect(screen.queryByRole('heading', { name: 'Edit Platform' })).not.toBeInTheDocument();
    });
  });

  it('deletes an editable platform through the platform API', async () => {
    const user = userEvent.setup();
    let deletedPlatformId: string | undefined;

    server.use(
      http.get(PLATFORM_INSIGHTS_URL, () =>
        HttpResponse.json({
          platforms: [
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
      http.delete(`${PLATFORMS_URL}/:platformId`, ({ params }) => {
        deletedPlatformId = String(params.platformId);
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderPlatformsPage();

    const table = await screen.findByRole('table');
    const ledgerRow = within(table).getByRole('row', { name: /Ledger/ });
    await user.click(within(ledgerRow).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByRole('heading', { name: 'Delete Ledger?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete Platform' }));

    await waitFor(() => {
      expect(deletedPlatformId).toBe('platform-2');
      expect(screen.queryByRole('heading', { name: 'Delete Ledger?' })).not.toBeInTheDocument();
    });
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
