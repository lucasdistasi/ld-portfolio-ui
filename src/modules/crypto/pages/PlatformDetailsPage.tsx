import { useRef, useState, type SubmitEvent } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { Checkbox } from '@/shared/shadcn/components/ui/checkbox';
import { DistributionChart, type DistributionEntry } from '@/modules/crypto/components/DistributionChart';
import { AddTransactionDialog } from '@/modules/crypto/components/AddTransactionDialog';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Pencil, ArrowLeftRight, CircleHelp } from 'lucide-react';
import { cryptoPlatforms } from '@/modules/mocks/data/crypto.ts';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';

interface CryptoRow {
  name: string;
  ticker: string;
  quantity: number;
  percentage: number;
  usdBalance: number;
  color: string;
}

const MOCK_CRYPTOS: CryptoRow[] = [
  {
    name: 'Bitcoin',
    ticker: 'BTC',
    quantity: 0.2917,
    percentage: 38.2,
    usdBalance: 18_202.4,
    color: '#f59e0b',
  },
  {
    name: 'Ethereum',
    ticker: 'ETH',
    quantity: 4.12,
    percentage: 24.6,
    usdBalance: 11_731.0,
    color: '#60a5fa',
  },
  {
    name: 'Solana',
    ticker: 'SOL',
    quantity: 35.8,
    percentage: 14.1,
    usdBalance: 6_726.0,
    color: '#a78bfa',
  },
  {
    name: 'BNB',
    ticker: 'BNB',
    quantity: 12.4,
    percentage: 10.3,
    usdBalance: 4_912.0,
    color: '#fbbf24',
  },
  {
    name: 'Dogecoin',
    ticker: 'DOGE',
    quantity: 8_400,
    percentage: 7.9,
    usdBalance: 3_768.0,
    color: '#34d399',
  },
  {
    name: 'Others',
    ticker: '',
    quantity: 0,
    percentage: 4.9,
    usdBalance: 2_337.0,
    color: '#6b7280',
  },
];

const TOTAL_USD = MOCK_CRYPTOS.reduce((sum, crypto) => sum + crypto.usdBalance, 0);
const BTC_PRICE = 62_400;
const TOTAL_BTC = TOTAL_USD / BTC_PRICE;

export const PlatformDetailsPage = () => {
  const { id = 'unknown' } = useParams<{ id: string }>();
  const isPrivacyModeEnabled = usePrivacyMode((state) => state.isHidden);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCrypto, setEditingCrypto] = useState<CryptoRow | null>(null);
  const [editQuantity, setEditQuantity] = useState('');
  const editQuantityInputRef = useRef<HTMLInputElement>(null);
  const [transferringCrypto, setTransferringCrypto] = useState<CryptoRow | null>(null);
  const [transferQuantity, setTransferQuantity] = useState('');
  const [networkFee, setNetworkFee] = useState('');
  const [networkFeeCryptoTicker, setNetworkFeeCryptoTicker] = useState('');
  const [destinationPlatformId, setDestinationPlatformId] = useState('');
  const [sendFullQuantity, setSendFullQuantity] = useState(false);

  const platformName = cryptoPlatforms.find((platform) => platform.id === id)?.name ?? 'Unknown platform';
  useDocumentTitle(`Cryptos | ${platformName}`);
  const destinationPlatforms = cryptoPlatforms.filter((platform) => platform.id !== id);

  const distributionData: DistributionEntry[] = MOCK_CRYPTOS.map((crypto) => ({
    name: crypto.ticker || crypto.name,
    value: crypto.percentage,
    color: crypto.color,
  }));

  const closeEditDialog = () => {
    setEditingCrypto(null);
    setEditQuantity('');
  };

  const openEditDialog = (crypto: CryptoRow) => {
    setEditingCrypto(crypto);
    setEditQuantity(String(crypto.quantity));
  };

  const handleEditSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeEditDialog();
  };

  const closeTransferDialog = () => {
    setTransferringCrypto(null);
    setTransferQuantity('');
    setNetworkFee('');
    setNetworkFeeCryptoTicker('');
    setDestinationPlatformId('');
    setSendFullQuantity(false);
  };

  const openTransferDialog = (crypto: CryptoRow) => {
    setTransferringCrypto(crypto);
    setTransferQuantity('');
    setNetworkFee('');
    setNetworkFeeCryptoTicker(crypto.ticker);
    setDestinationPlatformId('');
    setSendFullQuantity(false);
  };

  const transferQuantityValue = Number(transferQuantity);
  const networkFeeValue = Number(networkFee);
  const isTransferQuantityValid =
    transferQuantity.trim() !== '' &&
    Number.isFinite(transferQuantityValue) &&
    transferQuantityValue > 0 &&
    transferQuantityValue <= (transferringCrypto?.quantity ?? 0);
  const isNetworkFeeValid = networkFee.trim() !== '' && Number.isFinite(networkFeeValue) && networkFeeValue >= 0;
  const isTransferValid = isTransferQuantityValid && isNetworkFeeValid && destinationPlatformId !== '';

  const handleTransferSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isTransferValid) return;
    closeTransferDialog();
  };

  return (
    <>
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{platformName}</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Crypto Transaction
        </Button>
      </div>

      {/* ── Summary cards ──────────────────────────────────────── */}
      <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total Value (USD)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              <SensitiveValue>
                $
                {TOTAL_USD.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </SensitiveValue>
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total Value (BTC)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              <SensitiveValue>₿ {TOTAL_BTC.toFixed(4)}</SensitiveValue>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Crypto distribution chart ──────────────────────────── */}
      <div className="mb-6">
        <DistributionChart title="Crypto Distribution" data={distributionData} />
      </div>

      {/* ── Crypto table ───────────────────────────────────────── */}
      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <Table className="min-w-[760px] table-fixed">
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground w-[24%] pl-6">Crypto</TableHead>
              <TableHead className="text-muted-foreground w-[14%] text-right">Quantity</TableHead>
              <TableHead className="text-muted-foreground w-[9%] text-right">%</TableHead>
              <TableHead className="text-muted-foreground w-[17%] text-right">Balance</TableHead>
              <TableHead className="text-muted-foreground w-[36%] pr-6 text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_CRYPTOS.filter((row) => row.name !== 'Others').map((row) => (
              <TableRow key={row.ticker || row.name} className="border-border hover:bg-accent/50">
                <TableCell className="pl-6">
                  <div className="flex items-center gap-2">
                    <img src="/crypto-placeholder.svg" alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
                    <div>
                      <p className="leading-tight font-medium">{row.name}</p>
                      {row.ticker && <p className="text-muted-foreground text-xs">{row.ticker}</p>}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-sm">
                  {row.quantity > 0 ? (
                    <SensitiveValue>
                      {row.quantity.toLocaleString('en-US', {
                        maximumFractionDigits: 4,
                      })}
                    </SensitiveValue>
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground text-right">{row.percentage.toFixed(1)}%</TableCell>
                <TableCell className="text-right font-semibold">
                  <SensitiveValue>
                    $
                    {row.usdBalance.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                    })}
                  </SensitiveValue>
                </TableCell>
                <TableCell className="pr-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-muted-foreground hover:text-foreground hover:bg-accent gap-1"
                      onClick={() => openEditDialog(row)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="hover:bg-accent gap-1 text-blue-400 hover:text-blue-300"
                      onClick={() => openTransferDialog(row)}
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      Transfer
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={editingCrypto !== null} onOpenChange={(open) => !open && closeEditDialog()}>
        <DialogContent
          className="max-w-md"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            editQuantityInputRef.current?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>Edit {editingCrypto?.name ?? 'Crypto'}</DialogTitle>
          </DialogHeader>

          {editingCrypto && (
            <form className="space-y-4 px-6 py-4" onSubmit={handleEditSubmit}>
              <div className="flex flex-col gap-1">
                <label htmlFor="edit-platform-name" className="text-muted-foreground text-xs">
                  Platform
                </label>
                <Input id="edit-platform-name" value={platformName} readOnly className="bg-muted/40 border-border" />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="edit-crypto-quantity" className="text-muted-foreground text-xs">
                  Quantity
                </label>
                <Input
                  id="edit-crypto-quantity"
                  type={isPrivacyModeEnabled ? 'password' : 'number'}
                  inputMode={isPrivacyModeEnabled ? 'decimal' : undefined}
                  step={isPrivacyModeEnabled ? undefined : 'any'}
                  value={editQuantity}
                  onChange={(event) => setEditQuantity(event.target.value)}
                  className="bg-background border-border"
                  ref={editQuantityInputRef}
                />
              </div>
              <DialogFooter className="gap-2 p-0">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-muted-foreground hover:bg-accent"
                  onClick={closeEditDialog}
                >
                  Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700">
                  Save
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={transferringCrypto !== null} onOpenChange={(open) => !open && closeTransferDialog()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Transfer {transferringCrypto?.name ?? 'Crypto'}</DialogTitle>
          </DialogHeader>

          {transferringCrypto && (
            <form className="space-y-4 px-6 py-4" onSubmit={handleTransferSubmit}>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="transfer-quantity" className="text-muted-foreground text-xs">
                    Quantity to transfer
                  </label>
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    className="h-auto p-0 text-xs"
                    onClick={() => setTransferQuantity(String(transferringCrypto.quantity))}
                  >
                    Max
                  </Button>
                </div>
                <Input
                  id="transfer-quantity"
                  type={isPrivacyModeEnabled ? 'password' : 'number'}
                  inputMode={isPrivacyModeEnabled ? 'decimal' : undefined}
                  min={isPrivacyModeEnabled ? undefined : '0'}
                  max={isPrivacyModeEnabled ? undefined : transferringCrypto.quantity}
                  step={isPrivacyModeEnabled ? undefined : 'any'}
                  value={transferQuantity}
                  onChange={(event) => setTransferQuantity(event.target.value)}
                  aria-invalid={transferQuantity.trim() !== '' && !isTransferQuantityValid}
                  aria-describedby="transfer-quantity-hint"
                  className="bg-background border-border"
                />
                <p id="transfer-quantity-hint" className="text-muted-foreground text-xs">
                  Available:{' '}
                  <SensitiveValue>
                    {transferringCrypto.quantity.toLocaleString('en-US', { maximumFractionDigits: 4 })}
                  </SensitiveValue>
                </p>
                {transferQuantity.trim() !== '' && !isTransferQuantityValid && (
                  <p className="text-xs text-red-400">
                    Enter a quantity greater than zero and no more than the available amount.
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">Network fee</p>
                <div className="flex gap-2">
                  <Input
                    id="transfer-network-fee"
                    type={isPrivacyModeEnabled ? 'password' : 'number'}
                    inputMode={isPrivacyModeEnabled ? 'decimal' : undefined}
                    min={isPrivacyModeEnabled ? undefined : '0'}
                    step={isPrivacyModeEnabled ? undefined : 'any'}
                    value={networkFee}
                    onChange={(event) => setNetworkFee(event.target.value)}
                    required
                    aria-label="Network fee amount"
                    className="bg-background border-border min-w-0 flex-1"
                  />
                  <Select value={networkFeeCryptoTicker} onValueChange={setNetworkFeeCryptoTicker}>
                    <SelectTrigger
                      id="transfer-network-fee-crypto"
                      aria-label="Network fee crypto"
                      className="bg-background border-border w-auto min-w-32"
                    >
                      <SelectValue placeholder="Select crypto" />
                    </SelectTrigger>
                    <SelectContent>
                      {MOCK_CRYPTOS.filter((crypto) => crypto.ticker !== '').map((crypto) => (
                        <SelectItem key={crypto.ticker} value={crypto.ticker}>
                          {crypto.ticker} — {crypto.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="send-full-quantity"
                  checked={sendFullQuantity}
                  onCheckedChange={(checked) => setSendFullQuantity(checked === true)}
                />
                <label htmlFor="send-full-quantity" className="text-sm">
                  Send full quantity
                </label>
                <span
                  className="text-muted-foreground inline-flex"
                  role="img"
                  aria-label="If checked, the receiver gets the full quantity entered and the network fee is added on top. If unchecked, the receiver gets the entered quantity minus the network fee."
                  title="If checked, the receiver gets the full quantity entered and the network fee is added on top. If unchecked, the receiver gets the entered quantity minus the network fee."
                >
                  <CircleHelp className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <hr className="border-border" />
              <div className="flex flex-col gap-1">
                <label htmlFor="transfer-from-platform" className="text-muted-foreground text-xs">
                  From platform
                </label>
                <Input
                  id="transfer-from-platform"
                  value={platformName}
                  readOnly
                  className="bg-muted/40 border-border"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="transfer-to-platform" className="text-muted-foreground text-xs">
                  To platform
                </label>
                <Select value={destinationPlatformId} onValueChange={setDestinationPlatformId}>
                  <SelectTrigger
                    id="transfer-to-platform"
                    aria-label="To platform"
                    className="bg-background border-border w-full"
                  >
                    <SelectValue placeholder="Select a platform" />
                  </SelectTrigger>
                  <SelectContent>
                    {destinationPlatforms.map((platform) => (
                      <SelectItem key={platform.id} value={platform.id}>
                        {platform.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter className="gap-2 p-0">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-muted-foreground hover:bg-accent"
                  onClick={closeTransferDialog}
                >
                  Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700" disabled={!isTransferValid}>
                  Transfer
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AddTransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
};
