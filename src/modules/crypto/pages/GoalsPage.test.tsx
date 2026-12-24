import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '@/shared/config/env';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { cryptoGoals } from '@/modules/mocks/data/goals';
import { cryptoCatalog } from '@/modules/mocks/data/cryptoCatalog';
import { GoalsPage } from './GoalsPage';

const GOALS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/goals`;
const CRYPTO_CATALOG_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/cryptos/catalog`;

const renderGoalsPage = () =>
  renderWithQueryClient(
    <MemoryRouter>
      <GoalsPage />
    </MemoryRouter>,
  );

describe('GoalsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
    vi.unstubAllEnvs();
  });

  it('shows goal quantities, progress states, and five progress colors', async () => {
    server.use(
      http.get(GOALS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: cryptoGoals.length,
          currentPageSize: cryptoGoals.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content: cryptoGoals,
        }),
      ),
    );

    renderGoalsPage();

    const table = await screen.findByRole('table', { name: 'Crypto goals' });
    expect(screen.getByRole('button', { name: 'Add Goal' })).toBeEnabled();
    expect(within(table).getAllByRole('row')).toHaveLength(cryptoGoals.length + 1);
    expect(screen.getByRole('button', { name: 'Edit Bitcoin goal' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Delete Bitcoin goal' })).toBeEnabled();

    const bitcoinRow = within(table).getByRole('row', { name: /Bitcoin/ });
    expect(within(bitcoinRow).getByText('0.5015 BTC')).toBeInTheDocument();
    expect(within(bitcoinRow).getByText('0.4985 BTC')).toBeInTheDocument();
    expect(within(bitcoinRow).getByText('1 BTC')).toBeInTheDocument();
    expect(within(bitcoinRow).getByText('$23,340.27')).toBeInTheDocument();
    expect(within(bitcoinRow).queryByText('$23,340.27 remaining')).not.toBeInTheDocument();
    expect(within(bitcoinRow).getByText('50.15%')).toBeInTheDocument();
    expect(within(bitcoinRow).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50.15');

    const cardanoRow = within(table).getByRole('row', { name: /Cardano/ });
    expect(within(cardanoRow).getByText('$94.21')).toBeInTheDocument();
    expect(within(cardanoRow).getByRole('progressbar', { name: 'Cardano goal progress' })).toHaveAttribute(
      'aria-valuenow',
      '25.39',
    );
    const ethereumRow = within(table).getByRole('row', { name: /Ethereum/ });
    expect(within(ethereumRow).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '83.21');
    expect(within(ethereumRow).getByText('$1,269.46')).toBeInTheDocument();

    expect(within(table).getAllByText('🎉 Achieved')).toHaveLength(2);
    expect(within(table).queryByText('In progress')).not.toBeInTheDocument();
    expect(within(table).queryByText('Not started')).not.toBeInTheDocument();
    const dogecoinRow = within(table).getByRole('row', { name: /Dogecoin/ });
    expect(within(dogecoinRow).getByText('—')).toBeInTheDocument();

    const solanaProgress = within(table).getByRole('progressbar', { name: 'Solana goal progress' });
    expect(solanaProgress).toHaveAttribute('aria-valuetext', '0% complete');
    expect(solanaProgress).toHaveClass('bg-slate-400/20');
    const solanaRow = within(table).getByRole('row', { name: /Solana/ });
    expect(within(solanaRow).getByText('$589.80')).toBeInTheDocument();

    const progressColors = new Set(
      within(table)
        .getAllByRole('progressbar')
        .map((progress) => progress.firstElementChild?.className),
    );
    expect(progressColors).toEqual(
      new Set([
        'h-full rounded-full transition-[width] bg-amber-400',
        'h-full rounded-full transition-[width] bg-rose-500',
        'h-full rounded-full transition-[width] bg-emerald-500',
        'h-full rounded-full transition-[width] bg-sky-400',
        'h-full rounded-full transition-[width] bg-slate-400',
      ]),
    );
  });

  it('loads the selected goal details, patches the goal, and refreshes the list when saved', async () => {
    const user = userEvent.setup();
    const goal = cryptoGoals[0];
    let updatedGoal = { ...goal, targetQuantity: '1.25' };
    let requestedGoalId = '';
    let patchedGoalId = '';
    let patchedTargetQuantity = '';

    server.use(
      http.get(GOALS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: 1,
          currentPageSize: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [updatedGoal],
        }),
      ),
      http.get(`${GOALS_URL}/:goalId`, ({ params }) => {
        requestedGoalId = String(params.goalId);
        return HttpResponse.json(updatedGoal);
      }),
      http.patch(`${GOALS_URL}/:goalId`, async ({ params, request }) => {
        patchedGoalId = String(params.goalId);
        const body = (await request.json()) as { targetQuantity: string };
        patchedTargetQuantity = body.targetQuantity;
        updatedGoal = { ...updatedGoal, targetQuantity: body.targetQuantity };
        return HttpResponse.json(updatedGoal);
      }),
    );

    renderGoalsPage();

    const table = await screen.findByRole('table', { name: 'Crypto goals' });
    await user.click(within(table).getByRole('button', { name: 'Edit Bitcoin goal' }));

    const dialog = await screen.findByRole('dialog', { name: 'Edit goal' });
    expect(within(dialog).getByText('Bitcoin')).toBeInTheDocument();
    expect(within(dialog).getByText('(BTC)')).toBeInTheDocument();
    expect(dialog.querySelector('img')).toHaveAttribute('src', goal.crypto.image);
    expect(await within(dialog).findByRole('textbox', { name: 'Goal quantity' })).toHaveValue('1.25');
    expect(requestedGoalId).toBe(goal.id);

    await user.clear(within(dialog).getByRole('textbox', { name: 'Goal quantity' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'Goal quantity' }), '2');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(screen.queryByRole('dialog', { name: 'Edit goal' })).not.toBeInTheDocument();
    expect(patchedGoalId).toBe(goal.id);
    expect(patchedTargetQuantity).toBe('2');
    expect(await within(table).findByText('2 BTC')).toBeInTheDocument();
  });

  it('validates a positive goal quantity and closes without a patch in mock mode', async () => {
    const user = userEvent.setup();
    const goal = cryptoGoals[0];
    let detailRequestCount = 0;
    let patchCount = 0;

    vi.stubEnv('MODE', 'mock');
    server.use(
      http.get(GOALS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: 1,
          currentPageSize: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [goal],
        }),
      ),
      http.get(`${GOALS_URL}/:goalId`, () => {
        detailRequestCount += 1;
        return HttpResponse.json(goal);
      }),
      http.patch(`${GOALS_URL}/:goalId`, () => {
        patchCount += 1;
        return HttpResponse.json(goal);
      }),
    );

    renderGoalsPage();

    const table = await screen.findByRole('table', { name: 'Crypto goals' });
    await user.click(within(table).getByRole('button', { name: 'Edit Bitcoin goal' }));

    const dialog = await screen.findByRole('dialog', { name: 'Edit goal' });
    expect(within(dialog).getByText('Bitcoin')).toBeInTheDocument();
    const goalInput = within(dialog).getByRole('textbox', { name: 'Goal quantity' });
    expect(goalInput).toHaveValue('1');
    expect(detailRequestCount).toBe(0);

    await user.clear(goalInput);
    await user.type(goalInput, '0');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(within(dialog).getByRole('alert')).toHaveTextContent('Goal quantity must be greater than zero.');
    expect(goalInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('dialog', { name: 'Edit goal' })).toBeInTheDocument();
    expect(patchCount).toBe(0);

    await user.clear(goalInput);
    await user.type(goalInput, '0.0000000000000000001');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Goal quantity must have at most 20 integer digits and 18 decimal places.',
    );
    expect(screen.getByRole('dialog', { name: 'Edit goal' })).toBeInTheDocument();
    expect(patchCount).toBe(0);

    await user.clear(goalInput);
    await user.type(goalInput, '2');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(screen.queryByRole('dialog', { name: 'Edit goal' })).not.toBeInTheDocument();
    expect(detailRequestCount).toBe(0);
    expect(patchCount).toBe(0);
  });

  it('confirms goal deletion, keeps the goal on cancel, and refreshes the list on success', async () => {
    const user = userEvent.setup();
    const goal = cryptoGoals[0];
    let listedGoals = [goal];
    let deletedGoalId = '';

    server.use(
      http.get(GOALS_URL, () => {
        const content = listedGoals;
        const totalPages = content.length > 0 ? 1 : 0;
        return HttpResponse.json({
          page: 0,
          totalPages,
          totalElements: content.length,
          currentPageSize: content.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content,
        });
      }),
      http.delete(`${GOALS_URL}/:goalId`, ({ params }) => {
        deletedGoalId = String(params.goalId);
        listedGoals = [];
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderGoalsPage();

    const table = await screen.findByRole('table', { name: 'Crypto goals' });
    const deleteButton = within(table).getByRole('button', { name: 'Delete Bitcoin goal' });
    await user.click(deleteButton);

    let dialog = await screen.findByRole('dialog', { name: 'Delete Bitcoin goal?' });
    expect(within(dialog).getByText('(BTC)')).toBeInTheDocument();
    expect(within(dialog).getByText('1 BTC')).toBeInTheDocument();
    expect(dialog.querySelector('img')).toHaveAttribute('src', goal.crypto.image);

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog', { name: 'Delete Bitcoin goal?' })).not.toBeInTheDocument();
    expect(deletedGoalId).toBe('');
    expect(within(table).getByRole('row', { name: /Bitcoin/ })).toBeInTheDocument();

    await user.click(within(table).getByRole('button', { name: 'Delete Bitcoin goal' }));
    dialog = await screen.findByRole('dialog', { name: 'Delete Bitcoin goal?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete goal' }));

    expect(await screen.findByText('No crypto goals found.')).toBeInTheDocument();
    expect(deletedGoalId).toBe(goal.id);
  });

  it('closes the confirmation without deleting or changing the table in mock mode', async () => {
    const user = userEvent.setup();
    const goal = cryptoGoals[0];
    let deleteRequestCount = 0;

    vi.stubEnv('MODE', 'mock');
    server.use(
      http.get(GOALS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: 1,
          currentPageSize: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [goal],
        }),
      ),
      http.delete(`${GOALS_URL}/:goalId`, () => {
        deleteRequestCount += 1;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderGoalsPage();

    const table = await screen.findByRole('table', { name: 'Crypto goals' });
    await user.click(within(table).getByRole('button', { name: 'Delete Bitcoin goal' }));

    const dialog = await screen.findByRole('dialog', { name: 'Delete Bitcoin goal?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete goal' }));

    expect(screen.queryByRole('dialog', { name: 'Delete Bitcoin goal?' })).not.toBeInTheDocument();
    expect(within(table).getByRole('row', { name: /Bitcoin/ })).toBeInTheDocument();
    expect(deleteRequestCount).toBe(0);
  });

  it('shows catalog cryptos including those with existing goals, then posts the selected identifiers', async () => {
    const user = userEvent.setup();
    const createdGoal = { ...cryptoGoals[5], targetQuantity: '1.5' };
    let listedGoals: typeof cryptoGoals = [cryptoGoals[0]];
    let postedRequest: { coinGeckoId: string; coinMarketCapId: number; targetQuantity: string } | null = null;
    let requestedIncludeTracked = '';
    let requestedPlatformId: string | null = null;

    server.use(
      http.get(CRYPTO_CATALOG_URL, ({ request }) => {
        const url = new URL(request.url);
        requestedIncludeTracked = url.searchParams.get('includeTracked') ?? '';
        requestedPlatformId = url.searchParams.get('platformId');
        return HttpResponse.json({
          cryptos: cryptoCatalog.filter(({ coinGeckoId }) => ['bitcoin', 'solana'].includes(coinGeckoId)),
        });
      }),
      http.get(GOALS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: listedGoals.length,
          currentPageSize: listedGoals.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content: listedGoals,
        }),
      ),
      http.post(GOALS_URL, async ({ request }) => {
        postedRequest = (await request.json()) as typeof postedRequest;
        listedGoals = [createdGoal];
        return HttpResponse.json(createdGoal, { status: 201 });
      }),
    );

    renderGoalsPage();

    await user.click(screen.getByRole('button', { name: 'Add Goal' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add Crypto Goal' });

    const cryptoSelect = within(dialog).getByRole('combobox', { name: 'Crypto' });
    await user.click(cryptoSelect);
    const solanaOption = await screen.findByRole('option', { name: 'Solana (SOL)' });
    expect(await screen.findByRole('option', { name: 'Bitcoin (BTC)' })).toBeInTheDocument();
    expect(solanaOption.querySelector('img')).toHaveAttribute(
      'src',
      'https://coin-images.coingecko.com/coins/images/4128/large/solana.png',
    );
    await user.click(solanaOption);
    expect(within(dialog).queryByRole('textbox', { name: 'CoinGecko ID' })).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('textbox', { name: 'CoinMarketCap ID' })).not.toBeInTheDocument();
    await user.type(within(dialog).getByRole('textbox', { name: 'Goal quantity' }), '1.5');
    await user.click(within(dialog).getByRole('button', { name: 'Save Goal' }));

    expect(await screen.findByRole('table', { name: 'Crypto goals' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Add Crypto Goal' })).not.toBeInTheDocument();
    expect(screen.getByText('Solana')).toBeInTheDocument();
    expect(screen.getByText('1.5 SOL')).toBeInTheDocument();
    expect(postedRequest).toEqual({
      coinGeckoId: 'solana',
      coinMarketCapId: 5426,
      targetQuantity: '1.5',
    });
    expect(requestedIncludeTracked).toBe('true');
    expect(requestedPlatformId).toBeNull();
  });

  it('shows manual crypto ID fields without a selector when the catalog is empty', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(CRYPTO_CATALOG_URL, () => HttpResponse.json({ cryptos: [] })),
      http.get(GOALS_URL, () =>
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

    renderGoalsPage();

    await user.click(screen.getByRole('button', { name: 'Add Goal' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add Crypto Goal' });

    expect(await within(dialog).findByRole('textbox', { name: 'CoinGecko ID' })).toBeInTheDocument();
    expect(within(dialog).getByRole('textbox', { name: 'CoinMarketCap ID' })).toBeInTheDocument();
    expect(within(dialog).queryByRole('combobox', { name: 'Crypto' })).not.toBeInTheDocument();
  });

  it('shows manual IDs for Other, validates them, then closes without posting in mock mode', async () => {
    const user = userEvent.setup();
    let postRequestCount = 0;

    vi.stubEnv('MODE', 'mock');
    server.use(
      http.get(GOALS_URL, () =>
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
      http.get(CRYPTO_CATALOG_URL, () => HttpResponse.json({ cryptos: cryptoCatalog })),
      http.post(GOALS_URL, () => {
        postRequestCount += 1;
        return HttpResponse.json(cryptoGoals[0], { status: 201 });
      }),
    );

    renderGoalsPage();

    await user.click(screen.getByRole('button', { name: 'Add Goal' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add Crypto Goal' });
    await user.click(within(dialog).getByRole('combobox', { name: 'Crypto' }));
    await user.click(screen.getByRole('option', { name: 'Other' }));
    const coinGeckoIdInput = within(dialog).getByRole('textbox', { name: 'CoinGecko ID' });
    const coinMarketCapIdInput = within(dialog).getByRole('textbox', { name: 'CoinMarketCap ID' });
    const targetQuantityInput = within(dialog).getByRole('textbox', { name: 'Goal quantity' });

    await user.type(coinGeckoIdInput, 'bitcoin');
    await user.type(coinMarketCapIdInput, '1');
    await user.type(targetQuantityInput, '0');
    await user.click(within(dialog).getByRole('button', { name: 'Save Goal' }));

    expect(await within(dialog).findByText('Goal quantity must be greater than zero.')).toBeInTheDocument();
    expect(postRequestCount).toBe(0);

    await user.clear(targetQuantityInput);
    await user.type(targetQuantityInput, '1');
    await user.click(within(dialog).getByRole('button', { name: 'Save Goal' }));

    expect(screen.queryByRole('dialog', { name: 'Add Crypto Goal' })).not.toBeInTheDocument();
    expect(await screen.findByText('No crypto goals found.')).toBeInTheDocument();
    expect(postRequestCount).toBe(0);
  });

  it('keeps goal table column widths stable when privacy mode is toggled', async () => {
    server.use(
      http.get(GOALS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: cryptoGoals.length,
          currentPageSize: cryptoGoals.length,
          hasNextPage: false,
          hasPreviousPage: false,
          content: cryptoGoals,
        }),
      ),
    );

    renderGoalsPage();

    const table = await screen.findByRole('table', { name: 'Crypto goals' });
    const currentHeader = within(table).getByRole('columnheader', { name: 'Current' });
    const progressHeader = within(table).getByRole('columnheader', { name: 'Progress' });
    const bitcoinRow = within(table).getByRole('row', { name: /Bitcoin/ });

    expect(table).toHaveClass('table-fixed');
    expect(progressHeader).toHaveClass('w-56');
    expect(currentHeader).toHaveClass('w-40');
    expect(within(bitcoinRow).getByText('0.5015 BTC')).toBeInTheDocument();

    act(() => usePrivacyMode.getState().toggle());

    expect(within(bitcoinRow).getAllByText('••••••')).toHaveLength(4);
    expect(within(bitcoinRow).queryByText('0.5015 BTC')).not.toBeInTheDocument();
    expect(progressHeader).toHaveClass('w-56');
    expect(currentHeader).toHaveClass('w-40');

    act(() => usePrivacyMode.getState().toggle());
    expect(within(bitcoinRow).getByText('0.5015 BTC')).toBeInTheDocument();
    expect(currentHeader).toHaveClass('w-40');
  });

  it('shows an em dash when a remaining USD valuation is unavailable', async () => {
    const [sampleGoal] = cryptoGoals;
    const unpricedGoal = {
      ...sampleGoal,
      crypto: { ...sampleGoal.crypto, valuationStatus: 'UNAVAILABLE' as const },
      remainingValue: { usd: null },
    };

    server.use(
      http.get(GOALS_URL, () =>
        HttpResponse.json({
          page: 0,
          totalPages: 1,
          totalElements: 1,
          currentPageSize: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          content: [unpricedGoal],
        }),
      ),
    );

    renderGoalsPage();

    const table = await screen.findByRole('table', { name: 'Crypto goals' });
    const bitcoinRow = within(table).getByRole('row', { name: /Bitcoin/ });
    expect(within(bitcoinRow).getByText('—')).toBeInTheDocument();
  });

  it('loads the requested page when pagination advances', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(GOALS_URL, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'));
        const goal = page === 0 ? cryptoGoals[0] : cryptoGoals[3];

        return HttpResponse.json({
          page,
          totalPages: 2,
          totalElements: 11,
          currentPageSize: 1,
          hasNextPage: page === 0,
          hasPreviousPage: page > 0,
          content: [goal],
        });
      }),
    );

    renderGoalsPage();

    expect(await screen.findByText('Bitcoin')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next page' }));

    expect(await screen.findByText('Ethereum')).toBeInTheDocument();
    expect(screen.queryByText('Bitcoin')).not.toBeInTheDocument();
  });

  it('shows an empty state when there are no goals', async () => {
    server.use(
      http.get(GOALS_URL, () =>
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

    renderGoalsPage();

    expect(await screen.findByText('No crypto goals found.')).toBeInTheDocument();
    expect(screen.queryByRole('table', { name: 'Crypto goals' })).not.toBeInTheDocument();
  });
});
