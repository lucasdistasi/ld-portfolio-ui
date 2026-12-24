import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { env } from '@/shared/config/env';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { cryptoPriceTargets } from '@/modules/mocks/data/priceTargets';
import { PriceTargetsPage } from './PriceTargetsPage';

const PRICE_TARGETS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/price-targets`;

const renderPriceTargetsPage = () =>
  renderWithQueryClient(
    <MemoryRouter>
      <PriceTargetsPage />
    </MemoryRouter>,
  );

describe('PriceTargetsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  it('shows current prices, targets, changes, and disabled future actions', async () => {
    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: cryptoPriceTargets.length,
          currentPageSize: cryptoPriceTargets.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content: cryptoPriceTargets,
        }),
      ),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    expect(screen.getByRole('button', { name: 'Add Price Target' })).toBeDisabled();
    expect(within(table).getAllByRole('row')).toHaveLength(cryptoPriceTargets.length + 1);
    const bitcoinEditButtons = screen.getAllByRole('button', { name: 'Edit Bitcoin price target' });
    const bitcoinDeleteButtons = screen.getAllByRole('button', { name: 'Delete Bitcoin price target' });
    expect(bitcoinEditButtons).toHaveLength(3);
    expect(bitcoinDeleteButtons).toHaveLength(3);
    bitcoinEditButtons.forEach((button) => expect(button).toBeDisabled());
    bitcoinDeleteButtons.forEach((button) => expect(button).toBeDisabled());

    const bitcoinRows = within(table).getAllByRole('row', { name: /Bitcoin/ });
    expect(bitcoinRows).toHaveLength(3);
    expect(within(bitcoinRows[0]).getByText('$46,821.00')).toBeInTheDocument();
    expect(within(bitcoinRows[0]).getByText('$100,000.00')).toBeInTheDocument();
    expect(within(bitcoinRows[0]).getByText('+$53,179.00')).toBeInTheDocument();
    expect(within(bitcoinRows[0]).getByText('+113.58%')).toBeInTheDocument();
    expect(within(bitcoinRows[1]).getByText('$105,000.00')).toBeInTheDocument();
    expect(within(bitcoinRows[1]).getByText('+$58,179.00')).toBeInTheDocument();
    expect(within(bitcoinRows[1]).getByText('+124.26%')).toBeInTheDocument();
    expect(within(bitcoinRows[2]).getByText('$115,000.00')).toBeInTheDocument();
    expect(within(bitcoinRows[2]).getByText('+$68,179.00')).toBeInTheDocument();
    expect(within(bitcoinRows[2]).getByText('+145.62%')).toBeInTheDocument();

    const ethereumRows = within(table).getAllByRole('row', { name: /Ethereum/ });
    expect(ethereumRows).toHaveLength(2);
    expect(within(ethereumRows[0]).getByText('$1,512.16')).toBeInTheDocument();
    expect(within(ethereumRows[0]).getByText('$1,000.00')).toBeInTheDocument();
    expect(within(ethereumRows[0]).getByText('-$512.16')).toBeInTheDocument();
    expect(within(ethereumRows[0]).getByText('-33.87%')).toBeInTheDocument();
    expect(within(ethereumRows[1]).getByText('$3,000.00')).toBeInTheDocument();
    expect(within(ethereumRows[1]).getByText('+$1,487.84')).toBeInTheDocument();
    expect(within(ethereumRows[1]).getByText('+98.39%')).toBeInTheDocument();

    const solanaRows = within(table).getAllByRole('row', { name: /Solana/ });
    expect(solanaRows).toHaveLength(2);
    expect(within(solanaRows[0]).getByText('$50.00')).toBeInTheDocument();
    expect(within(solanaRows[0]).getByText('-$8.98')).toBeInTheDocument();
    expect(within(solanaRows[0]).getByText('-15.23%')).toBeInTheDocument();
    expect(within(solanaRows[1]).getByText('$200.00')).toBeInTheDocument();

    const cardanoRow = within(table).getByRole('row', { name: /Cardano/ });
    expect(within(cardanoRow).getByText('$0.126274')).toBeInTheDocument();
    expect(within(cardanoRow).getByText('+$0.823726')).toBeInTheDocument();
    expect(within(cardanoRow).getByText('+652.33%')).toBeInTheDocument();
  });

  it('keeps price target values visible and column widths stable in privacy mode', async () => {
    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: cryptoPriceTargets.length,
          currentPageSize: cryptoPriceTargets.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content: cryptoPriceTargets,
        }),
      ),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    const currentHeader = within(table).getByRole('columnheader', { name: 'Current Price' });
    const targetHeader = within(table).getByRole('columnheader', { name: 'Target Price' });
    const bitcoinRow = within(table).getAllByRole('row', { name: /Bitcoin/ })[0];

    expect(table).toHaveClass('table-fixed');
    expect(currentHeader).toHaveClass('w-44');
    expect(targetHeader).toHaveClass('w-44');

    act(() => usePrivacyMode.getState().toggle());

    expect(within(bitcoinRow).getByText('$46,821.00')).toBeInTheDocument();
    expect(within(bitcoinRow).getByText('$100,000.00')).toBeInTheDocument();
    expect(within(bitcoinRow).getByText('+$53,179.00')).toBeInTheDocument();
    expect(within(bitcoinRow).queryByText('••••••')).not.toBeInTheDocument();
    expect(currentHeader).toHaveClass('w-44');
    expect(targetHeader).toHaveClass('w-44');
  });

  it('shows em dashes when the current USD valuation is unavailable', async () => {
    const unavailablePriceTarget = {
      ...cryptoPriceTargets[0],
      crypto: {
        ...cryptoPriceTargets[0].crypto,
        price: {
          usd: null,
          btc: null,
        },
        valuationStatus: 'UNAVAILABLE' as const,
      },
      changeToTarget: {
        usd: null,
        percentage: null,
      },
    };

    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: 1,
          currentPageSize: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [unavailablePriceTarget],
        }),
      ),
    );

    renderPriceTargetsPage();

    const table = await screen.findByRole('table', { name: 'Crypto price targets' });
    const bitcoinRow = within(table).getByRole('row', { name: /Bitcoin/ });
    expect(within(bitcoinRow).getAllByText('—')).toHaveLength(3);
  });

  it('loads the requested page when pagination advances', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(PRICE_TARGETS_URL, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'));
        const priceTarget = page === 0 ? cryptoPriceTargets[0] : cryptoPriceTargets[5];

        return HttpResponse.json({
          page,
          totalPages: 2,
          totalElements: 11,
          currentPageSize: 1,
          hasNextPage: page === 0,
          hasPreviousPage: page > 0,
          content: [priceTarget],
        });
      }),
    );

    renderPriceTargetsPage();

    expect(await screen.findByText('Bitcoin')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next page' }));

    expect(await screen.findByText('Ethereum')).toBeInTheDocument();
    expect(screen.queryByText('Bitcoin')).not.toBeInTheDocument();
  });

  it('shows an empty state when there are no price targets', async () => {
    server.use(
      http.get(PRICE_TARGETS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 0,
          totalElements: 0,
          currentPageSize: 0,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [],
        }),
      ),
    );

    renderPriceTargetsPage();

    expect(await screen.findByText('No price targets found.')).toBeInTheDocument();
    expect(screen.queryByRole('table', { name: 'Crypto price targets' })).not.toBeInTheDocument();
  });
});
