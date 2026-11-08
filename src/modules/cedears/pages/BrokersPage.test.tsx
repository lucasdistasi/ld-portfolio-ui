import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { BrokerResponse } from '@/modules/cedears/types/responses/brokerResponse';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { BrokersPage } from './BrokersPage';

const BROKERS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/brokers`;

describe('Cedears BrokersPage', () => {
  it('announces loading before rendering brokers', async () => {
    server.use(
      http.get(BROKERS_URL, async () => {
        await delay(50);
        return HttpResponse.json([{ id: 'broker-1', name: 'IOL' }] satisfies BrokerResponse[]);
      }),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('status', { name: 'Loading brokers' })).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'IOL' })).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: 'Loading brokers' })).not.toBeInTheDocument();
  });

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

  it('prevents duplicate submissions and closing the dialog while a broker is being added', async () => {
    const user = userEvent.setup();
    let postRequests = 0;
    let resolvePost!: () => void;
    const pendingPost = new Promise<void>((resolve) => {
      resolvePost = resolve;
    });
    const brokers: BrokerResponse[] = [{ id: 'broker-1', name: 'IOL' }];

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json(brokers)),
      http.post(BROKERS_URL, async () => {
        postRequests += 1;
        await pendingPost;
        brokers.push({ id: 'broker-2', name: 'Balanz' });
        return HttpResponse.json({ id: 'broker-2', name: 'Balanz' }, { status: 201 });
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

    expect(await within(dialog).findByRole('button', { name: 'Adding...' })).toBeDisabled();
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toBeDisabled();
    await user.click(within(dialog).getByRole('button', { name: 'Adding...' }));
    expect(postRequests).toBe(1);
    expect(screen.getByRole('dialog', { name: 'Add Broker' })).toBeInTheDocument();

    resolvePost();

    expect(await screen.findByRole('cell', { name: 'Balanz' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Add Broker' })).not.toBeInTheDocument();
  });

  it('blocks empty and invalid broker names without sending a POST', async () => {
    const user = userEvent.setup();
    let postRequests = 0;

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json([{ id: 'broker-1', name: 'IOL' }] satisfies BrokerResponse[])),
      http.post(BROKERS_URL, () => {
        postRequests += 1;
        return HttpResponse.json({ id: 'broker-2', name: 'Unexpected' }, { status: 201 });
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
    const nameInput = within(dialog).getByRole('textbox', { name: 'Broker Name' });
    const submitButton = within(dialog).getByRole('button', { name: 'Add Broker' });

    await user.click(submitButton);
    expect(await within(dialog).findByText('Broker name is required')).toBeInTheDocument();
    expect(postRequests).toBe(0);

    await user.type(nameInput, 'Broker_1');
    await user.click(submitButton);
    expect(await within(dialog).findByText('Only letters, numbers, and spaces are allowed')).toBeInTheDocument();
    expect(postRequests).toBe(0);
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

  it('keeps the broker dialog open with a generic error when submission fails unexpectedly', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json([{ id: 'broker-1', name: 'IOL' }] satisfies BrokerResponse[])),
      http.post(BROKERS_URL, () => HttpResponse.error()),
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

    expect(await within(dialog).findByText('Failed to add broker')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add Broker' })).toBeInTheDocument();
  });
});
