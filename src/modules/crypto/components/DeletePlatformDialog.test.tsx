import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PlatformResponse } from '@/modules/crypto/types/responses/platformResponse';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { DeletePlatformDialog } from './DeletePlatformDialog';

const PLATFORM_ID = 'platform-without-holdings';
const PLATFORMS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/platforms`;
const platform: PlatformResponse = {
  id: PLATFORM_ID,
  name: 'Ledger',
  type: 'COLD_WALLET',
  canEdit: true,
  canDelete: true,
};

describe('DeletePlatformDialog', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('closes without sending a delete request in mock mode', async () => {
    vi.stubEnv('MODE', 'mock');
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onDeleted = vi.fn();
    let deleteRequests = 0;

    server.use(
      http.delete(`${PLATFORMS_URL}/:platformId`, () => {
        deleteRequests += 1;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderWithQueryClient(<DeletePlatformDialog platform={platform} onClose={onClose} onDeleted={onDeleted} />);

    await user.click(screen.getByRole('button', { name: 'Delete Platform' }));

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce();
      expect(onDeleted).not.toHaveBeenCalled();
      expect(deleteRequests).toBe(0);
    });
  });

  it('keeps the confirmation dialog open and shows a conflict returned by the API', async () => {
    const user = userEvent.setup();

    server.use(
      http.delete(`${PLATFORMS_URL}/:platformId`, () =>
        HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Conflict',
            status: 409,
            detail: `Platform with id ${PLATFORM_ID} has associated crypto holdings and cannot be deleted`,
            errors: [`Platform with id ${PLATFORM_ID} has associated crypto holdings and cannot be deleted`],
          },
          { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    );

    renderWithQueryClient(<DeletePlatformDialog platform={platform} onClose={vi.fn()} onDeleted={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Delete Platform' }));

    expect(await screen.findByText('Conflict (409)')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Delete Ledger?' })).toBeInTheDocument();
  });
});
