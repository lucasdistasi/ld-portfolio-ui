import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { selectOptionWithKeyboard } from '@/test/selectOptionWithKeyboard';
import { server } from '@/test/server';
import { AddTransactionDialog } from './AddTransactionDialog';

const BROKERS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/brokers`;

describe('AddTransactionDialog', () => {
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
});
