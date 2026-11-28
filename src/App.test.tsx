import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { routes } from './app/routes/routes';
import { env } from '@/shared/config/env';
import { server } from '@/test/server';

const VAULTS_URL = `${env.api.aurumBalanceTrackerApiBaseUrl}/v1/vaults`;
const TRANSACTIONS_URL = `${env.api.transactionServiceApiBaseUrl}/v1/gold-transactions`;

let router: ReturnType<typeof createMemoryRouter> | undefined;

afterEach(() => {
  cleanup();
  router?.dispose();
  router = undefined;
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('App shell', () => {
  it('renders the shared shell, navigates between routes, and shows the not-found layout', async () => {
    const user = userEvent.setup();
    const appRouter = createMemoryRouter(routes, { initialEntries: ['/gold/vaults'] });
    router = appRouter;
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);

    server.use(
      http.get(VAULTS_URL, () => HttpResponse.json([])),
      http.get(TRANSACTIONS_URL, () => new HttpResponse(null, { status: 204 })),
    );

    render(<App router={appRouter} />);

    expect(await screen.findByRole('heading', { name: 'Vaults' })).toBeInTheDocument();
    expect(screen.getByText('Made by Lucas Di Stasi')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Toggle theme' })[0]);
    expect(localStorage.getItem('color-theme')).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Toggle menu' }));
    const mobileNavigation = screen.getByRole('navigation');
    const goldNavigation = within(mobileNavigation).getByText('Gold').parentElement;
    expect(goldNavigation).not.toBeNull();
    await user.click(within(goldNavigation!).getByRole('link', { name: 'Transactions' }));

    expect(await screen.findByRole('heading', { name: 'Transactions' })).toBeInTheDocument();
    expect(appRouter.state.location.pathname).toBe('/gold/transactions');

    await act(async () => {
      await appRouter.navigate('/does-not-exist');
    });

    expect(await screen.findByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument();
    expect(screen.queryByText('Made by Lucas Di Stasi')).not.toBeInTheDocument();
  });
});
