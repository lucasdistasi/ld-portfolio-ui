import { Link, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { CryptoPositionActions } from '@/modules/crypto/components/CryptoPositionActions';
import { BalanceCurrencyIcon } from '@/modules/crypto/components/BalanceCurrencyIcon';
import { DistributionChart } from '@/modules/crypto/components/DistributionChart';
import { useGetCryptoDetails } from '@/modules/crypto/hooks/useGetCryptoDetails';
import {
  toCryptoDetailsPlatformDistributionEntries,
  getDistributionColor,
} from '@/modules/crypto/utils/distributionAdapters';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { Eye } from 'lucide-react';
import type { CryptoDetailsResponse } from '@/modules/crypto/types/responses/cryptoDetailsResponse';
import { BackToLink } from '@/shared/components/BackNavigation';
import { useBackToState } from '@/shared/hooks/useBackToState';

export const CryptoDetailsPage = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading, error } = useGetCryptoDetails(id);
  const fallbackTitle = id.charAt(0).toUpperCase() + id.slice(1);
  const title = data?.cryptoInfo.name ?? fallbackTitle;
  useDocumentTitle(`Cryptos | ${title}`);

  return (
    <>
      <div className="mb-6">
        <BackToLink fallbackTo="/cryptos" fallbackLabel="Cryptos" />
        <h1 className="mt-4 flex flex-wrap items-center justify-center gap-3 text-center text-4xl font-semibold">
          {data && (
            <img
              src={data.cryptoInfo.image ?? '/crypto-placeholder.svg'}
              alt=""
              aria-hidden="true"
              className="size-12 shrink-0 rounded-full object-cover"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = '/crypto-placeholder.svg';
              }}
            />
          )}
          <span className="inline-flex flex-wrap items-baseline justify-center gap-x-2">
            <span>{title}</span>
            {data?.cryptoInfo.symbol && (
              <span className="text-muted-foreground text-2xl font-medium">({data.cryptoInfo.symbol})</span>
            )}
          </span>
        </h1>
      </div>

      {isLoading && !data && (
        <div role="status" aria-label="Loading crypto details" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
          </div>
          <Skeleton className="h-[26rem] w-full rounded-lg" />
          <Skeleton className="h-72 w-full rounded-lg" />
        </div>
      )}
      {!isLoading && error && !data && <ErrorCard {...getErrorProps(error)} />}
      {data && (
        <CryptoDetailsContent
          details={data}
          cryptoName={title}
          cryptoTicker={data.cryptoInfo.symbol ?? ''}
          cryptoCoingeckoId={data.cryptoInfo.coingeckoId}
        />
      )}
    </>
  );
};

function formatUsdBalance(value: string | null) {
  if (value === null) return '—';

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatBtcBalance(value: string | null) {
  if (value === null) return '—';

  const formattedValue = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 8,
  }).format(Number(value));

  return `${formattedValue} BTC`;
}

function formatAllocation(value: number | null) {
  return value === null ? '—' : `${value.toFixed(1)}%`;
}

function CryptoDetailsContent({
  details,
  cryptoName,
  cryptoTicker,
  cryptoCoingeckoId,
}: {
  details: CryptoDetailsResponse;
  cryptoName: string;
  cryptoTicker: string;
  cryptoCoingeckoId: string;
}) {
  const backToState = useBackToState(cryptoName);
  const chartData = toCryptoDetailsPlatformDistributionEntries(details);

  return (
    <>
      <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground flex items-center gap-2 text-sm font-medium tracking-wide uppercase">
              <BalanceCurrencyIcon currency="USD" />
              Total Value (USD)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {details.balances.usd === null ? (
                '—'
              ) : (
                <SensitiveValue>{formatUsdBalance(details.balances.usd)}</SensitiveValue>
              )}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total Quantity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              <SensitiveValue>{details.quantity}</SensitiveValue>
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground flex items-center gap-2 text-sm font-medium tracking-wide uppercase">
              <BalanceCurrencyIcon currency="BTC" />
              Total Value (BTC)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {details.balances.btc === null ? (
                '—'
              ) : (
                <SensitiveValue>{formatBtcBalance(details.balances.btc)}</SensitiveValue>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6">
        <DistributionChart title="Platform Distribution" data={chartData} />
      </div>

      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <Table className="min-w-[960px] table-fixed">
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground w-[22%] pl-6">Platform</TableHead>
              <TableHead className="text-muted-foreground w-[13%] text-right">Quantity</TableHead>
              <TableHead className="text-muted-foreground w-[8%] text-right">%</TableHead>
              <TableHead className="text-muted-foreground w-[15%] text-right">USD Balance</TableHead>
              <TableHead className="text-muted-foreground w-[15%] text-right">BTC Balance</TableHead>
              <TableHead className="text-muted-foreground w-[27%] pr-6 text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {details.platforms.map((row, index) => (
              <TableRow key={row.platformId} className="border-border hover:bg-accent/50">
                <TableCell className="pl-6">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: getDistributionColor(index) }}
                    />
                    <span className="font-medium">{row.platformName}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-sm">
                  <SensitiveValue>{row.quantity}</SensitiveValue>
                </TableCell>
                <TableCell className="text-muted-foreground text-right">
                  {formatAllocation(row.allocationPercentage)}
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {row.balances.usd === null ? (
                    '—'
                  ) : (
                    <SensitiveValue>{formatUsdBalance(row.balances.usd)}</SensitiveValue>
                  )}
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {row.balances.btc === null ? (
                    '—'
                  ) : (
                    <SensitiveValue>{formatBtcBalance(row.balances.btc)}</SensitiveValue>
                  )}
                </TableCell>
                <TableCell className="pr-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <CryptoPositionActions
                      position={{
                        holdingId: row.holdingId,
                        name: cryptoName,
                        ticker: cryptoTicker,
                        coingeckoId: cryptoCoingeckoId,
                        quantity: row.quantity,
                      }}
                      platformId={row.platformId}
                      platformName={row.platformName}
                    />
                    <Button
                      asChild
                      size="sm"
                      variant="ghost"
                      aria-label={`View ${row.platformName} details`}
                      className="hover:bg-accent cursor-pointer gap-1 text-blue-400 hover:text-blue-300"
                    >
                      <Link to={`/cryptos/platforms/${row.platformId}`} state={backToState}>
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
}

export { CryptoDetailsPage as Component };
