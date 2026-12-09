import { Link, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { CryptoPositionActions } from '@/modules/crypto/components/CryptoPositionActions';
import { DistributionChart, type DistributionEntry } from '@/modules/crypto/components/DistributionChart';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { Eye } from 'lucide-react';
import { mockCryptoHoldings } from '@/modules/mocks/data/crypto';

// ── mock data ────────────────────────────────────────────────────────────────
interface PlatformRow {
  platform: string;
  platformId: string;
  quantity: number;
  percentage: number;
  usdBalance: number;
  btcBalance: number;
  color: string;
}

const MOCK_PLATFORMS: PlatformRow[] = [
  {
    platform: 'Binance',
    platformId: '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60',
    quantity: 0.124,
    percentage: 42.5,
    usdBalance: 7_738.0,
    btcBalance: 0.124,
    color: '#60a5fa',
  },
  {
    platform: 'Coinbase',
    platformId: '8a2c6f10-7d3e-4b91-a5c8-2f6e9d1b4a73',
    quantity: 0.081,
    percentage: 27.8,
    usdBalance: 5_054.4,
    btcBalance: 0.081,
    color: '#34d399',
  },
  {
    platform: 'Kraken',
    platformId: '0dc03957-81f4-44fd-b089-85857a468d01',
    quantity: 0.056,
    percentage: 19.2,
    usdBalance: 3_494.4,
    btcBalance: 0.056,
    color: '#f59e0b',
  },
  {
    platform: 'OKX',
    platformId: 'd5e9d911-3b85-4df8-ac97-72ae36e51878',
    quantity: 0.0307,
    percentage: 10.5,
    usdBalance: 1_915.7,
    btcBalance: 0.0307,
    color: '#a78bfa',
  },
];

const TOTAL_USD = MOCK_PLATFORMS.reduce((s, p) => s + p.usdBalance, 0);
const TOTAL_BTC = MOCK_PLATFORMS.reduce((s, p) => s + p.btcBalance, 0);

export const CryptoDetailsPage = () => {
  const { id = 'unknown' } = useParams<{ id: string }>();
  const title = id.charAt(0).toUpperCase() + id.slice(1);
  const selectedCrypto = mockCryptoHoldings.find((crypto) => crypto.coingeckoId === id);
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
              <TableHead className="text-muted-foreground text-right">BTC Balance</TableHead>
              <TableHead className="text-muted-foreground pr-6 text-right" />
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
                <TableCell className="text-muted-foreground text-right">
                  <SensitiveValue>₿ {row.btcBalance.toFixed(4)}</SensitiveValue>
                </TableCell>
                <TableCell className="pr-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <CryptoPositionActions
                      position={{
                        name: selectedCrypto?.name ?? title,
                        ticker: selectedCrypto?.ticker ?? '',
                        quantity: row.quantity,
                      }}
                      platformId={row.platformId}
                      platformName={row.platform}
                    />
                    <Button
                      asChild
                      size="sm"
                      variant="ghost"
                      aria-label={`View ${row.platform} details`}
                      className="hover:bg-accent cursor-pointer gap-1 text-blue-400 hover:text-blue-300"
                    >
                      <Link to={`/cryptos/platforms/${row.platformId}`}>
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
};
