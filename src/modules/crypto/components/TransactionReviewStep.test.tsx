import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import type { FormState } from './addTransactionDialog.types';
import { TransactionReviewStep } from './TransactionReviewStep';

const form: FormState = {
  coingeckoId: 'bitcoin',
  coinmarketcapId: '1',
  cryptoSelection: 'btc',
  stablecoinCoingeckoId: 'tether',
  stablecoinCoinmarketcapId: '825',
  stablecoinSelection: 'usdt',
  quantity: '0.25',
  totalAmount: '1000',
  unitPrice: '4000',
  feeAssetSelection: 'btc',
  feeCoingeckoId: 'bitcoin',
  feeCoinmarketcapId: '1',
  feeAmount: '0.001',
  feeDeductedFromReceivedAmount: true,
  transactionType: 'buy',
  exchange: 'Binance',
  platformId: 'binance',
  date: '2026-05-01T10:00',
};

describe('TransactionReviewStep privacy mode', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: true }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  it('masks personal trade amounts but leaves unit price visible', () => {
    render(
      <TransactionReviewStep
        form={form}
        cryptoDescription="Bitcoin"
        stablecoinDescription="Tether"
        cryptoUnit="BTC"
        stablecoinUnit="USDT"
        feeAssetDescription="BTC"
        receivedAssetUnit="BTC"
        estimatedAmountReceived="0.249"
      />,
    );

    expect(screen.getByText('Unit Price')).toBeInTheDocument();
    expect(screen.getByText('4000 USDT / BTC')).toBeInTheDocument();
    expect(screen.getAllByText('Hidden')).toHaveLength(4);
    expect(screen.queryByText('0.25 BTC')).not.toBeInTheDocument();
    expect(screen.queryByText('1000 USDT')).not.toBeInTheDocument();
    expect(screen.queryByText('0.001 BTC')).not.toBeInTheDocument();
    expect(screen.queryByText('~0.249 BTC')).not.toBeInTheDocument();
  });
});
