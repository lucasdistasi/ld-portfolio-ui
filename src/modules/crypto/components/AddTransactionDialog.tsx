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
  // IDs
  coingeckoId: string;
  coinmarketcapId: string;
  stablecoinCoingeckoId: string;
  stablecoinCoinmarketcapId: string;
  // Trade
  quantity: string;
  totalAmount: string;
  // Meta
  transactionType: string;
  exchange: string;
  date: string;
}

const EMPTY: FormState = {
  coingeckoId: '',
  coinmarketcapId: '',
  stablecoinCoingeckoId: '',
  stablecoinCoinmarketcapId: '',
  quantity: '',
  totalAmount: '',
  transactionType: '',
  exchange: '',
  date: '',
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-muted-foreground mb-1 text-xs">{children}</p>;
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">{children}</p>;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

export function AddTransactionDialog({ open, onClose }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [bannerError, setBannerError] = useState<string | null>(null);

  const set = (key: keyof FormState) => (value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleInputChange = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const isBuy = form.transactionType === 'buy';
  const showTransactionFields = Boolean(
    form.exchange && (form.transactionType === 'buy' || form.transactionType === 'sell'),
  );
  const cryptoSectionTitle = isBuy ? 'Crypto Bought' : 'Crypto Sold';
  const stablecoinSectionTitle = isBuy ? 'Stablecoin Paid' : 'Stablecoin Received';
  const quantityInfo = isBuy ? 'Crypto quantity received' : 'Crypto quantity sold';
  const totalAmountInfo = isBuy ? 'Stablecoin amount paid' : 'Stablecoin amount obtained';

  const handleClose = () => {
    setForm(EMPTY);
    setFieldErrors({});
    setBannerError(null);
    onClose();
  };

  const handleSubmit = () => {
    // TODO: replace with real API call.
    // Simulating a backend error for testing purposes:
    setBannerError('CoinGecko ID and CoinMarketCap ID do not match the same crypto.');
    setFieldErrors({
      coingeckoId: 'Check this ID',
      coinmarketcapId: 'Check this ID',
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="flex max-h-[90dvh] max-w-lg flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>Add Transaction</DialogTitle>
        </DialogHeader>

        {/* ── Banner error ──────────────────────────────────────── */}
        {bannerError && (
          <div className="mx-6 mt-4 flex shrink-0 items-start gap-2 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{bannerError}</span>
          </div>
        )}

        <div className="dialog-scrollbar min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-6 py-4">
          <div className="space-y-3">
            <GroupLabel>Exchange</GroupLabel>
            <Select value={form.exchange} onValueChange={set('exchange')}>
              <SelectTrigger className="bg-background border-border w-full">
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
              <Select value={form.transactionType} onValueChange={set('transactionType')}>
                <SelectTrigger className="bg-background border-border w-full">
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

          {showTransactionFields && (
            <>
              {/* ── Group 1: Crypto IDs ───────────────────────────── */}
              <div className="space-y-3">
                <GroupLabel>{cryptoSectionTitle}</GroupLabel>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <FieldLabel>CoinGecko ID</FieldLabel>
                    <Input
                      placeholder="e.g. bitcoin"
                      value={form.coingeckoId}
                      onChange={handleInputChange('coingeckoId')}
                      className={`bg-background border-border ${
                        fieldErrors.coingeckoId ? 'border-red-500 focus-visible:ring-red-500' : ''
                      }`}
                    />
                    {fieldErrors.coingeckoId && <p className="mt-1 text-xs text-red-400">{fieldErrors.coingeckoId}</p>}
                  </div>
                  <div>
                    <FieldLabel>CoinMarketCap ID</FieldLabel>
                    <Input
                      placeholder="e.g. 1"
                      value={form.coinmarketcapId}
                      onChange={handleInputChange('coinmarketcapId')}
                      className={`bg-background border-border ${
                        fieldErrors.coinmarketcapId ? 'border-red-500 focus-visible:ring-red-500' : ''
                      }`}
                    />
                    {fieldErrors.coinmarketcapId && (
                      <p className="mt-1 text-xs text-red-400">{fieldErrors.coinmarketcapId}</p>
                    )}
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex items-center gap-1">
                    <p className="text-muted-foreground text-xs">Quantity</p>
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
                    placeholder="0.00"
                    type="number"
                    min="0"
                    value={form.quantity}
                    onChange={handleInputChange('quantity')}
                    className={`bg-background border-border ${
                      fieldErrors.quantity ? 'border-red-500 focus-visible:ring-red-500' : ''
                    }`}
                  />
                  {fieldErrors.quantity && <p className="mt-1 text-xs text-red-400">{fieldErrors.quantity}</p>}
                </div>
              </div>

              <div className="border-border border-t" />

              {/* ── Stablecoin and total amount ────────────────────── */}
              <div className="space-y-3">
                <GroupLabel>{stablecoinSectionTitle}</GroupLabel>
                <div>
                  <div className="mb-1 flex items-center gap-1">
                    <p className="text-muted-foreground text-xs">Total Amount</p>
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
                    placeholder="0.00"
                    type="number"
                    min="0"
                    value={form.totalAmount}
                    onChange={handleInputChange('totalAmount')}
                    className={`bg-background border-border ${
                      fieldErrors.totalAmount ? 'border-red-500 focus-visible:ring-red-500' : ''
                    }`}
                  />
                  {fieldErrors.totalAmount && <p className="mt-1 text-xs text-red-400">{fieldErrors.totalAmount}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <FieldLabel>CoinGecko ID</FieldLabel>
                    <Input
                      placeholder="e.g. tether"
                      value={form.stablecoinCoingeckoId}
                      onChange={handleInputChange('stablecoinCoingeckoId')}
                      className={`bg-background border-border ${
                        fieldErrors.stablecoinCoingeckoId ? 'border-red-500 focus-visible:ring-red-500' : ''
                      }`}
                    />
                    {fieldErrors.stablecoinCoingeckoId && (
                      <p className="mt-1 text-xs text-red-400">{fieldErrors.stablecoinCoingeckoId}</p>
                    )}
                  </div>
                  <div>
                    <FieldLabel>CoinMarketCap ID</FieldLabel>
                    <Input
                      placeholder="e.g. 825"
                      value={form.stablecoinCoinmarketcapId}
                      onChange={handleInputChange('stablecoinCoinmarketcapId')}
                      className={`bg-background border-border ${
                        fieldErrors.stablecoinCoinmarketcapId ? 'border-red-500 focus-visible:ring-red-500' : ''
                      }`}
                    />
                    {fieldErrors.stablecoinCoinmarketcapId && (
                      <p className="mt-1 text-xs text-red-400">{fieldErrors.stablecoinCoinmarketcapId}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-border border-t" />

              {/* ── Group 4: Meta ─────────────────────────────────── */}
              <div className="space-y-3">
                <GroupLabel>Details</GroupLabel>
                <div>
                  <FieldLabel>Date &amp; Time</FieldLabel>
                  <Input
                    type="datetime-local"
                    value={form.date}
                    onChange={handleInputChange('date')}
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
