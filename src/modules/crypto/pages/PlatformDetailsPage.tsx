import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { DistributionChart, type DistributionEntry } from '@/modules/crypto/components/DistributionChart';
import { AddTransactionDialog } from '@/modules/crypto/components/AddTransactionDialog';
import { Pencil, ArrowLeftRight } from 'lucide-react';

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

const TOTAL_USD = MOCK_CRYPTOS.reduce((s, c) => s + c.usdBalance, 0);
const BTC_PRICE = 62_400;
const TOTAL_BTC = TOTAL_USD / BTC_PRICE;

export const PlatformDetailsPage = () => {
  const { id = 'unknown' } = useParams<{ id: string }>();
  const [dialogOpen, setDialogOpen] = useState(false);

  // Capitalise first letter as a simple display name
  const platformName = id.charAt(0).toUpperCase() + id.slice(1);

  const distributionData: DistributionEntry[] = MOCK_CRYPTOS.map((c) => ({
    name: c.ticker || c.name,
    value: c.percentage,
    color: c.color,
  }));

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
              $
              {TOTAL_USD.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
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
            <p className="text-2xl font-semibold">₿ {TOTAL_BTC.toFixed(4)}</p>
          </CardContent>
        </Card>
      </div>

      {/* ── Crypto distribution chart ──────────────────────────── */}
      <div className="mb-6">
        <DistributionChart title="Crypto Distribution" data={distributionData} />
      </div>

      {/* ── Crypto table ───────────────────────────────────────── */}
      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground pl-6">Crypto</TableHead>
              <TableHead className="text-muted-foreground text-right">Quantity</TableHead>
              <TableHead className="text-muted-foreground text-right">%</TableHead>
              <TableHead className="text-muted-foreground text-right">Balance</TableHead>
              <TableHead className="text-muted-foreground pr-6 text-right" />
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
                  {row.quantity > 0
                    ? row.quantity.toLocaleString('en-US', {
                        maximumFractionDigits: 4,
                      })
                    : '—'}
                </TableCell>
                <TableCell className="text-muted-foreground text-right">{row.percentage.toFixed(1)}%</TableCell>
                <TableCell className="text-right font-semibold">
                  $
                  {row.usdBalance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}
                </TableCell>
                <TableCell className="pr-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-muted-foreground hover:text-foreground hover:bg-accent gap-1"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="hover:bg-accent gap-1 text-blue-400 hover:text-blue-300"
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

      <AddTransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
};
