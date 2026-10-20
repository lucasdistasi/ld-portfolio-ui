import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { BrokerResponse } from '@/modules/cedears/types/responses/brokerResponse';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { BrokersPage } from './BrokersPage';

const BROKERS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/brokers`;

describe('Cedears BrokersPage', () => {
  it('submits a broker, closes the dialog, and refreshes the broker list', async () => {
    const user = userEvent.setup();
    const brokers: BrokerResponse[] = [{ id: 'broker-1', name: 'IOL' }];
    const getRequests: URL[] = [];
    let submittedBroker: unknown;

    server.use(
      http.get(BROKERS_URL, ({ request }) => {
        getRequests.push(new URL(request.url));
        return HttpResponse.json(brokers);
      }),
      http.post(BROKERS_URL, async ({ request }) => {
        submittedBroker = await request.json();
        const broker = { id: 'broker-2', name: 'Balanz' };
        brokers.push(broker);
        return HttpResponse.json(broker, { status: 201 });
      }),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('cell', { name: 'IOL' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Broker' }));
    const dialog = screen.getByRole('dialog', { name: 'Add Broker' });
    await user.type(within(dialog).getByRole('textbox', { name: 'Broker Name' }), 'Balanz');
    await user.click(within(dialog).getByRole('button', { name: 'Add Broker' }));

    await waitFor(() => expect(submittedBroker).toEqual({ name: 'Balanz' }));
    expect(await screen.findByRole('cell', { name: 'Balanz' })).toBeInTheDocument();
    expect(getRequests.length).toBeGreaterThan(1);
    expect(screen.queryByRole('dialog', { name: 'Add Broker' })).not.toBeInTheDocument();
  });

  it('keeps the broker dialog open and displays API validation errors', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json([{ id: 'broker-1', name: 'IOL' }] satisfies BrokerResponse[])),
      http.post(BROKERS_URL, () =>
        HttpResponse.json(
          {
            title: 'Broker already exists',
            status: 409,
            detail: 'A broker with this name already exists.',
            instance: '/v1/brokers',
            errors: ['Choose a different broker name.'],
          },
          { status: 409 },
        ),
      ),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('cell', { name: 'IOL' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add Broker' }));

    const dialog = screen.getByRole('dialog', { name: 'Add Broker' });
    await user.type(within(dialog).getByRole('textbox', { name: 'Broker Name' }), 'IOL');
    await user.click(within(dialog).getByRole('button', { name: 'Add Broker' }));

    expect(await within(dialog).findByText('Broker already exists (409)')).toBeInTheDocument();
    expect(within(dialog).getByText('Choose a different broker name.')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add Broker' })).toBeInTheDocument();
  });
});
