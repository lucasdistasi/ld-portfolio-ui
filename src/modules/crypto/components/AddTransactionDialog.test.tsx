import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cryptoHandlers } from '@/modules/mocks/handlers/crypto';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { selectOptionWithKeyboard } from '@/test/selectOptionWithKeyboard';
import { AddTransactionDialog } from './AddTransactionDialog';

beforeEach(() => {
  server.use(...cryptoHandlers);
});

async function startTradeStep(user: ReturnType<typeof userEvent.setup>, transactionType: 'Buy' | 'Sell') {
  const dialog = screen.getByRole('dialog', { name: 'Add Transaction' });
  const platformSelect = within(dialog).getByRole('combobox', { name: 'Platform' });
  platformSelect.focus();
  await user.keyboard('{ArrowDown}');
  await screen.findByRole('option', { name: 'Binance' });
  await user.keyboard('Binance{Enter}');
  await selectOptionWithKeyboard(user, 'Transaction type', transactionType);
  await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Continue' })).not.toBeDisabled());
  await user.click(within(dialog).getByRole('button', { name: 'Continue' }));
  return dialog;
}

async function fillTradeAmounts(
  user: ReturnType<typeof userEvent.setup>,
  dialog: HTMLElement,
  values: { quantity: string; totalAmount: string; unitPrice: string },
) {
  await user.type(within(dialog).getByRole('spinbutton', { name: 'Executed Quantity' }), values.quantity);
  await user.type(within(dialog).getByRole('spinbutton', { name: /Total Amount/ }), values.totalAmount);
  await user.type(within(dialog).getByRole('spinbutton', { name: /Unit Price/ }), values.unitPrice);
}

function setTransactionDate(dialog: HTMLElement, value = '2026-07-20T14:30') {
  fireEvent.change(within(dialog).getByLabelText('Date & Time'), { target: { value } });
}

describe('AddTransactionDialog', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates each step and requires operation details before continuing', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const payloadPreview = vi.spyOn(console, 'info').mockImplementation(() => {});

    renderWithQueryClient(<AddTransactionDialog open onClose={onClose} />);

    const dialog = screen.getByRole('dialog', { name: 'Add Transaction' });
    const continueButton = within(dialog).getByRole('button', { name: 'Continue' });

    await user.click(continueButton);
    expect(within(dialog).getByText('Select a platform.')).toBeInTheDocument();
    expect(within(dialog).getByText('Select a transaction type.')).toBeInTheDocument();
    expect(within(dialog).getByRole('combobox', { name: 'Transaction type' })).toBeInTheDocument();
    expect(within(dialog).getByRole('progressbar', { name: 'Transaction progress' })).toHaveAttribute(
      'aria-valuenow',
      '1',
    );

    await selectOptionWithKeyboard(user, 'Transaction type', 'Buy');
    await user.click(continueButton);
    expect(within(dialog).getByText('Select a platform.')).toBeInTheDocument();

    const platformSelect = within(dialog).getByRole('combobox', { name: 'Platform' });
    platformSelect.focus();
    await user.keyboard('{ArrowDown}');
    await screen.findByRole('option', { name: 'Binance' });
    await user.keyboard('Binance{Enter}');
    await waitFor(() => expect(continueButton).not.toBeDisabled());
    await user.click(continueButton);
    expect(within(dialog).getByRole('progressbar', { name: 'Transaction progress' })).toHaveAttribute(
      'aria-valuenow',
      '2',
    );
    expect(within(dialog).queryByRole('combobox', { name: 'Platform' })).not.toBeInTheDocument();

    await user.click(continueButton);
    expect(within(dialog).getByText('Select a crypto.')).toBeInTheDocument();
    expect(within(dialog).getByText('Select a stablecoin.')).toBeInTheDocument();
    expect(within(dialog).getByText('Enter a quantity greater than 0.')).toBeInTheDocument();
    expect(within(dialog).getByText('Enter a total amount greater than 0.')).toBeInTheDocument();
    expect(within(dialog).getByText('Enter a unit price greater than 0.')).toBeInTheDocument();

    await selectOptionWithKeyboard(user, 'Crypto on exchange', 'Ethereum (ETH)');
    await selectOptionWithKeyboard(user, 'Stablecoin Paid', 'USDT — Tether');
    await fillTradeAmounts(user, dialog, { quantity: '0.0158', totalAmount: '25.89', unitPrice: '1639' });
    await user.click(continueButton);

    expect(within(dialog).getByRole('progressbar', { name: 'Transaction progress' })).toHaveAttribute(
      'aria-valuenow',
      '3',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));
    expect(within(dialog).getByText('Select a date and time.')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    const dateInput = within(dialog).getByLabelText('Date & Time');
    expect(dateInput).toHaveAttribute('max');
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const futureLocalDateTime = new Date(futureDate.getTime() - futureDate.getTimezoneOffset() * 60_000);
    fireEvent.change(dateInput, { target: { value: futureLocalDateTime.toISOString().slice(0, 16) } });
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));
    expect(within(dialog).getByText('Date and time cannot be in the future.')).toBeInTheDocument();

    setTransactionDate(dialog);
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));
    expect(within(dialog).getByRole('progressbar', { name: 'Transaction progress' })).toHaveAttribute(
      'aria-valuenow',
      '4',
    );
    expect(within(dialog).getByText('~0.0158 ETH')).toBeInTheDocument();
    expect(within(dialog).getByText('The final amount may vary slightly.')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Add Transaction' }));

    expect(payloadPreview).toHaveBeenLastCalledWith(
      '[AddTransactionDialog] Payload preview',
      expect.objectContaining({
        exchange: 'Binance',
        side: 'BUY',
        baseAsset: { coingeckoId: 'ethereum', coinmarketcapId: '1027' },
        quoteAsset: { coingeckoId: 'tether', coinmarketcapId: '825' },
        baseQuantity: '0.0158',
        quoteAmount: '25.89',
        unitPrice: '1639',
        fee: null,
      }),
    );
    expect(onClose).toHaveBeenCalledOnce();
    expect(
      within(dialog).queryByText('CoinGecko ID and CoinMarketCap ID do not match the same crypto.'),
    ).not.toBeInTheDocument();
  });

  it('shows CoinGecko logos in trade options and selected values, but not for Other', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<AddTransactionDialog open onClose={vi.fn()} />);

    const dialog = await startTradeStep(user, 'Buy');
    const cryptoSelect = within(dialog).getByRole('combobox', { name: 'Crypto on exchange' });
    const cryptoImageUrl = 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400';

    cryptoSelect.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Bitcoin (BTC)' }).querySelector('img')).toHaveAttribute(
      'src',
      cryptoImageUrl,
    );
    await user.keyboard('Bitcoin (BTC){Enter}');
    expect(cryptoSelect.querySelector('img')).toHaveAttribute('src', cryptoImageUrl);

    const stablecoinSelect = within(dialog).getByRole('combobox', { name: 'Stablecoin Paid' });
    const stablecoinImageUrl = 'https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661';

    stablecoinSelect.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'USDT — Tether' }).querySelector('img')).toHaveAttribute(
      'src',
      stablecoinImageUrl,
    );
    await user.keyboard('USDT — Tether{Enter}');
    expect(stablecoinSelect.querySelector('img')).toHaveAttribute('src', stablecoinImageUrl);

    await selectOptionWithKeyboard(user, 'Crypto on exchange', 'Other — enter IDs manually');
    await selectOptionWithKeyboard(user, 'Stablecoin Paid', 'Other — enter IDs manually');
    expect(cryptoSelect.querySelector('img')).toBeNull();
    expect(stablecoinSelect.querySelector('img')).toBeNull();
  });

  it('offers manually entered bought crypto as the fee currency after both IDs are provided', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const payloadPreview = vi.spyOn(console, 'info').mockImplementation(() => {});

    renderWithQueryClient(<AddTransactionDialog open onClose={onClose} />);

    const dialog = await startTradeStep(user, 'Buy');
    await selectOptionWithKeyboard(user, 'Crypto on exchange', 'Other — enter IDs manually');
    await user.type(within(dialog).getByPlaceholderText('e.g. bitcoin'), 'custom-crypto');
    await user.type(within(dialog).getByPlaceholderText('e.g. 1'), '999');
    await selectOptionWithKeyboard(user, 'Stablecoin Paid', 'Other — enter IDs manually');
    await user.type(within(dialog).getByPlaceholderText('e.g. tether'), 'custom-stablecoin');
    await user.type(within(dialog).getByPlaceholderText('e.g. 825'), '12345');
    await fillTradeAmounts(user, dialog, { quantity: '0.5', totalAmount: '100', unitPrice: '200' });
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));

    await selectOptionWithKeyboard(user, 'Fee currency', 'Crypto bought (manual IDs) — custom-crypto');
    expect(payloadPreview).toHaveBeenLastCalledWith(
      '[AddTransactionDialog] Payload preview',
      expect.objectContaining({
        fee: {
          amount: '',
          asset: { coingeckoId: 'custom-crypto', coinmarketcapId: '999' },
          deductedFromReceivedAmount: false,
        },
      }),
    );

    await user.type(within(dialog).getByRole('spinbutton', { name: 'Fee Amount' }), '0.001');
    const feeDeductedCheckbox = within(dialog).getByRole('checkbox', {
      name: 'Fee was deducted from the amount received',
    });
    expect(feeDeductedCheckbox).not.toBeChecked();
    await user.click(feeDeductedCheckbox);
    await user.click(within(dialog).getByRole('button', { name: 'Back' }));
    expect(within(dialog).getByPlaceholderText('e.g. bitcoin')).toHaveValue('custom-crypto');
    expect(within(dialog).getByRole('spinbutton', { name: 'Executed Quantity' })).toHaveValue(0.5);

    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));
    expect(within(dialog).getByRole('combobox', { name: 'Fee currency' })).toHaveTextContent(
      'Crypto bought (manual IDs) — custom-crypto',
    );
    expect(within(dialog).getByRole('spinbutton', { name: 'Fee Amount' })).toHaveValue(0.001);
    expect(within(dialog).getByRole('checkbox', { name: 'Fee was deducted from the amount received' })).toBeChecked();

    setTransactionDate(dialog);
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));
    expect(within(dialog).getByText('~0.499 custom-crypto')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Add Transaction' }));
    expect(payloadPreview).toHaveBeenLastCalledWith(
      '[AddTransactionDialog] Payload preview',
      expect.objectContaining({
        baseAsset: { coingeckoId: 'custom-crypto', coinmarketcapId: '999' },
        quoteAsset: { coingeckoId: 'custom-stablecoin', coinmarketcapId: '12345' },
        baseQuantity: '0.5',
        quoteAmount: '100',
        unitPrice: '200',
        fee: {
          amount: '0.001',
          asset: { coingeckoId: 'custom-crypto', coinmarketcapId: '999' },
          deductedFromReceivedAmount: true,
        },
      }),
    );
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('supports selling an exchange crypto and paying fees in the received stablecoin', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const payloadPreview = vi.spyOn(console, 'info').mockImplementation(() => {});

    renderWithQueryClient(<AddTransactionDialog open onClose={onClose} />);

    const dialog = await startTradeStep(user, 'Sell');
    await selectOptionWithKeyboard(user, 'Crypto on exchange', 'Bitcoin (BTC)');
    await selectOptionWithKeyboard(user, 'Stablecoin Received', 'USDC — USD Coin');
    await fillTradeAmounts(user, dialog, { quantity: '0.5', totalAmount: '1000', unitPrice: '2000' });
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));

    await selectOptionWithKeyboard(user, 'Fee currency', 'USDC — USD Coin');
    await user.type(within(dialog).getByRole('spinbutton', { name: 'Fee Amount' }), '0.5');
    await user.click(within(dialog).getByRole('checkbox', { name: 'Fee was deducted from the amount received' }));
    setTransactionDate(dialog);
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));
    expect(within(dialog).getByText('~999.5 USDC')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Add Transaction' }));

    expect(payloadPreview).toHaveBeenLastCalledWith(
      '[AddTransactionDialog] Payload preview',
      expect.objectContaining({
        side: 'SELL',
        baseAsset: { coingeckoId: 'bitcoin', coinmarketcapId: '1' },
        quoteAsset: { coingeckoId: 'usd-coin', coinmarketcapId: '3408' },
        baseQuantity: '0.5',
        quoteAmount: '1000',
        unitPrice: '2000',
        fee: {
          amount: '0.5',
          asset: { coingeckoId: 'usd-coin', coinmarketcapId: '3408' },
          deductedFromReceivedAmount: true,
        },
      }),
    );
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows all returned fee assets with images and lets the user clear an optional fee', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithQueryClient(<AddTransactionDialog open onClose={onClose} />);

    const dialog = await startTradeStep(user, 'Buy');
    await selectOptionWithKeyboard(user, 'Crypto on exchange', 'Ethereum (ETH)');
    await selectOptionWithKeyboard(user, 'Stablecoin Paid', 'USDT — Tether');
    await fillTradeAmounts(user, dialog, { quantity: '0.5', totalAmount: '100', unitPrice: '200' });
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));

    const feeSelect = within(dialog).getByRole('combobox', { name: 'Fee currency' });
    feeSelect.focus();
    await user.keyboard('{ArrowDown}');

    const bitcoinOption = await screen.findByRole('option', { name: 'Bitcoin (BTC)' });
    const bitcoinImageUrl = 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400';
    expect(bitcoinOption.querySelector('img')).toHaveAttribute('src', bitcoinImageUrl);
    expect(screen.getByRole('option', { name: 'USDC — USD Coin' }).querySelector('img')).toHaveAttribute(
      'src',
      'https://coin-images.coingecko.com/coins/images/6319/large/USDC.png?1769615602',
    );

    await user.keyboard('Bitcoin (BTC){Enter}');
    expect(feeSelect.querySelector('img')).toHaveAttribute('src', bitcoinImageUrl);
    await user.type(within(dialog).getByRole('spinbutton', { name: 'Fee Amount' }), '0.01');
    await selectOptionWithKeyboard(user, 'Fee currency', 'No fee');

    expect(feeSelect).toHaveTextContent('No fee (optional)');
    expect(feeSelect.querySelector('img')).toBeNull();
    expect(within(dialog).getByRole('spinbutton', { name: 'Fee Amount' })).toBeDisabled();
    expect(within(dialog).getByRole('spinbutton', { name: 'Fee Amount' })).toHaveValue(null);

    setTransactionDate(dialog);
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));
    expect(within(dialog).getByText('~0.5 ETH')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Add Transaction' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
