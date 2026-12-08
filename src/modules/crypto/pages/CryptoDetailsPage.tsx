import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { DistributionChart, type DistributionEntry } from '@/modules/crypto/components/DistributionChart';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

// ── mock data ────────────────────────────────────────────────────────────────
interface PlatformRow {
  platform: string;
  quantity: number;
  percentage: number;
  usdBalance: number;
  btcBalance: number;
  color: string;
}

const MOCK_PLATFORMS: PlatformRow[] = [
  {
    platform: 'Binance',
    quantity: 0.124,
    percentage: 42.5,
    usdBalance: 7_738.0,
    btcBalance: 0.124,
    color: '#60a5fa',
  },
  {
    platform: 'Coinbase',
    quantity: 0.081,
    percentage: 27.8,
    usdBalance: 5_054.4,
    btcBalance: 0.081,
    color: '#34d399',
  },
  {
    platform: 'Kraken',
    quantity: 0.056,
    percentage: 19.2,
    usdBalance: 3_494.4,
    btcBalance: 0.056,
    color: '#f59e0b',
  },
  {
    platform: 'OKX',
    quantity: 0.0307,
    percentage: 10.5,
    usdBalance: 1_915.7,
    btcBalance: 0.0307,
    color: '#a78bfa',
  },
];

const TOTAL_USD = MOCK_PLATFORMS.reduce((s, p) => s + p.usdBalance, 0);
const TOTAL_BTC = MOCK_PLATFORMS.reduce((s, p) => s + p.btcBalance, 0);
// ─────────────────────────────────────────────────────────────────────────────

export const CryptoDetailsPage = () => {
  const { id = 'unknown' } = useParams<{ id: string }>();
  const title = id.charAt(0).toUpperCase() + id.slice(1);
  useDocumentTitle(`Cryptos | ${title}`);

  const distributionData: DistributionEntry[] = MOCK_PLATFORMS.map((p) => ({
    name: p.platform,
    value: p.percentage,
    color: p.color,
  }));

  return (
    <>
      {/* ── Header ─────────────────────────────────────────────── */}
      <h1 className="mb-6 text-2xl font-semibold">{title} Distribution</h1>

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

      {/* ── Platform distribution chart ────────────────────────── */}
      <div className="mb-6">
        <DistributionChart title="Platform Distribution" data={distributionData} />
      </div>

      {/* ── Platform table ─────────────────────────────────────── */}
      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground pl-6">Platform</TableHead>
              <TableHead className="text-muted-foreground text-right">Quantity</TableHead>
              <TableHead className="text-muted-foreground text-right">%</TableHead>
              <TableHead className="text-muted-foreground text-right">USD Balance</TableHead>
              <TableHead className="text-muted-foreground pr-6 text-right">BTC Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_PLATFORMS.map((row) => (
              <TableRow key={row.platform} className="border-border hover:bg-accent/50">
                <TableCell className="pl-6">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} />
                    <span className="font-medium">{row.platform}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-sm">
                  <SensitiveValue>{row.quantity.toFixed(4)}</SensitiveValue>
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
                <TableCell className="text-muted-foreground pr-6 text-right">
                  <SensitiveValue>₿ {row.btcBalance.toFixed(4)}</SensitiveValue>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
};
