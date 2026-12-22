import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AddTransactionDialog } from '@/modules/crypto/components/AddTransactionDialog';
import { AddStablecoinDialog } from '@/modules/crypto/components/AddStablecoinDialog';
import { STABLECOIN_OPTIONS } from '@/modules/crypto/components/addTransactionDialog.options';
import { useGetAllCryptoInsights } from '@/modules/crypto/hooks/useGetAllCryptoInsights';
import type { AllCryptoInsightResponse } from '@/modules/crypto/types/responses/allCryptoInsightsResponse';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Eye } from 'lucide-react';

type SortField = 'rank' | 'name' | 'price' | 'change24h' | 'change7d' | 'change30d' | 'balance';
type SortDir = 'asc' | 'desc';

const TETHER_IMAGE_URL =
  STABLECOIN_OPTIONS.find(({ value }) => value === 'usdt')?.imageUrl ?? '/crypto-placeholder.svg';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatCurrency(value: string | null | undefined): string {
  if (value == null) return '—';

  const amount = Number(value);
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : '—';
}

function formatQuantity(value: string): string {
  const quantity = Number(value);
  return Number.isFinite(quantity) ? quantity.toLocaleString('en-US', { maximumFractionDigits: 8 }) : '—';
}

function formatPercentage(value: number | string | null | undefined): string {
  if (value == null) return '—';

  const percentage = Number(value);
  return Number.isFinite(percentage) ? `${percentage > 0 ? '+' : ''}${percentage.toFixed(2)}%` : '—';
}

function getValueClass(value: number | string | null | undefined): string {
  if (value == null || !Number.isFinite(Number(value)) || Number(value) === 0) return 'text-muted-foreground';
  return Number(value) > 0 ? 'text-emerald-400' : 'text-red-400';
}

function getSortValue(crypto: AllCryptoInsightResponse, order: number, field: SortField): number | string | null {
  switch (field) {
    case 'rank':
      return order;
    case 'name':
      return crypto.name ?? crypto.symbol ?? crypto.coingeckoId;
    case 'price':
      return crypto.price.usd === null ? null : Number(crypto.price.usd);
    case 'change24h':
      return crypto.priceChange?.changePercentageIn24h ?? null;
    case 'change7d':
      return crypto.priceChange?.changePercentageIn7d ?? null;
    case 'change30d':
      return crypto.priceChange?.changePercentageIn30d ?? null;
    case 'balance':
      return crypto.balances.usd === null ? null : Number(crypto.balances.usd);
  }
}

const CryptosPage = () => {
  useDocumentTitle('Cryptos');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [stablecoinDialogOpen, setStablecoinDialogOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [appliedSort, setAppliedSort] = useState<{ sortField: SortField; sortDir: SortDir }>({
    sortField: 'rank',
    sortDir: 'asc',
  });
  const { data, isLoading, error, refetch } = useGetAllCryptoInsights();
  const cryptos = data?.cryptos ?? [];
  const direction = appliedSort.sortDir === 'asc' ? 1 : -1;
  const normalizedSearch = search.trim().toLowerCase();

  const filtered = cryptos
    .map((crypto, order) => ({ crypto, order }))
    .filter(({ crypto }) =>
      [crypto.name, crypto.symbol, crypto.coingeckoId]
        .filter((value): value is string => Boolean(value))
        .some((value) => value.toLowerCase().includes(normalizedSearch)),
    )
    .sort((left, right) => {
      const leftValue = getSortValue(left.crypto, left.order, appliedSort.sortField);
      const rightValue = getSortValue(right.crypto, right.order, appliedSort.sortField);

      if (leftValue === null) return rightValue === null ? left.order - right.order : 1;
      if (rightValue === null) return -1;

      const comparison =
        typeof leftValue === 'string' && typeof rightValue === 'string'
          ? leftValue.localeCompare(rightValue)
          : Number(leftValue) - Number(rightValue);

      return comparison === 0 ? left.order - right.order : comparison * direction;
    });

  return (
    <>
      <AddTransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      {stablecoinDialogOpen && (
        <AddStablecoinDialog open={stablecoinDialogOpen} onClose={() => setStablecoinDialogOpen(false)} />
      )}

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Cryptos</h1>
        <div className="flex flex-wrap justify-end gap-2">
          <Button className="bg-[#26A17B] text-white hover:bg-[#218F6B]" onClick={() => setStablecoinDialogOpen(true)}>
            <img
              src={TETHER_IMAGE_URL}
              alt=""
              aria-hidden="true"
              className="size-5 rounded-full object-contain"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = '/crypto-placeholder.svg';
              }}
            />
            Add Stablecoin
          </Button>
          <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
            Add Crypto Transaction
          </Button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Search</span>
          <Input
            placeholder="Name or ticker..."
            value={search}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => setSearch(event.target.value)}
            className="bg-card border-border w-48"
          />
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Sort by</span>
          <Select value={sortField} onValueChange={(value) => setSortField(value as SortField)}>
            <SelectTrigger className="bg-card border-border w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rank">Rank</SelectItem>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="price">Price</SelectItem>
              <SelectItem value="change24h">24h %</SelectItem>
              <SelectItem value="change7d">7d %</SelectItem>
              <SelectItem value="change30d">30d %</SelectItem>
              <SelectItem value="balance">Balance</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Order</span>
          <Select value={sortDir} onValueChange={(value) => setSortDir(value as SortDir)}>
            <SelectTrigger className="bg-card border-border w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">Ascending</SelectItem>
              <SelectItem value="desc">Descending</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          className="bg-blue-600 text-white hover:bg-blue-700"
          onClick={() => setAppliedSort({ sortField, sortDir })}
        >
          Apply
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setSearch('');
            setSortField('rank');
            setSortDir('asc');
            setAppliedSort({ sortField: 'rank', sortDir: 'asc' });
          }}
        >
          Clear
        </Button>
      </div>

      {isLoading ? (
        <div role="status" aria-label="Loading crypto holdings" className="space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-72 w-full rounded-lg" />
        </div>
      ) : error && !data ? (
        <div className="space-y-3">
          <ErrorCard {...getErrorProps(error)} />
          <Button variant="outline" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      ) : (
        <>
          {error && data && (
            <div className="mb-4 space-y-3">
              <ErrorCard {...getErrorProps(error)} />
              <Button variant="outline" onClick={() => void refetch()}>
                Retry
              </Button>
            </div>
          )}
          {data?.valuation && (
            <p role="status" className="text-muted-foreground mb-4 text-sm">
              Pricing is incomplete. {data.valuation.unpricedCryptoCount} crypto
              {data.valuation.unpricedCryptoCount === 1 ? '' : 's'} could not be valued; unavailable values are shown as
              {' —'}.
            </p>
          )}

          <div className="border-border bg-card overflow-x-auto rounded-lg border">
            <Table className="min-w-[1400px] table-fixed">
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground w-12 pl-6 text-center">#</TableHead>
                  <TableHead className="text-muted-foreground min-w-48 pl-4">Crypto</TableHead>
                  <TableHead className="text-muted-foreground text-center">%</TableHead>
                  <TableHead className="text-muted-foreground text-center">Balance</TableHead>
                  <TableHead className="text-muted-foreground text-center">Holdings</TableHead>
                  <TableHead className="border-border text-muted-foreground border-l text-center">Price</TableHead>
                  <TableHead className="text-muted-foreground text-center">24h change</TableHead>
                  <TableHead className="text-muted-foreground text-center">7d change</TableHead>
                  <TableHead className="text-muted-foreground text-center">30d change</TableHead>
                  <TableHead className="border-border text-muted-foreground border-l text-center">Avg Buy</TableHead>
                  <TableHead className="text-muted-foreground text-center">Avg Sell</TableHead>
                  <TableHead className="text-muted-foreground text-center">Realized PnL</TableHead>
                  <TableHead className="text-muted-foreground text-center">Unrealized PnL</TableHead>
                  <TableHead className="text-muted-foreground pr-6 text-center" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow className="border-border hover:bg-transparent">
                    <TableCell colSpan={14} className="text-muted-foreground py-12 text-center">
                      {cryptos.length === 0 ? 'No crypto holdings found' : 'No cryptos match your search'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map(({ crypto }, index) => {
                    const historicalPnl = crypto.historicalSummary?.historicalPnl;
                    const cryptoName = crypto.name ?? crypto.coingeckoId;
                    const cryptoTicker = crypto.symbol ?? '—';

                    return (
                      <TableRow key={crypto.coingeckoId} className="border-border hover:bg-accent/50">
                        <TableCell className="text-muted-foreground pl-6 text-center">{index + 1}</TableCell>
                        <TableCell className="pl-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={crypto.image ?? '/crypto-placeholder.svg'}
                              alt=""
                              className="h-9 w-9 shrink-0 rounded-full object-cover"
                              onError={(event) => {
                                event.currentTarget.onerror = null;
                                event.currentTarget.src = '/crypto-placeholder.svg';
                              }}
                            />
                            <div className="flex flex-col">
                              <span className="font-semibold">{cryptoTicker}</span>
                              <span className="text-muted-foreground text-xs">{cryptoName}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center tabular-nums">
                          {crypto.allocationPercentage === null ? '—' : `${crypto.allocationPercentage.toFixed(2)}%`}
                        </TableCell>
                        <TableCell className="text-center font-semibold tabular-nums">
                          <SensitiveValue>{formatCurrency(crypto.balances.usd)}</SensitiveValue>
                        </TableCell>
                        <TableCell className="text-center tabular-nums">
                          <SensitiveValue>{formatQuantity(crypto.quantity)}</SensitiveValue>
                        </TableCell>
                        <TableCell className="border-border border-l text-center tabular-nums">
                          {formatCurrency(crypto.price.usd)}
                        </TableCell>
                        <TableCell
                          className={`text-center font-medium tabular-nums ${getValueClass(crypto.priceChange?.changePercentageIn24h)}`}
                        >
                          {formatPercentage(crypto.priceChange?.changePercentageIn24h)}
                        </TableCell>
                        <TableCell
                          className={`text-center font-medium tabular-nums ${getValueClass(crypto.priceChange?.changePercentageIn7d)}`}
                        >
                          {formatPercentage(crypto.priceChange?.changePercentageIn7d)}
                        </TableCell>
                        <TableCell
                          className={`text-center font-medium tabular-nums ${getValueClass(crypto.priceChange?.changePercentageIn30d)}`}
                        >
                          {formatPercentage(crypto.priceChange?.changePercentageIn30d)}
                        </TableCell>
                        <TableCell className="border-border border-l text-center tabular-nums">
                          {formatCurrency(crypto.historicalSummary?.averageBuySellPrice.averageBuyPrice)}
                        </TableCell>
                        <TableCell className="text-center tabular-nums">
                          {formatCurrency(crypto.historicalSummary?.averageBuySellPrice.averageSellPrice)}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex flex-col items-center">
                            <span className={`font-medium tabular-nums ${getValueClass(historicalPnl?.realizedNet)}`}>
                              <SensitiveValue>{formatCurrency(historicalPnl?.realizedNet)}</SensitiveValue>
                            </span>
                            <span className="text-muted-foreground text-xs">
                              {formatPercentage(historicalPnl?.realizedPct)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex flex-col items-center">
                            <span className={`font-medium tabular-nums ${getValueClass(historicalPnl?.unrealizedNet)}`}>
                              <SensitiveValue>{formatCurrency(historicalPnl?.unrealizedNet)}</SensitiveValue>
                            </span>
                            <span className="text-muted-foreground text-xs">
                              {formatPercentage(historicalPnl?.unrealizedPct)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="pr-6 text-center">
                          <Button
                            asChild
                            size="sm"
                            variant="ghost"
                            aria-label={`View ${cryptoName} details`}
                            className="hover:bg-accent cursor-pointer gap-1 text-blue-400 hover:text-blue-300"
                          >
                            <Link to={`/cryptos/${crypto.coingeckoId}`}>
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </>
  );
};

export { CryptosPage as Component };
export default CryptosPage;
