import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { DistributionChart, type DistributionEntry } from '@/modules/crypto/components/DistributionChart';

interface CedearRow {
  ticker: string;
  quantity: number;
  percentage: number;
  usdBalance: number;
  arsBalance: number;
  color: string;
}

const MOCK_CEDEARS: CedearRow[] = [
  { ticker: 'AAPL', quantity: 10, percentage: 32.5, usdBalance: 1985.0, arsBalance: 185000.0, color: '#3b82f6' },
  { ticker: 'MSFT', quantity: 5, percentage: 22.1, usdBalance: 1351.5, arsBalance: 126000.0, color: '#60a5fa' },
  { ticker: 'KO', quantity: 20, percentage: 18.3, usdBalance: 1116.0, arsBalance: 104000.0, color: '#ef4444' },
  { ticker: 'META', quantity: 7, percentage: 18.4, usdBalance: 1127.0, arsBalance: 105000.0, color: '#8b5cf6' },
  { ticker: 'Others', quantity: 0, percentage: 8.7, usdBalance: 532.0, arsBalance: 49600.0, color: '#6b7280' },
];

const TOTAL_USD = MOCK_CEDEARS.reduce((s, c) => s + c.usdBalance, 0);
const TOTAL_ARS = MOCK_CEDEARS.reduce((s, c) => s + c.arsBalance, 0);

export const BrokerDetailsPage = () => {
  const { id = 'unknown' } = useParams<{ id: string }>();

  const brokerNames: Record<string, string> = {
    '1': 'Balanz',
    '2': 'BullMarket',
    '3': 'IOL',
    '4': 'PPI',
  };

  const brokerName = brokerNames[id] ?? id.charAt(0).toUpperCase() + id.slice(1);

  const distributionData: DistributionEntry[] = MOCK_CEDEARS.map((c) => ({
    name: c.ticker,
    value: c.percentage,
    color: c.color,
  }));

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">{brokerName}</h1>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total Value (ARS)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              AR$
              {TOTAL_ARS.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total Value (USD)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              U$D
              {TOTAL_USD.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6">
        <DistributionChart title="Cedears Distribution" data={distributionData} />
      </div>

      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground pl-6">Ticker</TableHead>
              <TableHead className="text-muted-foreground text-center">Quantity</TableHead>
              <TableHead className="text-muted-foreground text-center">%</TableHead>
              <TableHead className="bg-emerald-500/10 text-center">
                <span className="font-semibold text-emerald-400">USD</span>{' '}
                <span className="text-muted-foreground">Balance</span>
              </TableHead>
              <TableHead className="bg-blue-500/10 pr-6 text-center">
                <span className="font-semibold text-blue-400">ARS</span>{' '}
                <span className="text-muted-foreground">Balance</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_CEDEARS.map((row) => (
              <TableRow key={row.ticker} className="border-border hover:bg-accent/50">
                <TableCell className="pl-6">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} />
                    <span className="leading-tight font-medium">{row.ticker}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center font-mono text-sm">
                  {row.quantity > 0 ? row.quantity.toLocaleString('en-US', { maximumFractionDigits: 4 }) : '—'}
                </TableCell>
                <TableCell className="text-muted-foreground text-center">{row.percentage.toFixed(1)}%</TableCell>
                <TableCell className="bg-emerald-500/5 text-center font-semibold">
                  U$D
                  {row.usdBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="bg-blue-500/5 pr-6 text-center font-semibold">
                  AR$
                  {row.arsBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
};
