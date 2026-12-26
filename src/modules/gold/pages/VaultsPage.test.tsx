import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VaultResponse } from '@/modules/gold/types/responses/vaultResponse';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { VaultsPage } from './VaultsPage';

const VAULTS_URL = `${env.api.aurumBalanceTrackerApiBaseUrl}/v1/vaults`;

describe('Gold VaultsPage', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('announces loading and renders the vaults returned by the API', async () => {
    const vaults: VaultResponse[] = [
      {
        id: 'vault-1',
        name: 'HOME SAFE',
      },
      {
        id: 'vault-2',
        name: 'BANK VAULT',
      },
    ];
    server.use(
      http.get(VAULTS_URL, async () => {
        await delay(50);
        return HttpResponse.json(vaults);
      }),
    );

    renderWithQueryClient(<VaultsPage />);

    expect(screen.getByRole('status', { name: 'Loading vaults' })).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'HOME SAFE' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'BANK VAULT' })).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: 'Loading vaults' })).not.toBeInTheDocument();
  });

  it('creates a trimmed vault and refreshes the table', async () => {
    const user = userEvent.setup();
    const vaults: VaultResponse[] = [{ id: 'vault-1', name: 'HOME SAFE' }];
    let requestBody: unknown;
    const requests: URL[] = [];

    server.use(
      http.get(VAULTS_URL, ({ request }) => {
        requests.push(new URL(request.url));
        return HttpResponse.json(vaults);
      }),
      http.post(VAULTS_URL, async ({ request }) => {
        requestBody = await request.json();
        const newVault = { id: 'vault-2', name: 'GUEST SAFE' };
        vaults.push(newVault);
        return HttpResponse.json(newVault, { status: 201 });
      }),
    );

    renderWithQueryClient(<VaultsPage />);
    await screen.findByRole('cell', { name: 'HOME SAFE' });
    await user.click(screen.getByRole('button', { name: 'Add Vault' }));

    const dialog = screen.getByRole('dialog', { name: 'Add Vault' });
    await user.type(within(dialog).getByRole('textbox', { name: 'Vault Name' }), '  Guest Safe  ');
    await user.click(within(dialog).getByRole('button', { name: 'Add Vault' }));

    await waitFor(() => expect(requestBody).toEqual({ name: 'Guest Safe' }));
    expect(await screen.findByRole('cell', { name: 'GUEST SAFE' })).toBeInTheDocument();
    expect(requests.length).toBeGreaterThan(1);
    expect(screen.queryByRole('dialog', { name: 'Add Vault' })).not.toBeInTheDocument();
  });

  it('closes after a mock POST without adding the vault to the list', async () => {
    vi.stubEnv('MODE', 'mock');
    const user = userEvent.setup();
    let postRequests = 0;
    server.use(
      http.get(VAULTS_URL, () => HttpResponse.json([{ id: 'vault-1', name: 'HOME SAFE' }])),
      http.post(VAULTS_URL, () => {
        postRequests += 1;
        return HttpResponse.json({ id: 'vault-2', name: 'GUEST SAFE' }, { status: 201 });
      }),
    );

    renderWithQueryClient(<VaultsPage />);
    await screen.findByRole('cell', { name: 'HOME SAFE' });
    await user.click(screen.getByRole('button', { name: 'Add Vault' }));
    const dialog = screen.getByRole('dialog', { name: 'Add Vault' });
    await user.type(within(dialog).getByRole('textbox', { name: 'Vault Name' }), 'Guest Safe');
    await user.click(within(dialog).getByRole('button', { name: 'Add Vault' }));

    await waitFor(() => {
      expect(postRequests).toBe(1);
      expect(screen.queryByRole('dialog', { name: 'Add Vault' })).not.toBeInTheDocument();
    });
    expect(screen.queryByRole('cell', { name: 'GUEST SAFE' })).not.toBeInTheDocument();
  });

  it('keeps the vault dialog open and displays server validation errors', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(VAULTS_URL, () => HttpResponse.json([{ id: 'vault-1', name: 'HOME SAFE' }])),
      http.post(VAULTS_URL, () =>
        HttpResponse.json(
          {
            title: 'Vault already exists',
            status: 409,
            detail: 'A vault with this name already exists.',
            instance: '/v1/vaults',
            errors: ['Vault names must be unique.'],
          },
          { status: 409 },
        ),
      ),
    );

    renderWithQueryClient(<VaultsPage />);
    await screen.findByRole('cell', { name: 'HOME SAFE' });
    await user.click(screen.getByRole('button', { name: 'Add Vault' }));

    const dialog = screen.getByRole('dialog', { name: 'Add Vault' });
    await user.type(within(dialog).getByRole('textbox', { name: 'Vault Name' }), 'Home Safe');
    await user.click(within(dialog).getByRole('button', { name: 'Add Vault' }));

    expect(await within(dialog).findByText('Vault already exists (409)')).toBeInTheDocument();
    expect(within(dialog).getByText('Vault names must be unique.')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add Vault' })).toBeInTheDocument();
  });

  it('closes the add-vault dialog when dismissed with Escape', async () => {
    const user = userEvent.setup();
    server.use(http.get(VAULTS_URL, () => HttpResponse.json([{ id: 'vault-1', name: 'HOME SAFE' }])));

    renderWithQueryClient(<VaultsPage />);
    await screen.findByRole('cell', { name: 'HOME SAFE' });
    await user.click(screen.getByRole('button', { name: 'Add Vault' }));
    expect(screen.getByRole('dialog', { name: 'Add Vault' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Add Vault' })).not.toBeInTheDocument());
  });
});
