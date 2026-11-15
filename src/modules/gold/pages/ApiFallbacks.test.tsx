import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { getGoldItems } from '@/modules/gold/api/getGoldItems';
import { getVaults } from '@/modules/gold/api/getVaults';
import { getGoldTransactions } from '@/modules/transactions/api/getGoldTransactions';
import { getGoldTransactionsByItemId } from '@/modules/transactions/api/getGoldTransactionsByItemId';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { ItemsPage } from './ItemsPage';
import { TransactionsPage } from './TransactionsPage';
import { VaultsPage } from './VaultsPage';

const AURUM_API_URL = env.api.aurumBalanceTrackerApiBaseUrl;
const TRANSACTION_API_URL = env.api.transactionServiceApiBaseUrl;
const ITEMS_URL = `${AURUM_API_URL}/v1/aurum`;
const VAULTS_URL = `${AURUM_API_URL}/v1/vaults`;
const TRANSACTIONS_URL = `${TRANSACTION_API_URL}/v1/gold-transactions`;
const TRANSACTIONS_BY_ITEM_URL = `${TRANSACTIONS_URL}/item/:itemId`;

function noContentResponse() {
  return new HttpResponse(null, { status: 204 });
}

describe('Gold API fallbacks', () => {
  it('renders the empty item state when the items endpoint returns 204', async () => {
    server.use(http.get(ITEMS_URL, noContentResponse));

    renderWithQueryClient(<ItemsPage />);

    expect(await screen.findByText('No items found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('renders the empty vault state when the vault endpoint returns 204', async () => {
    server.use(http.get(VAULTS_URL, noContentResponse));

    renderWithQueryClient(<VaultsPage />);

    expect(await screen.findByText('No vaults found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('renders the empty transaction state when the transaction endpoint returns 204', async () => {
    server.use(http.get(TRANSACTIONS_URL, noContentResponse));

    renderWithQueryClient(<TransactionsPage />);

    expect(await screen.findByText('No transactions found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows a useful vault loading error when the vault endpoint fails', async () => {
    server.use(
      http.get(VAULTS_URL, () =>
        HttpResponse.json(
          {
            title: 'Service unavailable',
            status: 503,
            detail: 'The vault service is temporarily unavailable.',
            instance: '/v1/vaults',
            errors: [],
          },
          { status: 503 },
        ),
      ),
    );

    renderWithQueryClient(<VaultsPage />);

    expect(await screen.findByText('Error (503)')).toBeInTheDocument();
    expect(screen.getByText('The vault service is temporarily unavailable.')).toBeInTheDocument();
    expect(screen.queryByText('No vaults found')).not.toBeInTheDocument();
  });

  it('shows a useful transaction loading error when the transaction endpoint fails', async () => {
    server.use(
      http.get(TRANSACTIONS_URL, () =>
        HttpResponse.json(
          {
            title: 'Service unavailable',
            status: 503,
            detail: 'The gold transaction service is temporarily unavailable.',
            instance: '/v1/gold-transactions',
            errors: [],
          },
          { status: 503 },
        ),
      ),
    );

    renderWithQueryClient(<TransactionsPage />);

    expect(await screen.findByText('Error (503)')).toBeInTheDocument();
    expect(screen.getByText('The gold transaction service is temporarily unavailable.')).toBeInTheDocument();
    expect(screen.queryByText('No transactions found')).not.toBeInTheDocument();
  });

  it('rejects malformed items, vaults, and transactions responses', async () => {
    server.use(
      http.get(ITEMS_URL, () => HttpResponse.json({ items: [] })),
      http.get(VAULTS_URL, () => HttpResponse.json({ vaults: [] })),
      http.get(TRANSACTIONS_URL, () => HttpResponse.json({ transactions: [] })),
      http.get(TRANSACTIONS_BY_ITEM_URL, () => HttpResponse.json({ transactions: [] })),
    );

    await expect(getGoldItems({ page: 0, size: 10 })).rejects.toThrow('Unexpected response format');
    await expect(getVaults()).rejects.toThrow('Unexpected response format');
    await expect(getGoldTransactions({ page: 0, size: 10 })).rejects.toThrow('Unexpected response format');
    await expect(getGoldTransactionsByItemId('gold-1')).rejects.toThrow('Unexpected response format');
  });

  it('shows useful item API errors instead of an empty state', async () => {
    server.use(
      http.get(ITEMS_URL, () =>
        HttpResponse.json(
          {
            title: 'Service unavailable',
            status: 503,
            detail: 'The gold items service is temporarily unavailable.',
            instance: '/v1/aurum',
            errors: [],
          },
          { status: 503 },
        ),
      ),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <ItemsPage />
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText('Error (503)')).toBeInTheDocument());
    expect(screen.getByText('The gold items service is temporarily unavailable.')).toBeInTheDocument();
    expect(screen.queryByText('No items found')).not.toBeInTheDocument();
  });
});
