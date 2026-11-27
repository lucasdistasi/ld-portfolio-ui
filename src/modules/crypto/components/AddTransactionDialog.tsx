import { useState } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface FormState {
  // Crypto IDs (populated from the exchange list, or entered manually for "Other")
  coingeckoId: string;
  coinmarketcapId: string;
  cryptoSelection: string;
  // Stablecoin IDs (populated from the stablecoin list, or entered manually for "Other")
  stablecoinCoingeckoId: string;
  stablecoinCoinmarketcapId: string;
  stablecoinSelection: string;
  // Trade
  quantity: string;
  totalAmount: string;
  unitPrice: string;
  feeAssetSelection: string;
  feeCoingeckoId: string;
  feeCoinmarketcapId: string;
  feeAmount: string;
  // Meta
  transactionType: string;
  exchange: string;
  date: string;
}

const EMPTY: FormState = {
  coingeckoId: '',
  coinmarketcapId: '',
  cryptoSelection: '',
  stablecoinCoingeckoId: '',
  stablecoinCoinmarketcapId: '',
  stablecoinSelection: '',
  quantity: '',
  totalAmount: '',
  unitPrice: '',
  feeAssetSelection: '',
  feeCoingeckoId: '',
  feeCoinmarketcapId: '',
  feeAmount: '',
  transactionType: '',
  exchange: '',
  date: '',
};

const STABLECOIN_OPTIONS = [
  { value: 'usdt', symbol: 'USDT', label: 'USDT — Tether', coingeckoId: 'tether', coinmarketcapId: '825' },
  { value: 'usdc', symbol: 'USDC', label: 'USDC — USD Coin', coingeckoId: 'usd-coin', coinmarketcapId: '3408' },
  { value: 'dai', symbol: 'DAI', label: 'DAI — Dai', coingeckoId: 'dai', coinmarketcapId: '4943' },
  {
    value: 'fdusd',
    symbol: 'FDUSD',
    label: 'FDUSD — First Digital USD',
    coingeckoId: 'first-digital-usd',
    coinmarketcapId: '26081',
  },
  { value: 'usde', symbol: 'USDe', label: 'USDe — Ethena USDe', coingeckoId: 'ethena-usde', coinmarketcapId: '29470' },
] as const;

interface CryptoOption {
  name: string;
  symbol: string;
  coingeckoId: string;
  coinmarketcapId: string;
}

interface FeeAssetOption {
  value: string;
  label: string;
  coingeckoId: string;
  coinmarketcapId: string;
}

function createFeeAssetOption(label: string, coingeckoId: string, coinmarketcapId: string): FeeAssetOption {
  return {
    value: `${coingeckoId}:${coinmarketcapId}`,
    label,
    coingeckoId,
    coinmarketcapId,
  };
}

function addUniqueFeeAssetOption(options: FeeAssetOption[], option: FeeAssetOption) {
  if (!option.coingeckoId || !option.coinmarketcapId || options.some(({ value }) => value === option.value)) {
    return;
  }

  options.push(option);
}

const MOCK_CRYPTOS: Record<string, CryptoOption> = {
  bitcoin: { name: 'Bitcoin', symbol: 'BTC', coingeckoId: 'bitcoin', coinmarketcapId: '1' },
  ethereum: { name: 'Ethereum', symbol: 'ETH', coingeckoId: 'ethereum', coinmarketcapId: '1027' },
  solana: { name: 'Solana', symbol: 'SOL', coingeckoId: 'solana', coinmarketcapId: '5426' },
  binancecoin: { name: 'BNB', symbol: 'BNB', coingeckoId: 'binancecoin', coinmarketcapId: '1839' },
  ripple: { name: 'XRP', symbol: 'XRP', coingeckoId: 'ripple', coinmarketcapId: '52' },
  cardano: { name: 'Cardano', symbol: 'ADA', coingeckoId: 'cardano', coinmarketcapId: '2010' },
  dogecoin: { name: 'Dogecoin', symbol: 'DOGE', coingeckoId: 'dogecoin', coinmarketcapId: '74' },
  chainlink: { name: 'Chainlink', symbol: 'LINK', coingeckoId: 'chainlink', coinmarketcapId: '1975' },
};

const MOCK_EXCHANGE_CRYPTOS: Record<string, readonly string[]> = {
  Binance: ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'dogecoin', 'chainlink'],
  Coinbase: ['bitcoin', 'ethereum', 'solana', 'ripple', 'cardano', 'dogecoin', 'chainlink'],
  Kraken: ['bitcoin', 'ethereum', 'solana', 'ripple', 'cardano', 'dogecoin', 'chainlink'],
  OKX: ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'cardano', 'dogecoin'],
  Bybit: ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'cardano', 'chainlink'],
  KuCoin: ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'dogecoin', 'chainlink'],
  'Gate.io': ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'cardano', 'dogecoin'],
  Bitfinex: ['bitcoin', 'ethereum', 'solana', 'ripple', 'cardano', 'chainlink'],
};

function FieldLabel({
  children,
  htmlFor,
  className = 'mb-1',
}: {
  children: React.ReactNode;
  htmlFor?: string;
  className?: string;
}) {
  return (
    <label htmlFor={htmlFor} className={`text-muted-foreground block text-xs ${className}`}>
      {children}
    </label>
  );
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">{children}</p>;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

function logPayloadPreview(form: FormState) {
  // eslint-disable-next-line no-console -- Requested temporary visibility into the future API payload.
  console.info('[AddTransactionDialog] Payload preview', {
    exchange: form.exchange,
    transactionType: form.transactionType,
    coingeckoId: form.coingeckoId,
    coinmarketcapId: form.coinmarketcapId,
    stablecoinCoingeckoId: form.stablecoinCoingeckoId,
    stablecoinCoinmarketcapId: form.stablecoinCoinmarketcapId,
    quantity: form.quantity,
    totalAmount: form.totalAmount,
    unitPrice: form.unitPrice,
    feeCoingeckoId: form.feeCoingeckoId,
    feeCoinmarketcapId: form.feeCoinmarketcapId,
    feeAmount: form.feeAmount,
    date: form.date,
  });
}

export function AddTransactionDialog({ open, onClose }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [bannerError, setBannerError] = useState<string | null>(null);

  const isBuy = form.transactionType === 'buy';
  const showTransactionFields = Boolean(
    form.exchange && (form.transactionType === 'buy' || form.transactionType === 'sell'),
  );
  const cryptoSectionTitle = isBuy ? 'Crypto Bought' : 'Crypto Sold';
  const stablecoinSectionTitle = isBuy ? 'Stablecoin Paid' : 'Stablecoin Received';
  const quantityInfo = isBuy ? 'Crypto quantity received' : 'Crypto quantity sold';
  const totalAmountInfo = isBuy ? 'Stablecoin amount paid' : 'Stablecoin amount obtained';
  const exchangeCryptos = (MOCK_EXCHANGE_CRYPTOS[form.exchange] ?? []).map((id) => MOCK_CRYPTOS[id]);
  const isManualCrypto = isBuy && form.cryptoSelection === 'other';
  const selectedStablecoin = STABLECOIN_OPTIONS.find(({ value }) => value === form.stablecoinSelection);
  const selectedCrypto = exchangeCryptos.find(({ coingeckoId }) => coingeckoId === form.cryptoSelection);
  const unitPriceUnit = selectedStablecoin
    ? `${selectedStablecoin.symbol} / ${selectedCrypto?.symbol ?? 'crypto'}`
    : null;
  const feeAssetOptions: FeeAssetOption[] = [];

  if (isManualCrypto) {
    addUniqueFeeAssetOption(
      feeAssetOptions,
      createFeeAssetOption(`Crypto bought (manual IDs) — ${form.coingeckoId}`, form.coingeckoId, form.coinmarketcapId),
    );
  }

  if (selectedCrypto) {
    addUniqueFeeAssetOption(
      feeAssetOptions,
      createFeeAssetOption(
        `${selectedCrypto.name} (${selectedCrypto.symbol})`,
        selectedCrypto.coingeckoId,
        selectedCrypto.coinmarketcapId,
      ),
    );
  }

  if (selectedStablecoin) {
    addUniqueFeeAssetOption(
      feeAssetOptions,
      createFeeAssetOption(
        selectedStablecoin.label,
        selectedStablecoin.coingeckoId,
        selectedStablecoin.coinmarketcapId,
      ),
    );
  } else if (form.stablecoinSelection === 'other' && form.stablecoinCoingeckoId && form.stablecoinCoinmarketcapId) {
    addUniqueFeeAssetOption(
      feeAssetOptions,
      createFeeAssetOption(
        `Stablecoin — ${form.stablecoinCoingeckoId}`,
        form.stablecoinCoingeckoId,
        form.stablecoinCoinmarketcapId,
      ),
    );
  }

  exchangeCryptos.forEach((crypto) => {
    addUniqueFeeAssetOption(
      feeAssetOptions,
      createFeeAssetOption(`${crypto.name} (${crypto.symbol})`, crypto.coingeckoId, crypto.coinmarketcapId),
    );
  });

  const clearError = (key: keyof FormState) => {
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    setBannerError(null);
  };

  const handleInputChange = (key: keyof FormState) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const isTransactionAssetId =
      key === 'coingeckoId' ||
      key === 'coinmarketcapId' ||
      key === 'stablecoinCoingeckoId' ||
      key === 'stablecoinCoinmarketcapId';
    const nextForm = {
      ...form,
      [key]: value,
      ...(isTransactionAssetId
        ? { feeAssetSelection: '', feeCoingeckoId: '', feeCoinmarketcapId: '', feeAmount: '' }
        : {}),
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    clearError(key);
  };

  const handleExchangeChange = (exchange: string) => {
    const nextForm = {
      ...form,
      exchange,
      cryptoSelection: '',
      coingeckoId: '',
      coinmarketcapId: '',
      feeAssetSelection: '',
      feeCoingeckoId: '',
      feeCoinmarketcapId: '',
      feeAmount: '',
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    setFieldErrors({});
    setBannerError(null);
  };

  const handleTransactionTypeChange = (transactionType: string) => {
    const nextForm = {
      ...form,
      transactionType,
      coingeckoId: '',
      coinmarketcapId: '',
      cryptoSelection: '',
      feeAssetSelection: '',
      feeCoingeckoId: '',
      feeCoinmarketcapId: '',
      feeAmount: '',
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    setFieldErrors({});
    setBannerError(null);
  };

  const handleStablecoinChange = (stablecoinSelection: string) => {
    const stablecoin = STABLECOIN_OPTIONS.find((option) => option.value === stablecoinSelection);
    const nextForm = {
      ...form,
      stablecoinSelection,
      stablecoinCoingeckoId: stablecoin?.coingeckoId ?? '',
      stablecoinCoinmarketcapId: stablecoin?.coinmarketcapId ?? '',
      feeAssetSelection: '',
      feeCoingeckoId: '',
      feeCoinmarketcapId: '',
      feeAmount: '',
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next.stablecoinSelection;
      delete next.stablecoinCoingeckoId;
      delete next.stablecoinCoinmarketcapId;
      return next;
    });
    setBannerError(null);
  };

  const handleFeeAssetChange = (feeAssetSelection: string) => {
    const feeAsset = feeAssetOptions.find((option) => option.value === feeAssetSelection);
    const nextForm = {
      ...form,
      feeAssetSelection,
      feeCoingeckoId: feeAsset?.coingeckoId ?? '',
      feeCoinmarketcapId: feeAsset?.coinmarketcapId ?? '',
      feeAmount: '',
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    clearError('feeAssetSelection');
  };

  const handleCryptoChange = (cryptoSelection: string) => {
    const crypto = exchangeCryptos.find((option) => option.coingeckoId === cryptoSelection);
    const nextForm = {
      ...form,
      cryptoSelection,
      coingeckoId: crypto?.coingeckoId ?? '',
      coinmarketcapId: crypto?.coinmarketcapId ?? '',
      feeAssetSelection: '',
      feeCoingeckoId: '',
      feeCoinmarketcapId: '',
      feeAmount: '',
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next.cryptoSelection;
      delete next.coingeckoId;
      delete next.coinmarketcapId;
      return next;
    });
    setBannerError(null);
  };

  const handleClose = () => {
    setForm(EMPTY);
    setFieldErrors({});
    setBannerError(null);
    onClose();
  };

  const handleSubmit = () => {
    // TODO: replace this mock submit with a real API call.
    logPayloadPreview(form);
    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && handleClose()}>
      <DialogContent className="flex max-h-[90dvh] max-w-lg flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>Add Transaction</DialogTitle>
        </DialogHeader>

        {bannerError && (
          <div className="mx-6 mt-4 flex shrink-0 items-start gap-2 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{bannerError}</span>
          </div>
        )}

        <div className="dialog-scrollbar min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-6 py-4">
          <div className="space-y-3">
            <GroupLabel>Exchange</GroupLabel>
            <Select value={form.exchange} onValueChange={handleExchangeChange}>
              <SelectTrigger aria-label="Exchange" className="bg-background border-border w-full">
                <SelectValue placeholder="Select exchange" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Binance">Binance</SelectItem>
                <SelectItem value="Coinbase">Coinbase</SelectItem>
                <SelectItem value="Kraken">Kraken</SelectItem>
                <SelectItem value="OKX">OKX</SelectItem>
                <SelectItem value="Bybit">Bybit</SelectItem>
                <SelectItem value="KuCoin">KuCoin</SelectItem>
                <SelectItem value="Gate.io">Gate.io</SelectItem>
                <SelectItem value="Bitfinex">Bitfinex</SelectItem>
              </SelectContent>
            </Select>
            {fieldErrors.exchange && <p className="mt-1 text-xs text-red-400">{fieldErrors.exchange}</p>}
          </div>

          {form.exchange && (
            <div className="space-y-3">
              <GroupLabel>Transaction Type</GroupLabel>
              <Select value={form.transactionType} onValueChange={handleTransactionTypeChange}>
                <SelectTrigger aria-label="Transaction type" className="bg-background border-border w-full">
                  <SelectValue placeholder="Buy / Sell" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buy">Buy</SelectItem>
                  <SelectItem value="sell">Sell</SelectItem>
                </SelectContent>
              </Select>
              {fieldErrors.transactionType && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.transactionType}</p>
              )}
            </div>
          )}

          {form.transactionType && (
            <div role="separator" aria-label="Transaction details" className="border-border border-t" />
          )}

          {showTransactionFields && (
            <>
              <div className="space-y-3">
                <GroupLabel>{cryptoSectionTitle}</GroupLabel>
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <FieldLabel htmlFor="crypto-selection">Crypto on {form.exchange}</FieldLabel>
                      <Select value={form.cryptoSelection} onValueChange={handleCryptoChange}>
                        <SelectTrigger
                          id="crypto-selection"
                          aria-label="Crypto on exchange"
                          aria-invalid={!!fieldErrors.cryptoSelection}
                          className={`bg-background border-border w-full ${
                            fieldErrors.cryptoSelection ? 'border-red-500 focus-visible:ring-red-500' : ''
                          }`}
                        >
                          <SelectValue placeholder="Select a crypto" />
                        </SelectTrigger>
                        <SelectContent>
                          {exchangeCryptos.map((crypto) => (
                            <SelectItem key={crypto.coingeckoId} value={crypto.coingeckoId}>
                              {crypto.name} ({crypto.symbol})
                            </SelectItem>
                          ))}
                          {isBuy && <SelectItem value="other">Other — enter IDs manually</SelectItem>}
                        </SelectContent>
                      </Select>
                      {fieldErrors.cryptoSelection && (
                        <p className="mt-1 text-xs text-red-400">{fieldErrors.cryptoSelection}</p>
                      )}
                    </div>
                  </div>

                  {isManualCrypto && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <FieldLabel htmlFor="crypto-coingecko-id">CoinGecko ID</FieldLabel>
                        <Input
                          id="crypto-coingecko-id"
                          placeholder="e.g. bitcoin"
                          value={form.coingeckoId}
                          onChange={handleInputChange('coingeckoId')}
                          aria-invalid={!!fieldErrors.coingeckoId}
                          className={`bg-background border-border ${
                            fieldErrors.coingeckoId ? 'border-red-500 focus-visible:ring-red-500' : ''
                          }`}
                        />
                        {fieldErrors.coingeckoId && (
                          <p className="mt-1 text-xs text-red-400">{fieldErrors.coingeckoId}</p>
                        )}
                      </div>
                      <div>
                        <FieldLabel htmlFor="crypto-coinmarketcap-id">CoinMarketCap ID</FieldLabel>
                        <Input
                          id="crypto-coinmarketcap-id"
                          placeholder="e.g. 1"
                          value={form.coinmarketcapId}
                          onChange={handleInputChange('coinmarketcapId')}
                          aria-invalid={!!fieldErrors.coinmarketcapId}
                          className={`bg-background border-border ${
                            fieldErrors.coinmarketcapId ? 'border-red-500 focus-visible:ring-red-500' : ''
                          }`}
                        />
                        {fieldErrors.coinmarketcapId && (
                          <p className="mt-1 text-xs text-red-400">{fieldErrors.coinmarketcapId}</p>
                        )}
                      </div>
                    </div>
                  )}
                </>

                <div>
                  <div className="mb-1 flex items-center gap-1">
                    <FieldLabel htmlFor="crypto-quantity" className="mb-0">
                      Quantity
                    </FieldLabel>
                    <span
                      className="text-muted-foreground inline-flex"
                      aria-label={quantityInfo}
                      role="img"
                      title={quantityInfo}
                    >
                      <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <Input
                    id="crypto-quantity"
                    placeholder="0.00"
                    type="number"
                    min="0"
                    value={form.quantity}
                    onChange={handleInputChange('quantity')}
                    aria-invalid={!!fieldErrors.quantity}
                    className={`bg-background border-border ${
                      fieldErrors.quantity ? 'border-red-500 focus-visible:ring-red-500' : ''
                    }`}
                  />
                  {fieldErrors.quantity && <p className="mt-1 text-xs text-red-400">{fieldErrors.quantity}</p>}
                </div>

                <div>
                  <FieldLabel htmlFor="unit-price">
                    Unit Price
                    {unitPriceUnit && <span className="ml-1 font-normal">({unitPriceUnit})</span>}
                  </FieldLabel>
                  <Input
                    id="unit-price"
                    type="number"
                    min="0"
                    step="any"
                    value={form.unitPrice}
                    onChange={handleInputChange('unitPrice')}
                    placeholder="e.g. 1639.00"
                    aria-describedby="unit-price-hint"
                    className="bg-background border-border"
                  />
                  <p id="unit-price-hint" className="text-muted-foreground mt-1 text-xs">
                    Enter the price per crypto unit shown by the exchange.
                  </p>
                </div>
              </div>

              <div className="border-border border-t" />

              <div className="space-y-3">
                <GroupLabel>{stablecoinSectionTitle}</GroupLabel>
                <div>
                  <FieldLabel htmlFor="stablecoin-selection">Stablecoin</FieldLabel>
                  <Select value={form.stablecoinSelection} onValueChange={handleStablecoinChange}>
                    <SelectTrigger
                      id="stablecoin-selection"
                      aria-label={stablecoinSectionTitle}
                      aria-invalid={!!fieldErrors.stablecoinSelection}
                      className={`bg-background border-border w-full ${
                        fieldErrors.stablecoinSelection ? 'border-red-500 focus-visible:ring-red-500' : ''
                      }`}
                    >
                      <SelectValue placeholder="Select a stablecoin" />
                    </SelectTrigger>
                    <SelectContent>
                      {STABLECOIN_OPTIONS.map((stablecoin) => (
                        <SelectItem key={stablecoin.value} value={stablecoin.value}>
                          {stablecoin.label}
                        </SelectItem>
                      ))}
                      <SelectItem value="other">Other — enter IDs manually</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldErrors.stablecoinSelection && (
                    <p className="mt-1 text-xs text-red-400">{fieldErrors.stablecoinSelection}</p>
                  )}
                </div>

                {form.stablecoinSelection === 'other' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel htmlFor="stablecoin-coingecko-id">CoinGecko ID</FieldLabel>
                      <Input
                        id="stablecoin-coingecko-id"
                        placeholder="e.g. tether"
                        value={form.stablecoinCoingeckoId}
                        onChange={handleInputChange('stablecoinCoingeckoId')}
                        aria-invalid={!!fieldErrors.stablecoinCoingeckoId}
                        className={`bg-background border-border ${
                          fieldErrors.stablecoinCoingeckoId ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      />
                      {fieldErrors.stablecoinCoingeckoId && (
                        <p className="mt-1 text-xs text-red-400">{fieldErrors.stablecoinCoingeckoId}</p>
                      )}
                    </div>
                    <div>
                      <FieldLabel htmlFor="stablecoin-coinmarketcap-id">CoinMarketCap ID</FieldLabel>
                      <Input
                        id="stablecoin-coinmarketcap-id"
                        placeholder="e.g. 825"
                        value={form.stablecoinCoinmarketcapId}
                        onChange={handleInputChange('stablecoinCoinmarketcapId')}
                        aria-invalid={!!fieldErrors.stablecoinCoinmarketcapId}
                        className={`bg-background border-border ${
                          fieldErrors.stablecoinCoinmarketcapId ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      />
                      {fieldErrors.stablecoinCoinmarketcapId && (
                        <p className="mt-1 text-xs text-red-400">{fieldErrors.stablecoinCoinmarketcapId}</p>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-1 flex items-center gap-1">
                    <FieldLabel htmlFor="stablecoin-total-amount" className="mb-0">
                      Total Amount
                    </FieldLabel>
                    <span
                      className="text-muted-foreground inline-flex"
                      aria-label={totalAmountInfo}
                      role="img"
                      title={totalAmountInfo}
                    >
                      <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <Input
                    id="stablecoin-total-amount"
                    placeholder="0.00"
                    type="number"
                    min="0"
                    value={form.totalAmount}
                    onChange={handleInputChange('totalAmount')}
                    aria-invalid={!!fieldErrors.totalAmount}
                    className={`bg-background border-border ${
                      fieldErrors.totalAmount ? 'border-red-500 focus-visible:ring-red-500' : ''
                    }`}
                  />
                  {fieldErrors.totalAmount && <p className="mt-1 text-xs text-red-400">{fieldErrors.totalAmount}</p>}
                </div>
              </div>

              <div className="border-border border-t" />

              <div className="space-y-3">
                <GroupLabel>Fee</GroupLabel>
                <p className="text-muted-foreground text-xs">Leave the fee blank if there was no fee.</p>
                <div>
                  <FieldLabel htmlFor="fee-asset-selection">Fee Currency</FieldLabel>
                  <Select value={form.feeAssetSelection} onValueChange={handleFeeAssetChange}>
                    <SelectTrigger
                      id="fee-asset-selection"
                      aria-label="Fee currency"
                      className="bg-background border-border w-full"
                    >
                      <SelectValue placeholder="Select a fee currency" />
                    </SelectTrigger>
                    <SelectContent>
                      {feeAssetOptions.map((asset) => (
                        <SelectItem key={asset.value} value={asset.value}>
                          {asset.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-muted-foreground mt-1 text-xs">
                    Includes exchange assets and assets selected for this transaction.
                  </p>
                </div>
                <div>
                  <FieldLabel htmlFor="fee-amount">Fee Amount</FieldLabel>
                  <Input
                    id="fee-amount"
                    placeholder="0.00"
                    type="number"
                    min="0"
                    step="any"
                    value={form.feeAmount}
                    onChange={handleInputChange('feeAmount')}
                    disabled={!form.feeAssetSelection}
                  />
                </div>
              </div>

              <div className="border-border border-t" />

              <div className="space-y-3">
                <GroupLabel>Details</GroupLabel>
                <div>
                  <FieldLabel htmlFor="transaction-date">Date &amp; Time</FieldLabel>
                  <Input
                    id="transaction-date"
                    type="datetime-local"
                    value={form.date}
                    onChange={handleInputChange('date')}
                    aria-invalid={!!fieldErrors.date}
                    className={`bg-background border-border ${
                      fieldErrors.date ? 'border-red-500 focus-visible:ring-red-500' : ''
                    }`}
                  />
                  {fieldErrors.date && <p className="mt-1 text-xs text-red-400">{fieldErrors.date}</p>}
                </div>
              </div>
            </>
          )}

          <DialogFooter className="gap-2 p-0">
            <Button variant="ghost" className="text-muted-foreground hover:bg-accent" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              className="bg-blue-600 text-white hover:bg-blue-700"
              onClick={handleSubmit}
              disabled={!showTransactionFields}
            >
              Add Transaction
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
