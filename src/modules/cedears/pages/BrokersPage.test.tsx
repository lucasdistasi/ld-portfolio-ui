import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BrokerResponse } from '@/modules/cedears/types/responses/brokerResponse';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { cedearHandlers } from '@/modules/mocks/handlers/cedears';
import { BrokersPage } from './BrokersPage';

const BROKERS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/brokers`;

const makeBroker = (
  id: string,
  name: string,
  capabilities: Partial<Pick<BrokerResponse, 'canEdit' | 'canDelete'>> = {},
): BrokerResponse => ({
  id,
  name,
  canEdit: true,
  canDelete: true,
  ...capabilities,
});

async function openAndSubmitBrokerDialog(user: ReturnType<typeof userEvent.setup>, brokerName: string) {
  await user.click(screen.getByRole('button', { name: 'Add Broker' }));
  const dialog = screen.getByRole('dialog', { name: 'Add Broker' });
  await user.type(within(dialog).getByRole('textbox', { name: 'Broker Name' }), brokerName);
  await user.click(within(dialog).getByRole('button', { name: 'Add Broker' }));

  return dialog;
}

describe('Cedears BrokersPage', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('announces loading before rendering brokers', async () => {
    server.use(
      http.get(BROKERS_URL, async () => {
        await delay(50);
        return HttpResponse.json([makeBroker('broker-1', 'IOL')] satisfies BrokerResponse[]);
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
    const brokers: BrokerResponse[] = [makeBroker('broker-1', 'IOL')];
    const getRequests: URL[] = [];
    let submittedBroker: unknown;

    server.use(
      http.get(BROKERS_URL, ({ request }) => {
        getRequests.push(new URL(request.url));
        return HttpResponse.json(brokers);
      }),
      http.post(BROKERS_URL, async ({ request }) => {
        submittedBroker = await request.json();
        const broker = makeBroker('broker-2', 'Balanz');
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

    await openAndSubmitBrokerDialog(user, 'Balanz');

    await waitFor(() => expect(submittedBroker).toEqual({ name: 'Balanz' }));
    expect(await screen.findByRole('cell', { name: 'Balanz' })).toBeInTheDocument();
    expect(getRequests.length).toBeGreaterThan(1);
    expect(screen.queryByRole('dialog', { name: 'Add Broker' })).not.toBeInTheDocument();
  });

  it('closes the add dialog after a mock POST without adding the broker to the list', async () => {
    vi.stubEnv('MODE', 'mock');
    const user = userEvent.setup();

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json([makeBroker('broker-1', 'IOL')] satisfies BrokerResponse[])),
      ...cedearHandlers,
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('cell', { name: 'IOL' })).toBeInTheDocument();
    await openAndSubmitBrokerDialog(user, 'Balanz');

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Add Broker' })).not.toBeInTheDocument();
    });
    expect(screen.queryByRole('cell', { name: 'Balanz' })).not.toBeInTheDocument();
  });

  it('updates an editable broker through the broker API', async () => {
    const user = userEvent.setup();
    const brokers: BrokerResponse[] = [makeBroker('broker-1', 'IOL')];
    let updatedBrokerId: string | undefined;
    let updateRequestBody: unknown;

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json(brokers)),
      http.put(`${BROKERS_URL}/:brokerId`, async ({ params, request }) => {
        const brokerId = String(params.brokerId);
        updatedBrokerId = brokerId;
        updateRequestBody = await request.json();
        const requestBody = updateRequestBody as { name: string };
        const updatedBroker = makeBroker(brokerId, requestBody.name.toUpperCase());
        brokers[0] = updatedBroker;
        return HttpResponse.json(updatedBroker);
      }),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('cell', { name: 'IOL' })).toBeInTheDocument();
    const brokerRow = within(screen.getByRole('row', { name: /IOL/ }));
    await user.click(brokerRow.getByRole('button', { name: 'Edit' }));

    const dialog = await screen.findByRole('dialog', { name: 'Edit Broker' });
    const nameInput = within(dialog).getByRole('textbox', { name: 'Broker Name' });
    expect(nameInput).toHaveValue('IOL');
    await user.clear(nameInput);
    await user.type(nameInput, 'Balanz');
    await user.click(within(dialog).getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(updatedBrokerId).toBe('broker-1');
      expect(updateRequestBody).toEqual({ name: 'Balanz' });
    });
    expect(await screen.findByRole('cell', { name: 'BALANZ' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Edit Broker' })).not.toBeInTheDocument();
  });

  it('closes an edit dialog without calling the API in mock mode', async () => {
    vi.stubEnv('MODE', 'mock');
    const user = userEvent.setup();
    let putRequests = 0;

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json([makeBroker('broker-1', 'IOL')] satisfies BrokerResponse[])),
      http.put(`${BROKERS_URL}/:brokerId`, () => {
        putRequests += 1;
        return HttpResponse.json(makeBroker('broker-1', 'BALANZ'));
      }),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    const brokerRow = within(await screen.findByRole('row', { name: /IOL/ }));
    await user.click(brokerRow.getByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(putRequests).toBe(0);
      expect(screen.queryByRole('dialog', { name: 'Edit Broker' })).not.toBeInTheDocument();
    });
  });

  it('deletes a broker after confirmation and refreshes the broker list', async () => {
    const user = userEvent.setup();
    let brokers = [makeBroker('broker-1', 'IOL')];
    let deletedBrokerId: string | undefined;

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json(brokers)),
      http.delete(`${BROKERS_URL}/:brokerId`, ({ params }) => {
        deletedBrokerId = String(params.brokerId);
        brokers = [];
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    const brokerRow = within(await screen.findByRole('row', { name: /IOL/ }));
    await user.click(brokerRow.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByRole('heading', { name: 'Delete IOL?' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete Broker' }));

    await waitFor(() => {
      expect(deletedBrokerId).toBe('broker-1');
      expect(screen.queryByRole('heading', { name: 'Delete IOL?' })).not.toBeInTheDocument();
    });
    expect(await screen.findByText('No brokers found')).toBeInTheDocument();
  });

  it('closes a confirmed delete without calling the API in mock mode', async () => {
    vi.stubEnv('MODE', 'mock');
    const user = userEvent.setup();
    let deleteRequests = 0;

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json([makeBroker('broker-1', 'IOL')] satisfies BrokerResponse[])),
      http.delete(`${BROKERS_URL}/:brokerId`, () => {
        deleteRequests += 1;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    const brokerRow = within(await screen.findByRole('row', { name: /IOL/ }));
    await user.click(brokerRow.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Delete Broker' }));

    await waitFor(() => {
      expect(deleteRequests).toBe(0);
      expect(screen.queryByRole('heading', { name: 'Delete IOL?' })).not.toBeInTheDocument();
    });
  });

  it('keeps the delete confirmation open when the service rejects deletion', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json([makeBroker('broker-1', 'IOL')] satisfies BrokerResponse[])),
      http.delete(`${BROKERS_URL}/:brokerId`, () =>
        HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Conflict',
            status: 409,
            detail: 'Broker has associated cedears',
            errors: ['Cannot delete broker'],
          },
          { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    const brokerRow = within(await screen.findByRole('row', { name: /IOL/ }));
    await user.click(brokerRow.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Delete Broker' }));

    expect(await screen.findByText('Conflict (409)')).toBeInTheDocument();
    expect(screen.getByText('Cannot delete broker')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Delete IOL?' })).toBeInTheDocument();
  });

  it('prevents duplicate submissions and closing the dialog while a broker is being added', async () => {
    const user = userEvent.setup();
    let postRequests = 0;
    let resolvePost!: () => void;
    const pendingPost = new Promise<void>((resolve) => {
      resolvePost = resolve;
    });
    const brokers: BrokerResponse[] = [makeBroker('broker-1', 'IOL')];

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json(brokers)),
      http.post(BROKERS_URL, async () => {
        postRequests += 1;
        await pendingPost;
        brokers.push(makeBroker('broker-2', 'Balanz'));
        return HttpResponse.json(makeBroker('broker-2', 'Balanz'), { status: 201 });
      }),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('cell', { name: 'IOL' })).toBeInTheDocument();

    const dialog = await openAndSubmitBrokerDialog(user, 'Balanz');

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
      http.get(BROKERS_URL, () => HttpResponse.json([makeBroker('broker-1', 'IOL')] satisfies BrokerResponse[])),
      http.post(BROKERS_URL, () => {
        postRequests += 1;
        return HttpResponse.json(makeBroker('broker-2', 'Unexpected'), { status: 201 });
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
      http.get(BROKERS_URL, () => HttpResponse.json([makeBroker('broker-1', 'IOL')] satisfies BrokerResponse[])),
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

    const dialog = await openAndSubmitBrokerDialog(user, 'IOL');

    expect(await within(dialog).findByText('Broker already exists (409)')).toBeInTheDocument();
    expect(within(dialog).getByText('Choose a different broker name.')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add Broker' })).toBeInTheDocument();
  });

  it('keeps the broker dialog open with a generic error when submission fails unexpectedly', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(BROKERS_URL, () => HttpResponse.json([makeBroker('broker-1', 'IOL')] satisfies BrokerResponse[])),
      http.post(BROKERS_URL, () => HttpResponse.error()),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('cell', { name: 'IOL' })).toBeInTheDocument();

    const dialog = await openAndSubmitBrokerDialog(user, 'Balanz');

    expect(await within(dialog).findByText('Failed to add broker')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add Broker' })).toBeInTheDocument();
  });

  it('disables broker actions according to the response capabilities', async () => {
    server.use(
      http.get(BROKERS_URL, () =>
        HttpResponse.json([
          makeBroker('broker-1', 'IOL', { canEdit: false, canDelete: false }),
          makeBroker('broker-2', 'Balanz'),
        ]),
      ),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    const lockedRow = within(await screen.findByRole('row', { name: /IOL/ }));
    expect(lockedRow.getByRole('button', { name: 'Edit' })).toBeDisabled();
    expect(lockedRow.getByRole('button', { name: 'Delete' })).toBeDisabled();

    const editableRow = within(screen.getByRole('row', { name: /Balanz/ }));
    expect(editableRow.getByRole('button', { name: 'Edit' })).toBeEnabled();
    expect(editableRow.getByRole('button', { name: 'Delete' })).toBeEnabled();
  });
});
