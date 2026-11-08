import { useState } from 'react';
import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { selectOptionWithKeyboard } from '@/test/selectOptionWithKeyboard';
import { server } from '@/test/server';
import type { TransactionForm } from '../schemas/transaction.schema';
import { AddTransactionDialog } from './AddTransactionDialog';

const BROKERS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/brokers`;

function ResettableTransactionDialog({ onAdd }: { onAdd: (data: TransactionForm) => Promise<void> }) {
  const [open, setOpen] = useState(true);

  return (
    <>
      <button type="button" onClick={() => setOpen((current) => !current)}>
        {open ? 'Close dialog' : 'Open dialog'}
      </button>
      <AddTransactionDialog open={open} onClose={() => setOpen(false)} onAdd={onAdd} />
    </>
  );
}

describe('AddTransactionDialog', () => {
  it('explains when no brokers are available and keeps submission disabled', async () => {
    server.use(http.get(BROKERS_URL, () => HttpResponse.json([])));

    renderWithQueryClient(<AddTransactionDialog open onClose={vi.fn()} onAdd={vi.fn()} />);

    const dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    expect(
      await within(dialog).findByText('No brokers are available. Add a broker before creating a transaction.'),
    ).toBeInTheDocument();
    expect(within(dialog).getByRole('combobox', { name: 'Broker' })).toBeDisabled();
    expect(within(dialog).getByRole('button', { name: 'Add Transaction' })).toBeDisabled();
  });

  it('shows a broker-loading error and recovers when the user retries', async () => {
    const user = userEvent.setup();
    let requestCount = 0;

    server.use(
      http.get(BROKERS_URL, () => {
        requestCount += 1;
        return requestCount === 1
          ? HttpResponse.json(
              {
                title: 'Service unavailable',
                status: 503,
                detail: 'The broker service is temporarily unavailable.',
                instance: '/v1/brokers',
                errors: [],
              },
              { status: 503 },
            )
          : HttpResponse.json([{ id: 'broker-1', name: 'IOL' }]);
      }),
    );

    renderWithQueryClient(<AddTransactionDialog open onClose={vi.fn()} onAdd={vi.fn()} />);

    const dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Unable to load brokers.');
    expect(within(dialog).getByRole('combobox', { name: 'Broker' })).toBeDisabled();

    await user.click(within(dialog).getByRole('button', { name: 'Retry brokers' }));

    expect(await within(dialog).findByText('Select a broker')).toBeInTheDocument();
    expect(within(dialog).getByRole('combobox', { name: 'Broker' })).toBeEnabled();
    expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument();
  });

  it('blocks empty and invalid numeric submissions with client-side validation', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn().mockResolvedValue(undefined);

    server.use(http.get(BROKERS_URL, () => HttpResponse.json([{ id: 'broker-1', name: 'IOL' }])));

    renderWithQueryClient(<AddTransactionDialog open onClose={vi.fn()} onAdd={onAdd} />);

    const dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    const submitButton = within(dialog).getByRole('button', { name: 'Add Transaction' });

    expect(await screen.findByText('Select a broker')).toBeInTheDocument();
    expect(submitButton).toBeDisabled();

    await selectOptionWithKeyboard(user, 'Broker', 'IOL');
    expect(submitButton).toBeDisabled();
    await selectOptionWithKeyboard(user, 'Transaction type', 'BUY');
    expect(submitButton).toBeEnabled();

    await user.click(submitButton);

    expect(await within(dialog).findByText('Ticker is required')).toBeInTheDocument();
    expect(within(dialog).getByText('Quantity must be a positive whole number')).toBeInTheDocument();
    expect(
      within(dialog).getByText('Subtotal must be positive with at most 12 digits and 2 decimals'),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('Date is required')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();

    await user.type(within(dialog).getByRole('textbox', { name: 'Ticker' }), 'SPY');
    await user.type(within(dialog).getByRole('textbox', { name: 'Quantity' }), '1.5');
    await user.type(within(dialog).getByRole('textbox', { name: 'Subtotal' }), '0');
    fireEvent.change(within(dialog).getByLabelText('Date'), { target: { value: '2026-01-15T12:00' } });
    await user.click(submitButton);

    expect(await within(dialog).findByText('Quantity must be a positive whole number')).toBeInTheDocument();
    expect(await within(dialog).findByText('Subtotal must be greater than zero')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('shows a pending state and prevents duplicate transaction submissions', async () => {
    const user = userEvent.setup();
    let resolveTransaction!: () => void;
    const transactionPending = new Promise<void>((resolve) => {
      resolveTransaction = resolve;
    });
    const onAdd = vi.fn().mockReturnValue(transactionPending);
    const onClose = vi.fn();

    server.use(http.get(BROKERS_URL, () => HttpResponse.json([{ id: 'broker-1', name: 'IOL' }])));

    renderWithQueryClient(<AddTransactionDialog open onClose={onClose} onAdd={onAdd} />);

    const dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    await screen.findByText('Select a broker');
    await selectOptionWithKeyboard(user, 'Broker', 'IOL');
    await selectOptionWithKeyboard(user, 'Transaction type', 'BUY');
    await user.type(within(dialog).getByRole('textbox', { name: 'Ticker' }), 'SPY');
    await user.type(within(dialog).getByRole('textbox', { name: 'Quantity' }), '2');
    await user.type(within(dialog).getByRole('textbox', { name: 'Subtotal' }), '100');
    fireEvent.change(within(dialog).getByLabelText('Date'), { target: { value: '2026-01-15T12:00' } });

    const submitButton = within(dialog).getByRole('button', { name: 'Add Transaction' });
    await user.click(submitButton);

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(within(dialog).getByRole('button', { name: 'Adding...' })).toBeDisabled();

    await user.click(within(dialog).getByRole('button', { name: 'Adding...' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      resolveTransaction();
      await transactionPending;
    });
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('shows a generic error and keeps the dialog open when submission rejects unexpectedly', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn().mockRejectedValue(new Error('Network connection lost'));
    const onClose = vi.fn();

    server.use(http.get(BROKERS_URL, () => HttpResponse.json([{ id: 'broker-1', name: 'IOL' }])));

    renderWithQueryClient(<AddTransactionDialog open onClose={onClose} onAdd={onAdd} />);

    const dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    await screen.findByText('Select a broker');
    await selectOptionWithKeyboard(user, 'Broker', 'IOL');
    await selectOptionWithKeyboard(user, 'Transaction type', 'BUY');
    await user.type(within(dialog).getByRole('textbox', { name: 'Ticker' }), 'SPY');
    await user.type(within(dialog).getByRole('textbox', { name: 'Quantity' }), '2');
    await user.type(within(dialog).getByRole('textbox', { name: 'Subtotal' }), '100');
    fireEvent.change(within(dialog).getByLabelText('Date'), { target: { value: '2026-01-15T12:00' } });
    await user.click(within(dialog).getByRole('button', { name: 'Add Transaction' }));

    expect(await within(dialog).findByText('Failed to add transaction')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add Cedear Transaction' })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('resets entered values after the transaction dialog is closed and reopened', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn().mockResolvedValue(undefined);

    server.use(http.get(BROKERS_URL, () => HttpResponse.json([{ id: 'broker-1', name: 'IOL' }])));

    renderWithQueryClient(<ResettableTransactionDialog onAdd={onAdd} />);

    let dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    await screen.findByText('Select a broker');
    await selectOptionWithKeyboard(user, 'Broker', 'IOL');
    await selectOptionWithKeyboard(user, 'Transaction type', 'BUY');
    await user.type(within(dialog).getByRole('textbox', { name: 'Ticker' }), 'SPY');
    await user.type(within(dialog).getByRole('textbox', { name: 'Quantity' }), '2');
    await user.type(within(dialog).getByRole('textbox', { name: 'Subtotal' }), '100');
    fireEvent.change(within(dialog).getByLabelText('Date'), { target: { value: '2026-01-15T12:00' } });
    await user.click(within(dialog).getByRole('button', { name: 'Add tax' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'Tax 1 name' }), 'Commission');
    await user.type(within(dialog).getByRole('textbox', { name: 'Tax 1 amount' }), '1.25');

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog', { name: 'Add Cedear Transaction' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open dialog' }));
    dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    expect(within(dialog).getByText('Select a broker')).toBeInTheDocument();
    expect(within(dialog).queryByRole('combobox', { name: 'Transaction type' })).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('textbox', { name: 'Ticker' })).not.toBeInTheDocument();

    await selectOptionWithKeyboard(user, 'Broker', 'IOL');
    await selectOptionWithKeyboard(user, 'Transaction type', 'BUY');
    expect(within(dialog).getByRole('textbox', { name: 'Ticker' })).toHaveValue('');
    expect(within(dialog).getByRole('textbox', { name: 'Quantity' })).toHaveValue('');
    expect(within(dialog).getByRole('textbox', { name: 'Subtotal' })).toHaveValue('');
    expect(within(dialog).getByLabelText('Date')).toHaveValue('');
    expect(within(dialog).queryByRole('textbox', { name: 'Tax 1 name' })).not.toBeInTheDocument();
  });

  it('removes the selected tax row and submits only the remaining taxes', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn().mockResolvedValue(undefined);

    server.use(http.get(BROKERS_URL, () => HttpResponse.json([{ id: 'broker-1', name: 'IOL' }])));

    renderWithQueryClient(<AddTransactionDialog open onClose={vi.fn()} onAdd={onAdd} />);

    const dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    await screen.findByText('Select a broker');
    await selectOptionWithKeyboard(user, 'Broker', 'IOL');
    await selectOptionWithKeyboard(user, 'Transaction type', 'BUY');
    await user.type(within(dialog).getByRole('textbox', { name: 'Ticker' }), 'SPY');
    await user.type(within(dialog).getByRole('textbox', { name: 'Quantity' }), '2');
    await user.type(within(dialog).getByRole('textbox', { name: 'Subtotal' }), '100');
    fireEvent.change(within(dialog).getByLabelText('Date'), { target: { value: '2026-01-15T12:00' } });

    await user.click(within(dialog).getByRole('button', { name: 'Add tax' }));
    await user.click(within(dialog).getByRole('button', { name: 'Add tax' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'Tax 1 name' }), 'Commission');
    await user.type(within(dialog).getByRole('textbox', { name: 'Tax 1 amount' }), '1.25');
    await user.type(within(dialog).getByRole('textbox', { name: 'Tax 2 name' }), 'Market fee');
    await user.type(within(dialog).getByRole('textbox', { name: 'Tax 2 amount' }), '2.50');

    await user.click(within(dialog).getByRole('button', { name: 'Remove tax 1' }));

    expect(within(dialog).getByRole('textbox', { name: 'Tax 1 name' })).toHaveValue('Market fee');
    expect(within(dialog).getByRole('textbox', { name: 'Tax 1 amount' })).toHaveValue('2.50');
    expect(within(dialog).queryByRole('textbox', { name: 'Tax 2 name' })).not.toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Add Transaction' }));

    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ taxes: [{ name: 'Market fee', amount: '2.50' }] }));
  });
});
