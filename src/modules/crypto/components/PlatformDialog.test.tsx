import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/errors/ApiError';
import { PlatformDialog } from './PlatformDialog';

describe('PlatformDialog', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('creates a platform using the backend enum value for wallet types', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(<PlatformDialog open onClose={onClose} onSave={onSave} />);

    await user.type(screen.getByLabelText('Name'), 'Ledger');
    await user.click(screen.getByRole('combobox', { name: 'Type' }));
    await user.click(screen.getByRole('option', { name: 'HOT WALLET' }));
    await user.click(screen.getByRole('button', { name: 'Add Platform' }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({ name: 'Ledger', type: 'HOT_WALLET' });
      expect(onClose).toHaveBeenCalledOnce();
    });
  });

  it('disables platform fields while saving is pending', async () => {
    const user = userEvent.setup();
    let resolveSave!: () => void;
    const savePending = new Promise<void>((resolve) => {
      resolveSave = resolve;
    });
    const onSave = vi.fn().mockReturnValue(savePending);
    const onClose = vi.fn();

    render(<PlatformDialog open onClose={onClose} onSave={onSave} />);

    const nameInput = screen.getByLabelText('Name');
    const typeSelect = screen.getByRole('combobox', { name: 'Type' });
    await user.type(nameInput, 'Ledger');
    await user.click(typeSelect);
    await user.click(screen.getByRole('option', { name: 'CEX' }));
    await user.click(screen.getByRole('button', { name: 'Add Platform' }));

    expect(await screen.findByRole('button', { name: 'Adding...' })).toBeDisabled();
    expect(nameInput).toBeDisabled();
    expect(typeSelect).toBeDisabled();

    await user.type(nameInput, 'Trezor');
    await user.click(typeSelect);
    expect(nameInput).toHaveValue('Ledger');
    expect(screen.queryByRole('option', { name: 'DEX' })).not.toBeInTheDocument();

    await act(async () => {
      resolveSave();
      await savePending;
    });
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  });

  it('loads the existing platform and updates it with the edited values', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <PlatformDialog open onClose={onClose} onSave={onSave} platform={{ name: 'Ledger', type: 'COLD_WALLET' }} />,
    );

    expect(screen.getByLabelText('Name')).toHaveValue('Ledger');
    expect(screen.getByRole('combobox', { name: 'Type' })).toHaveTextContent('COLD WALLET');

    await user.clear(screen.getByLabelText('Name'));
    await user.type(screen.getByLabelText('Name'), 'Trezor');
    await user.click(screen.getByRole('combobox', { name: 'Type' }));
    await user.click(screen.getByRole('option', { name: 'HOT WALLET' }));
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({ name: 'Trezor', type: 'HOT_WALLET' });
      expect(onClose).toHaveBeenCalledOnce();
    });
  });

  it('closes without saving in mock mode', async () => {
    vi.stubEnv('MODE', 'mock');
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <PlatformDialog open onClose={onClose} onSave={onSave} platform={{ name: 'Ledger', type: 'COLD_WALLET' }} />,
    );

    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(onSave).not.toHaveBeenCalled();
      expect(onClose).toHaveBeenCalledOnce();
    });
  });

  it('keeps the dialog open and displays API errors when saving fails', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockRejectedValue(
      new ApiError('Conflict', {
        title: 'Conflict',
        status: 409,
        detail: "Platform with name 'BINANCE' already exists",
        instance: '/v1/platforms',
        errors: ["Platform with name 'BINANCE' already exists"],
      }),
    );
    const onClose = vi.fn();

    render(<PlatformDialog open onClose={onClose} onSave={onSave} />);

    await user.type(screen.getByLabelText('Name'), 'Binance');
    await user.click(screen.getByRole('combobox', { name: 'Type' }));
    await user.click(screen.getByRole('option', { name: 'CEX' }));
    await user.click(screen.getByRole('button', { name: 'Add Platform' }));

    expect(await screen.findByText('Conflict (409)')).toBeInTheDocument();
    expect(screen.getByText("Platform with name 'BINANCE' already exists")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
