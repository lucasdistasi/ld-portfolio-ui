import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useGetCedearsInsights } from '@/modules/cedears/hooks/useGetCedearsInsights';
import { usePostTransaction } from '@/modules/cedears/hooks/usePostTransaction';
import { AddTransactionDialog } from '@/modules/cedears/components/AddTransactionDialog';
import type { TransactionForm } from '@/modules/cedears/schemas/transaction.schema';
import type { CedearsCurrency } from '@/modules/cedears/types/responses/topCedearResponse';
import { sortByBalance } from '@/modules/cedears/utils/sortByBalance';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { Eye } from 'lucide-react';
import { useBackToState } from '@/shared/hooks/useBackToState';

const amountColumnClass = 'min-w-[9rem] text-center';
const percentageColumnClass = 'min-w-[5.5rem] text-center';

const formatPrice = (val: string | null | undefined, locale: string) =>
  val != null && val.trim() !== '' ? `$${Number(val).toLocaleString(locale, { minimumFractionDigits: 2 })}` : '-';

const formatBalance = (val: string | null | undefined, locale: string) =>
  val != null && val.trim() !== '' ? `$${Number(val).toLocaleString(locale, { minimumFractionDigits: 2 })}` : '-';

const formatSensitivePnl = (val: string | null | undefined, locale: string) =>
  val != null && val.trim() !== '' ? <SensitiveValue>{formatPrice(val, locale)}</SensitiveValue> : '-';

const changeColor = (val: number) => {
  if (val > 0) return 'text-emerald-400';
  if (val < 0) return 'text-red-400';
  return 'text-muted-foreground';
};

const changeSign = (val: number) => (val > 0 ? '+' : '');

const formatPercentage = (val: string | null | undefined, locale: string) => {
  if (val == null || val.trim() === '') return '-';

  const percentage = Number(val);
  return Number.isFinite(percentage)
    ? `${changeSign(percentage)}${percentage.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`
    : '-';
};

const formatPnlColor = (val: string | null | undefined) => {
  if (val == null || val.trim() === '' || !Number.isFinite(Number(val))) return 'text-muted-foreground';

  return changeColor(Number(val));
};

const CedearsPage = () => {
  useDocumentTitle('CEDEARs');
  const backToState = useBackToState('CEDEARs');

  const [search, setSearch] = useState('');
  const [currency, setCurrency] = useState<CedearsCurrency>('ARS');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { mutateAsync } = usePostTransaction();
  const { data, isLoading, isFetching, error } = useGetCedearsInsights();
  const currencyKey = currency === 'ARS' ? 'ars' : 'usd';
  const locale = currency === 'ARS' ? 'es-AR' : 'en-US';

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <>
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">CEDEARs</h1>
        </div>
        <ErrorCard {...getErrorProps(error)} />
      </>
    );
  }

  const list = sortByBalance(data ?? [], (cedear) => cedear.balance[currencyKey]);

  const filtered = list.filter((c) => {
    const q = search.toLowerCase();
    return c.ticker.toLowerCase().includes(q);
  });

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">CEDEARs</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Cedear Transaction
        </Button>
      </div>

      <AddTransactionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onAdd={async (data: TransactionForm) => {
          await mutateAsync({
            ticker: data.ticker,
            quantity: Number(data.quantity),
            type: data.type,
            subtotal: Number(data.subtotal),
            taxes: Object.fromEntries((data.taxes ?? []).map((t) => [t.name, Number(t.amount)])),
            brokerId: data.brokerId,
            date: data.date,
          });
        }}
      />

      {list.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center">No cedears found</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-end gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs">Search</span>
              <Input
                aria-label="Search CEDEARs by ticker"
                placeholder="Ticker..."
                value={search}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                className="bg-card border-border w-48"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs">Currency</span>
              <div className="flex gap-1">
                {(['ARS', 'USD'] as const).map((value) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={currency === value ? 'default' : 'ghost'}
                    className={
                      currency === value
                        ? `${value === 'ARS' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-emerald-600 hover:bg-emerald-700'} text-white`
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    }
                    aria-pressed={currency === value}
                    onClick={() => setCurrency(value)}
                  >
                    {value}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div
            className={`border-border bg-card overflow-hidden rounded-lg border ${isFetching && data ? 'opacity-60 transition-opacity duration-200' : ''}`}
          >
            <Table className="min-w-[1360px] table-fixed">
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground w-8 pl-6 text-center">#</TableHead>
                  <TableHead className="text-muted-foreground pl-6">Ticker</TableHead>
                  <TableHead className="border-border text-muted-foreground border-l text-center">Holdings</TableHead>
                  <TableHead className="text-muted-foreground text-center">%</TableHead>
                  <TableHead className={amountColumnClass}>
                    <span className="text-muted-foreground">Balance</span>
                  </TableHead>
                  <TableHead className={`${amountColumnClass} border-border border-l`}>
                    <span className="text-muted-foreground">Price</span>
                  </TableHead>
                  <TableHead className={percentageColumnClass}>
                    <span className="text-muted-foreground">24h</span>
                  </TableHead>
                  <TableHead className={`${amountColumnClass} border-border border-l`}>
                    <span className="text-muted-foreground">Avg Buy</span>
                  </TableHead>
                  <TableHead className={amountColumnClass}>
                    <span className="text-muted-foreground">Avg Sell</span>
                  </TableHead>
                  <TableHead className={amountColumnClass}>
                    <span className="text-muted-foreground">Realized PnL</span>
                  </TableHead>
                  <TableHead className={amountColumnClass}>
                    <span className="text-muted-foreground">Unrealized PnL</span>
                  </TableHead>
                  <TableHead className="border-border text-muted-foreground border-l text-center">Ratio</TableHead>
                  <TableHead className="border-border text-muted-foreground border-l pr-6 text-center" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow className="border-border hover:bg-transparent">
                    <TableCell colSpan={13} className="text-muted-foreground py-12 text-center">
                      No cedears match your search
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((cedear, index) => {
                    const averageBuyPrice = cedear.historicalSummary?.averageBuySellPrice?.averageBuyPrice;
                    const averageSellPrice = cedear.historicalSummary?.averageBuySellPrice?.averageSellPrice;
                    const historicalPnl = cedear.historicalSummary?.historicalPnl?.[currencyKey];
                    const dailyChange = cedear.lastDayPercentageChange[currencyKey];

                    return (
                      <TableRow key={cedear.ticker} className="border-border hover:bg-accent/50">
                        <TableCell className="text-muted-foreground pl-6 text-center text-xs">{index + 1}</TableCell>
                        <TableCell className="pl-6 font-medium">{cedear.ticker}</TableCell>
                        <TableCell className="border-border text-muted-foreground border-l text-center">
                          <SensitiveValue>{cedear.quantity}</SensitiveValue>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-center">
                          {cedear.percentage[currencyKey].toFixed(1)}%
                        </TableCell>
                        <TableCell className={`${amountColumnClass} font-semibold`}>
                          <SensitiveValue>{formatBalance(cedear.balance[currencyKey], locale)}</SensitiveValue>
                        </TableCell>
                        <TableCell className={`${amountColumnClass} border-border border-l`}>
                          {formatPrice(cedear.currentPrice[currencyKey], locale)}
                        </TableCell>
                        <TableCell className={`${percentageColumnClass} font-medium ${changeColor(dailyChange)}`}>
                          {changeSign(dailyChange)}
                          {dailyChange.toFixed(2)}%
                        </TableCell>
                        <TableCell className={`${amountColumnClass} border-border border-l`}>
                          {formatPrice(averageBuyPrice?.[currencyKey], locale)}
                        </TableCell>
                        <TableCell className={amountColumnClass}>
                          {formatPrice(averageSellPrice?.[currencyKey], locale)}
                        </TableCell>
                        <TableCell className={amountColumnClass}>
                          <div className="flex flex-col items-center">
                            <span className={`font-medium ${formatPnlColor(historicalPnl?.realizedNet)}`}>
                              {formatSensitivePnl(historicalPnl?.realizedNet, locale)}
                            </span>
                            <span className="text-muted-foreground text-xs">
                              {formatPercentage(historicalPnl?.realizedPct, locale)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className={amountColumnClass}>
                          <div className="flex flex-col items-center">
                            <span className={`font-medium ${formatPnlColor(historicalPnl?.unrealizedNet)}`}>
                              {formatSensitivePnl(historicalPnl?.unrealizedNet, locale)}
                            </span>
                            <span className="text-muted-foreground text-xs">
                              {formatPercentage(historicalPnl?.unrealizedPct, locale)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="border-border text-muted-foreground border-l text-center">
                          {cedear.ratio != null ? `${cedear.ratio}:1` : '-'}
                        </TableCell>
                        <TableCell className="border-border border-l pr-6 text-center">
                          <Link to={`/cedears/${cedear.ticker}`} state={backToState}>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="hover:bg-accent cursor-pointer gap-1 text-blue-400 hover:text-blue-300"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </Button>
                          </Link>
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

export { CedearsPage as Component };
export default CedearsPage;
