import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/shadcn/components/ui/select';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface FormState {
  // IDs
  coingeckoId: string;
  coinmarketcapId: string;
  // Trade
  quantity: string;
  unitPrice: string;
  currency: string;
  // Fee
  feeCoinGeckoId: string;
  feeQuantity: string;
  // Meta
  transactionType: string;
  exchange: string;
  date: string;
}

const EMPTY: FormState = {
  coingeckoId: '',
  coinmarketcapId: '',
  quantity: '',
  unitPrice: '',
  currency: '',
  feeCoinGeckoId: '',
  feeQuantity: '',
  transactionType: '',
  exchange: '',
  date: '',
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-muted-foreground mb-1">{children}</p>;
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      {children}
    </p>
  );
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

export function AddTransactionDialog({ open, onClose }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [bannerError, setBannerError] = useState<string | null>(null);

  const set = (key: keyof FormState) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleInputChange =
    (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleClose = () => {
    setForm(EMPTY);
    setFieldErrors({});
    setBannerError(null);
    onClose();
  };

  const handleSubmit = () => {
    // TODO: replace with real API call.
    // Simulating a backend error for testing purposes:
    setBannerError(
      'CoinGecko ID and CoinMarketCap ID do not match the same crypto.',
    );
    setFieldErrors({
      coingeckoId: 'Check this ID',
      coinmarketcapId: 'Check this ID',
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
        </DialogHeader>

        {/* ── Banner error ──────────────────────────────────────── */}
        {bannerError && (
          <div className="mx-6 mt-4 flex items-start gap-2 rounded-md bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{bannerError}</span>
          </div>
        )}

        <div className="px-6 py-4 space-y-6">
          {/* ── Group 1: Crypto IDs ───────────────────────────── */}
          <div className="space-y-3">
            <GroupLabel>Crypto</GroupLabel>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>CoinGecko ID</FieldLabel>
                <Input
                  placeholder="e.g. bitcoin"
                  value={form.coingeckoId}
                  onChange={handleInputChange('coingeckoId')}
                  className={`bg-background border-border ${
                    fieldErrors.coingeckoId
                      ? 'border-red-500 focus-visible:ring-red-500'
                      : ''
                  }`}
                />
                {fieldErrors.coingeckoId && (
                  <p className="text-xs text-red-400 mt-1">
                    {fieldErrors.coingeckoId}
                  </p>
                )}
              </div>
              <div>
                <FieldLabel>CoinMarketCap ID</FieldLabel>
                <Input
                  placeholder="e.g. 1"
                  value={form.coinmarketcapId}
                  onChange={handleInputChange('coinmarketcapId')}
                  className={`bg-background border-border ${
                    fieldErrors.coinmarketcapId
                      ? 'border-red-500 focus-visible:ring-red-500'
                      : ''
                  }`}
                />
                {fieldErrors.coinmarketcapId && (
                  <p className="text-xs text-red-400 mt-1">
                    {fieldErrors.coinmarketcapId}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-border" />

          {/* ── Group 2: Trade ────────────────────────────────── */}
          <div className="space-y-3">
            <GroupLabel>Trade</GroupLabel>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Quantity</FieldLabel>
                <Input
                  placeholder="0.00"
                  type="number"
                  min="0"
                  value={form.quantity}
                  onChange={handleInputChange('quantity')}
                  className={`bg-background border-border ${
                    fieldErrors.quantity
                      ? 'border-red-500 focus-visible:ring-red-500'
                      : ''
                  }`}
                />
                {fieldErrors.quantity && (
                  <p className="text-xs text-red-400 mt-1">
                    {fieldErrors.quantity}
                  </p>
                )}
              </div>
              <div>
                <FieldLabel>Unit Price</FieldLabel>
                <Input
                  placeholder="0.00"
                  type="number"
                  min="0"
                  value={form.unitPrice}
                  onChange={handleInputChange('unitPrice')}
                  className={`bg-background border-border ${
                    fieldErrors.unitPrice
                      ? 'border-red-500 focus-visible:ring-red-500'
                      : ''
                  }`}
                />
                {fieldErrors.unitPrice && (
                  <p className="text-xs text-red-400 mt-1">
                    {fieldErrors.unitPrice}
                  </p>
                )}
              </div>
            </div>
            <div>
              <FieldLabel>Currency</FieldLabel>
              <Select value={form.currency} onValueChange={set('currency')}>
                <SelectTrigger className={`w-full bg-background border-border`}>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USDT">USDT</SelectItem>
                  <SelectItem value="USDC">USDC</SelectItem>
                </SelectContent>
              </Select>
              {fieldErrors.currency && (
                <p className="text-xs text-red-400 mt-1">
                  {fieldErrors.currency}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-border" />

          {/* ── Group 3: Fee ──────────────────────────────────── */}
          <div className="space-y-3">
            <GroupLabel>Fee</GroupLabel>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>CoinGecko ID</FieldLabel>
                <Input
                  placeholder="e.g. tether"
                  value={form.feeCoinGeckoId}
                  onChange={handleInputChange('feeCoinGeckoId')}
                  className={`bg-background border-border ${
                    fieldErrors.feeCoinGeckoId
                      ? 'border-red-500 focus-visible:ring-red-500'
                      : ''
                  }`}
                />
                {fieldErrors.feeCoinGeckoId && (
                  <p className="text-xs text-red-400 mt-1">
                    {fieldErrors.feeCoinGeckoId}
                  </p>
                )}
              </div>
              <div>
                <FieldLabel>Quantity</FieldLabel>
                <Input
                  placeholder="0.00"
                  type="number"
                  min="0"
                  value={form.feeQuantity}
                  onChange={handleInputChange('feeQuantity')}
                  className={`bg-background border-border ${
                    fieldErrors.feeQuantity
                      ? 'border-red-500 focus-visible:ring-red-500'
                      : ''
                  }`}
                />
                {fieldErrors.feeQuantity && (
                  <p className="text-xs text-red-400 mt-1">
                    {fieldErrors.feeQuantity}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-border" />

          {/* ── Group 4: Meta ─────────────────────────────────── */}
          <div className="space-y-3">
            <GroupLabel>Details</GroupLabel>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Transaction Type</FieldLabel>
                <Select
                  value={form.transactionType}
                  onValueChange={set('transactionType')}
                >
                  <SelectTrigger
                    className={`w-full bg-background border-border`}
                  >
                    <SelectValue placeholder="Buy / Sell" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="buy">Buy</SelectItem>
                    <SelectItem value="sell">Sell</SelectItem>
                  </SelectContent>
                </Select>
                {fieldErrors.transactionType && (
                  <p className="text-xs text-red-400 mt-1">
                    {fieldErrors.transactionType}
                  </p>
                )}
              </div>
              <div>
                <FieldLabel>Exchange</FieldLabel>
                <Select value={form.exchange} onValueChange={set('exchange')}>
                  <SelectTrigger
                    className={`w-full bg-background border-border`}
                  >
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
                {fieldErrors.exchange && (
                  <p className="text-xs text-red-400 mt-1">
                    {fieldErrors.exchange}
                  </p>
                )}
              </div>
            </div>
            <div>
              <FieldLabel>Date &amp; Time</FieldLabel>
              <Input
                type="datetime-local"
                value={form.date}
                onChange={handleInputChange('date')}
                className={`bg-background border-border ${
                  fieldErrors.date
                    ? 'border-red-500 focus-visible:ring-red-500'
                    : ''
                }`}
              />
              {fieldErrors.date && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.date}</p>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            className="text-muted-foreground hover:bg-accent"
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={handleSubmit}
          >
            Add Transaction
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
