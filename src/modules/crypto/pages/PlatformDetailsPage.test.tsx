import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PlatformDetailsPage } from './PlatformDetailsPage';

const PLATFORM_ID = '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60';

const renderPlatformDetailsPage = () =>
  render(
    <MemoryRouter initialEntries={[`/cryptos/platforms/${PLATFORM_ID}`]}>
      <Routes>
        <Route path="/cryptos/platforms/:id" element={<PlatformDetailsPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('PlatformDetailsPage', () => {
  it('shows the mocked platform name instead of its ID', () => {
    renderPlatformDetailsPage();

    expect(screen.getByRole('heading', { name: 'Binance' })).toBeInTheDocument();
    expect(screen.queryByText(PLATFORM_ID)).not.toBeInTheDocument();
  });

  it('closes the edit dialog without changing mock quantities or totals', async () => {
    const user = userEvent.setup();
    renderPlatformDetailsPage();

    const bitcoinRow = screen.getByText('Bitcoin').closest('tr');
    expect(bitcoinRow).not.toBeNull();
    await user.click(within(bitcoinRow!).getByRole('button', { name: 'Edit' }));

    expect(screen.getByRole('heading', { name: 'Edit Bitcoin' })).toBeInTheDocument();
    const platformField = screen.getByLabelText('Platform');
    const quantityField = screen.getByLabelText('Quantity');
    expect(platformField).toHaveValue('Binance');
    expect(platformField).toHaveAttribute('readonly');
    expect(quantityField).toHaveValue(0.2917);

    await user.clear(quantityField);
    await user.type(quantityField, '0.5');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('0.2917')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$18,202.40')).toBeInTheDocument();
    expect(screen.getByText('$47,676.40')).toBeInTheDocument();
  });

  it('validates a mock transfer and closes without changing the holdings', async () => {
    const user = userEvent.setup();
    renderPlatformDetailsPage();

    const bitcoinRow = screen.getByText('Bitcoin').closest('tr');
    expect(bitcoinRow).not.toBeNull();
    await user.click(within(bitcoinRow!).getByRole('button', { name: 'Transfer' }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Transfer Bitcoin' })).toBeInTheDocument();
    expect(within(dialog).queryByLabelText('Crypto')).not.toBeInTheDocument();
    expect(within(dialog).getByLabelText('From platform')).toHaveValue('Binance');
    expect(within(dialog).getByLabelText('From platform')).toHaveAttribute('readonly');
    expect(within(dialog).getByRole('separator')).toBeInTheDocument();

    const quantityField = within(dialog).getByLabelText('Quantity to transfer');
    const feeField = within(dialog).getByLabelText('Network fee amount');
    const feeCrypto = within(dialog).getByRole('combobox', { name: 'Network fee crypto' });
    const transferButton = within(dialog).getByRole('button', { name: 'Transfer' });
    const fullQuantityCheckbox = within(dialog).getByRole('checkbox', { name: 'Send full quantity' });
    expect(quantityField).toHaveValue(null);
    expect(feeField).toHaveValue(null);
    expect(feeCrypto).toHaveTextContent('BTC — Bitcoin');
    expect(fullQuantityCheckbox).not.toBeChecked();
    expect(
      within(dialog).getByRole('img', {
        name: 'If checked, the receiver gets the full quantity entered and the network fee is added on top. If unchecked, the receiver gets the entered quantity minus the network fee.',
      }),
    ).toHaveAttribute(
      'title',
      'If checked, the receiver gets the full quantity entered and the network fee is added on top. If unchecked, the receiver gets the entered quantity minus the network fee.',
    );
    expect(transferButton).toBeDisabled();

    await user.click(feeCrypto);
    expect(await screen.findByRole('option', { name: 'ETH — Ethereum' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'SOL — Solana' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'BNB — BNB' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'DOGE — Dogecoin' })).toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: 'ETH — Ethereum' }));
    expect(feeCrypto).toHaveTextContent('ETH — Ethereum');

    await user.click(fullQuantityCheckbox);
    expect(fullQuantityCheckbox).toBeChecked();

    await user.click(within(dialog).getByRole('combobox', { name: 'To platform' }));
    expect(await screen.findByRole('option', { name: 'Coinbase' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Uniswap' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'MetaMask' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Ledger' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Binance' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: 'Coinbase' }));

    await user.click(within(dialog).getByRole('button', { name: 'Max' }));
    expect(quantityField).toHaveValue(0.2917);

    await user.clear(quantityField);
    await user.type(quantityField, '0.5');
    await user.type(feeField, '0');
    expect(transferButton).toBeDisabled();

    await user.clear(quantityField);
    await user.type(quantityField, '0.25');
    expect(transferButton).toBeEnabled();
    await user.click(transferButton);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('0.2917')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$18,202.40')).toBeInTheDocument();
    expect(screen.getByText('$47,676.40')).toBeInTheDocument();

    const ethereumRow = screen.getByText('Ethereum').closest('tr');
    expect(ethereumRow).not.toBeNull();
    await user.click(within(ethereumRow!).getByRole('button', { name: 'Transfer' }));
    expect(screen.getByRole('combobox', { name: 'Network fee crypto' })).toHaveTextContent('ETH — Ethereum');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
  });
});
