import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useGetCedearsInsights } from '@/modules/cedears/hooks/useGetCedearsInsights';
import { usePostTransaction } from '@/modules/cedears/hooks/usePostTransaction';
import { AddTransactionDialog } from '@/modules/cedears/components/AddTransactionDialog';
import type { TransactionForm } from '@/modules/cedears/schemas/transaction.schema';
import type { CedearsCurrency } from '@/modules/cedears/types/responses/topCedearResponse';

const formatPrice = (val: string, locale: string) =>
  val ? `$${Number(val).toLocaleString(locale, { minimumFractionDigits: 2 })}` : '-';

const formatBalance = (val: string, locale: string) =>
  val ? `$${Number(val).toLocaleString(locale, { minimumFractionDigits: 2 })}` : '-';

const changeColor = (val: number) =>
  val > 0 ? 'text-emerald-400' : val < 0 ? 'text-red-400' : 'text-muted-foreground';

const changeSign = (val: number) => (val > 0 ? '+' : '');

const CedearsPage = () => {
  useDocumentTitle('CEDEARs');

  const [search, setSearch] = useState('');
  const [currency, setCurrency] = useState<CedearsCurrency>('ARS');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { mutateAsync } = usePostTransaction();
  const { data, isLoading, isFetching, error } = useGetCedearsInsights(currency);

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

  const list = data ?? [];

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
              <Select value={currency} onValueChange={(v) => setCurrency(v as CedearsCurrency)}>
                <SelectTrigger aria-label="Currency" className="bg-card border-border w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ARS">ARS</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div
            className={`border-border bg-card overflow-hidden rounded-lg border ${isFetching && data ? 'opacity-60 transition-opacity duration-200' : ''}`}
          >
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground w-8 pl-6 text-center">#</TableHead>
                  <TableHead className="text-muted-foreground pl-6">Ticker</TableHead>
                  <TableHead className="text-muted-foreground text-center">% Alloc</TableHead>
                  <TableHead className="text-muted-foreground text-center">Qty</TableHead>
                  <TableHead className="bg-blue-500/5 text-center">
                    <span className="font-semibold text-blue-400">ARS</span>{' '}
                    <span className="text-muted-foreground">Balance</span>
                  </TableHead>
                  <TableHead className="bg-emerald-500/5 text-center">
                    <span className="font-semibold text-emerald-400">USD</span>{' '}
                    <span className="text-muted-foreground">Balance</span>
                  </TableHead>
                  <TableHead className="bg-blue-500/5 text-center">
                    <span className="font-semibold text-blue-400">ARS</span>{' '}
                    <span className="text-muted-foreground">Price</span>
                  </TableHead>
                  <TableHead className="bg-emerald-500/5 text-center">
                    <span className="font-semibold text-emerald-400">USD</span>{' '}
                    <span className="text-muted-foreground">Price</span>
                  </TableHead>
                  <TableHead className="bg-blue-500/5 text-center">
                    <span className="font-semibold text-blue-400">ARS</span>{' '}
                    <span className="text-muted-foreground">24h</span>
                  </TableHead>
                  <TableHead className="bg-emerald-500/5 text-center">
                    <span className="font-semibold text-emerald-400">USD</span>{' '}
                    <span className="text-muted-foreground">24h</span>
                  </TableHead>
                  <TableHead className="text-muted-foreground text-center">Ratio</TableHead>
                  <TableHead className="text-muted-foreground pr-6 text-center" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow className="border-border hover:bg-transparent">
                    <TableCell colSpan={12} className="text-muted-foreground py-12 text-center">
                      No cedears match your search
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((cedear, index) => {
                    const arsPrice = cedear.currentPrice.ars;
                    const usdPrice = cedear.currentPrice.usd;
                    const arsBalance = cedear.balance.ars;
                    const usdBalance = cedear.balance.usd;
                    const arsChange = cedear.lastDayPercentageChange.ars;
                    const usdChange = cedear.lastDayPercentageChange.usd;

                    return (
                      <TableRow key={cedear.ticker} className="border-border hover:bg-accent/50">
                        <TableCell className="text-muted-foreground pl-6 text-center text-xs">{index + 1}</TableCell>
                        <TableCell className="pl-6 font-medium">{cedear.ticker}</TableCell>
                        <TableCell className="text-muted-foreground text-center">
                          {cedear.percentage.toFixed(1)}%
                        </TableCell>
                        <TableCell className="text-muted-foreground text-center">{cedear.quantity}</TableCell>
                        <TableCell className="bg-blue-500/5 text-center font-semibold">
                          {formatBalance(arsBalance, 'es-AR')}
                        </TableCell>
                        <TableCell className="bg-emerald-500/5 text-center font-semibold">
                          {formatBalance(usdBalance, 'en-US')}
                        </TableCell>
                        <TableCell className="bg-blue-500/5 text-center">{formatPrice(arsPrice, 'es-AR')}</TableCell>
                        <TableCell className="bg-emerald-500/5 text-center">{formatPrice(usdPrice, 'en-US')}</TableCell>
                        <TableCell className={`text-center font-medium ${changeColor(arsChange)} bg-blue-500/5`}>
                          {changeSign(arsChange)}
                          {arsChange.toFixed(2)}%
                        </TableCell>
                        <TableCell className={`text-center font-medium ${changeColor(usdChange)} bg-emerald-500/5`}>
                          {changeSign(usdChange)}
                          {usdChange.toFixed(2)}%
                        </TableCell>
                        <TableCell className="text-muted-foreground text-center">
                          {cedear.ratio != null ? `${cedear.ratio}:1` : '-'}
                        </TableCell>
                        <TableCell className="pr-6 text-center">
                          <Link to={`/cedears/${cedear.ticker}`}>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="hover:bg-accent cursor-pointer text-blue-400 hover:text-blue-300"
                            >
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

export default CedearsPage;
