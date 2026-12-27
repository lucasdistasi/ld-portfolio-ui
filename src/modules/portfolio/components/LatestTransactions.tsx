import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { useGetLatestTransactions } from '@/modules/transactions/hooks/useGetLatestTransactions.ts';
import type { LatestTransactionsResponse } from '@/modules/transactions/types/responses/latestTransactionsResponse.ts';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';

type TransactionType = 'BUY' | 'SELL';

const CATEGORY_COLORS: Record<LatestTransactionsResponse['asset'], string> = {
  CRYPTO: 'text-blue-400',
  CEDEAR: 'text-violet-400',
  GOLD: 'text-amber-400',
};

const TYPE_STYLES: Record<TransactionType, string> = {
  BUY: 'bg-emerald-900/40 text-emerald-400 border border-emerald-700/50',
  SELL: 'bg-red-900/40 text-red-400 border border-red-700/50',
};

function currencyByAsset(asset: string): string {
  return asset === 'CEDEAR' ? 'ARS' : 'USD';
}

function formatDate(dateStr: string, asset?: string): string {
  const date = new Date(dateStr);
  const datePart = date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  if (asset === 'GOLD') {
    return datePart;
  }

  const timePart = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  return `${datePart} ${timePart}`;
}

export function LatestTransactions() {
  const { data, isLoading, error } = useGetLatestTransactions();
  const latestTransactions = data || [];

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-foreground text-base font-semibold">Latest Transactions</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading && (
          <Table
            aria-label="Latest portfolio transactions"
            aria-busy="true"
            className="[&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_th:first-child]:pl-6 [&_th:last-child]:pr-6"
          >
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Asset</TableHead>
                <TableHead className="text-muted-foreground">Category</TableHead>
                <TableHead className="text-muted-foreground">Type</TableHead>
                <TableHead className="text-muted-foreground text-right">Quantity</TableHead>
                <TableHead className="text-muted-foreground text-right">Price</TableHead>
                <TableHead className="text-muted-foreground text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 6 }).map((_, i) => (
                // eslint-disable-next-line react-x/no-array-index-key
                <TableRow key={`skeleton-${i}`} className="border-border">
                  <TableCell className="text-muted-foreground text-sm">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="font-medium">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="text-foreground/80 text-right">
                    <Skeleton className="h-4 w-12" />
                  </TableCell>
                  <TableCell className="text-foreground/80 text-right">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {!isLoading && error && (
          <div role="alert" className="flex h-40 items-center justify-center">
            <p className="text-sm text-red-400">Unable to load latest transactions.</p>
          </div>
        )}
        {!isLoading && !error && latestTransactions.length === 0 && (
          <div className="flex h-40 items-center justify-center">
            <p className="text-muted-foreground text-sm">No transactions found</p>
          </div>
        )}
        {!isLoading && !error && latestTransactions.length > 0 && (
          <Table
            aria-label="Latest portfolio transactions"
            className="[&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_th:first-child]:pl-6 [&_th:last-child]:pr-6"
          >
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Asset</TableHead>
                <TableHead className="text-muted-foreground">Category</TableHead>
                <TableHead className="text-muted-foreground">Type</TableHead>
                <TableHead className="text-muted-foreground text-right">Quantity</TableHead>
                <TableHead className="text-muted-foreground text-right">Price</TableHead>
                <TableHead className="text-muted-foreground text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {latestTransactions.map((transaction) => (
                <TableRow
                  key={`${transaction.date}-${transaction.asset}-${transaction.transactionType}`}
                  className="border-border hover:bg-accent/50"
                >
                  <TableCell className="text-muted-foreground text-sm">
                    {formatDate(transaction.date, transaction.asset)}
                  </TableCell>
                  <TableCell className="font-medium">{transaction.name ?? transaction.ticker ?? '—'}</TableCell>
                  <TableCell className={`text-sm font-medium ${CATEGORY_COLORS[transaction.asset]}`}>
                    {transaction.asset}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-semibold ${TYPE_STYLES[transaction.transactionType]}`}
                    >
                      {transaction.transactionType}
                    </span>
                  </TableCell>
                  <TableCell className="text-foreground/80 text-right">{transaction.quantity ?? '—'}</TableCell>
                  <TableCell className="text-foreground/80 text-right">
                    {transaction.unitPrice != null
                      ? `${currencyByAsset(transaction.asset)} $${Number(transaction.unitPrice).toLocaleString(
                          'en-US',
                          {
                            minimumFractionDigits: 2,
                          },
                        )}`
                      : '—'}
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {currencyByAsset(transaction.asset)} $
                    {Number(transaction.totalPrice).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                    })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
