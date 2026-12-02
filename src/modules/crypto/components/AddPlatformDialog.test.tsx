import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/errors/ApiError';
import { AddPlatformDialog } from './AddPlatformDialog';

describe('AddPlatformDialog', () => {
  it('submits the backend enum value for wallet platform types', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(<AddPlatformDialog open onClose={onClose} onAdd={onAdd} />);

    await user.type(screen.getByLabelText('Name'), 'Ledger');
    await user.click(screen.getByRole('combobox', { name: 'Type' }));
    await user.click(screen.getByRole('option', { name: 'HOT WALLET' }));
    await user.click(screen.getByRole('button', { name: 'Add Platform' }));

    await waitFor(() => {
      expect(onAdd).toHaveBeenCalledWith({ name: 'Ledger', type: 'HOT_WALLET' });
      expect(onClose).toHaveBeenCalledOnce();
    });
  });

  it('keeps the dialog open and displays API errors when saving fails', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn().mockRejectedValue(
      new ApiError('Conflict', {
        title: 'Conflict',
        status: 409,
        detail: "Platform with name 'BINANCE' already exists",
        instance: '/v1/platforms',
        errors: ["Platform with name 'BINANCE' already exists"],
      }),
    );
    const onClose = vi.fn();

    render(<AddPlatformDialog open onClose={onClose} onAdd={onAdd} />);

    await user.type(screen.getByLabelText('Name'), 'Binance');
    await user.click(screen.getByRole('combobox', { name: 'Type' }));
    await user.click(screen.getByRole('option', { name: 'CEX' }));
    await user.click(screen.getByRole('button', { name: 'Add Platform' }));

    expect(await screen.findByText('Conflict (409)')).toBeInTheDocument();
    expect(screen.getByText("Platform with name 'BINANCE' already exists")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
