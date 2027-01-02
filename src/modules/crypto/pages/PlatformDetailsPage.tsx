import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { DistributionChart } from '@/modules/crypto/components/DistributionChart';
import { AddTransactionDialog } from '@/modules/crypto/components/AddTransactionDialog';
import { AddStablecoinButton } from '@/modules/crypto/components/AddStablecoinButton';
import { AddStablecoinDialog } from '@/modules/crypto/components/AddStablecoinDialog';
import { CryptoPositionActions } from '@/modules/crypto/components/CryptoPositionActions';
import { BalanceCurrencyIcon } from '@/modules/crypto/components/BalanceCurrencyIcon';
import { useGetPlatformDetails } from '@/modules/crypto/hooks/useGetPlatformDetails';
import { toPlatformDetailsCryptoDistributionEntries } from '@/modules/crypto/utils/distributionAdapters';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { Eye } from 'lucide-react';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import type { PlatformDetailsResponse } from '@/modules/crypto/types/responses/platformDetailsResponse';
import { BackToLink } from '@/shared/components/BackNavigation';
import { useBackToState } from '@/shared/hooks/useBackToState';

export const PlatformDetailsPage = () => {
  const { id = '' } = useParams<{ id: string }>();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [stablecoinDialogOpen, setStablecoinDialogOpen] = useState(false);
  const { data, isLoading, error } = useGetPlatformDetails(id);

  const platformName = data?.platformInfo.name ?? 'Platform details';
  useDocumentTitle(`Cryptos | ${platformName}`);

  return (
    <>
      <div className="mb-6">
        <BackToLink fallbackTo="/cryptos/platforms" fallbackLabel="Platforms" />
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center">
          <h1 className="text-center text-4xl font-semibold sm:col-start-2 sm:row-start-1">{platformName}</h1>
          <div className="flex flex-wrap justify-center gap-2 sm:col-start-3 sm:row-start-1 sm:justify-end">
            <AddStablecoinButton onClick={() => setStablecoinDialogOpen(true)} />
            <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
              Add Crypto Transaction
            </Button>
          </div>
        </div>
      </div>

      {isLoading && !data && (
        <div role="status" aria-label="Loading platform details" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
          </div>
          <Skeleton className="h-[26rem] w-full rounded-lg" />
          <Skeleton className="h-72 w-full rounded-lg" />
        </div>
      )}
      {!isLoading && error && !data && <ErrorCard {...getErrorProps(error)} />}
      {data && <PlatformDetailsContent details={data} platformId={id} platformName={platformName} />}

      <AddTransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      <AddStablecoinDialog
        open={stablecoinDialogOpen}
        onClose={() => setStablecoinDialogOpen(false)}
        platformId={id}
        platformName={data?.platformInfo.name}
      />
    </>
  );
};

function formatUsdBalance(value: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatAllocation(value: number | null) {
  return value === null ? '—' : `${value.toFixed(1)}%`;
}

function PlatformDetailsContent({
  details,
  platformId,
  platformName,
}: {
  details: PlatformDetailsResponse;
  platformId: string;
  platformName: string;
}) {
  const backToState = useBackToState(platformName);
  const distributionData = toPlatformDetailsCryptoDistributionEntries(details);

  return (
    <>
      <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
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
            <CardTitle className="text-muted-foreground flex items-center gap-2 text-sm font-medium tracking-wide uppercase">
              <BalanceCurrencyIcon currency="BTC" />
              Total Value (BTC)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {details.balances.btc == null ? (
                '—'
              ) : (
                <SensitiveValue>₿ {Number(details.balances.btc).toFixed(4)}</SensitiveValue>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6">
        <DistributionChart title="Crypto Distribution" data={distributionData} />
      </div>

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
            {details.cryptos.map((row) => {
              const cryptoName = row.name ?? row.symbol ?? row.coingeckoId;

              return (
                <TableRow key={row.holdingId} className="border-border hover:bg-accent/50">
                  <TableCell className="pl-6">
                    <div className="flex items-center gap-2">
                      <img
                        src={row.image ?? '/crypto-placeholder.svg'}
                        alt=""
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                      />
                      <div>
                        <p className="leading-tight font-medium">{cryptoName}</p>
                        {row.symbol && <p className="text-muted-foreground text-xs">{row.symbol}</p>}
                      </div>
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
                  <TableCell className="pr-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <CryptoPositionActions
                        position={{
                          holdingId: row.holdingId,
                          name: cryptoName,
                          ticker: row.symbol ?? '',
                          coingeckoId: row.coingeckoId,
                          quantity: row.quantity,
                        }}
                        platformId={platformId}
                        platformName={platformName}
                      />
                      <Button
                        asChild
                        size="sm"
                        variant="ghost"
                        aria-label={`View ${cryptoName} details`}
                        className="hover:bg-accent cursor-pointer gap-1 text-blue-400 hover:text-blue-300"
                      >
                        <Link to={`/cryptos/${row.coingeckoId}`} state={backToState}>
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}

export { PlatformDetailsPage as Component };
