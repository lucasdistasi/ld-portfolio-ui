import { type ChangeEvent, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { Checkbox } from '@/shared/shadcn/components/ui/checkbox';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { DataTablePagination } from '@/shared/components/DataTablePagination';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useGetCedearTransactions } from '@/modules/transactions/hooks/useGetCedearTransactions';
import { usePostTransaction } from '@/modules/cedears/hooks/usePostTransaction';
import { AddTransactionDialog } from '@/modules/cedears/components/AddTransactionDialog';
import { CedearTransactionDetailDialog } from '@/modules/cedears/components/CedearTransactionDetailDialog';
import type { CedearSortBy, GetCedearTransactionsParams } from '@/modules/transactions/api/getCedearTransactions';
import type { CedearTransactionResponse } from '@/modules/transactions/types/responses/cedearTransactionResponse';
import { useQueryClient } from '@tanstack/react-query';
import { getRangeFilterErrors } from '@/shared/utils/getRangeFilterErrors';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { Eye } from 'lucide-react';

type SortField = CedearSortBy;
type SortDir = 'asc' | 'desc';

function fmtCurrency(value: string | null | undefined) {
  if (value == null) return '—';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function fmtDate(dateStr: string) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr));
}

export const TransactionsPage = () => {
  useDocumentTitle('Cedears | Transactions');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<CedearTransactionResponse | null>(null);
  const queryClient = useQueryClient();
  const { mutateAsync: addTransaction } = usePostTransaction();

  const [sortField, setSortField] = useState<SortField>('DATE');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const [ticker, setTicker] = useState('');
  const [transactionType, setTransactionType] = useState<'BUY' | 'SELL' | 'ALL'>('ALL');
  const [broker, setBroker] = useState('');
  const [qtyMin, setQtyMin] = useState('');
  const [qtyMax, setQtyMax] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [splitAdjusted, setSplitAdjusted] = useState(false);

  const validationErrors = getRangeFilterErrors(qtyMin, qtyMax, dateFrom, dateTo, 'quantity');

  const [pageSize, setPageSize] = useState(10);
  const [appliedFilters, setAppliedFilters] = useState<GetCedearTransactionsParams>({
    page: 0,
    size: 10,
  });

  const handlePageSizeChange = (newSize: string) => {
    const size = Number(newSize);
    setPageSize(size);
    setAppliedFilters((prev) => ({ ...prev, page: 0, size }));
  };

  const { data, isLoading, error } = useGetCedearTransactions(appliedFilters);
  const transactions = data?.content ?? [];

  const hasNoActiveFilters =
    !appliedFilters.ticker &&
    !appliedFilters.transactionType &&
    !appliedFilters.broker &&
    !appliedFilters.fromDate &&
    !appliedFilters.toDate &&
    appliedFilters.splitAdjusted == null &&
    appliedFilters.minQuantity == null &&
    appliedFilters.maxQuantity == null;

  const isEmptySystem = hasNoActiveFilters && !!data && data.totalElements === 0;

  const handleApply = () => {
    if (Object.keys(validationErrors).length > 0) return;
    setAppliedFilters({
      page: 0,
      size: pageSize,
      sortBy: sortField,
      sortOrder: sortDir.toUpperCase() as 'ASC' | 'DESC',
      ticker: ticker || undefined,
      transactionType: transactionType !== 'ALL' ? transactionType : undefined,
      broker: broker || undefined,
      fromDate: dateFrom || undefined,
      toDate: dateTo || undefined,
      splitAdjusted: splitAdjusted || undefined,
      minQuantity: qtyMin ? Number(qtyMin) : undefined,
      maxQuantity: qtyMax ? Number(qtyMax) : undefined,
    });
  };

  const handleClear = () => {
    setTicker('');
    setTransactionType('ALL');
    setBroker('');
    setQtyMin('');
    setQtyMax('');
    setDateFrom('');
    setDateTo('');
    setSplitAdjusted(false);
    setSortField('DATE');
    setSortDir('desc');
    setAppliedFilters({ page: 0, size: pageSize });
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Cedear Transaction
        </Button>
      </div>

      <AddTransactionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onAdd={async (data) => {
          await addTransaction({
            ticker: data.ticker,
            quantity: Number(data.quantity),
            type: data.type,
            subtotal: Number(data.subtotal),
            taxes: Object.fromEntries((data.taxes ?? []).map((t) => [t.name, Number(t.amount)])),
            brokerId: data.brokerId,
            date: data.date,
          });

          void queryClient.invalidateQueries({ queryKey: ['getCedearTransactions'] });
        }}
      />
      <CedearTransactionDetailDialog transaction={selectedTransaction} onClose={() => setSelectedTransaction(null)} />

      <div className="border-border bg-card mb-4 space-y-4 rounded-lg border p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="cedear-transaction-ticker" className="text-muted-foreground text-xs">
              Ticker
            </label>
            <Input
              id="cedear-transaction-ticker"
              placeholder="e.g. SPY"
              value={ticker}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setTicker(e.target.value)}
              className="bg-background border-border w-32"
            />
            <div className="h-5" />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cedear-transaction-broker" className="text-muted-foreground text-xs">
              Broker
            </label>
            <Input
              id="cedear-transaction-broker"
              placeholder="e.g. IOL"
              value={broker}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setBroker(e.target.value)}
              className="bg-background border-border w-36"
            />
            <div className="h-5" />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cedear-transaction-type" className="text-muted-foreground text-xs">
              Type
            </label>
            <Select value={transactionType} onValueChange={(v) => setTransactionType(v as 'BUY' | 'SELL' | 'ALL')}>
              <SelectTrigger id="cedear-transaction-type" className="bg-background border-border w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All</SelectItem>
                <SelectItem value="BUY">Buy</SelectItem>
                <SelectItem value="SELL">Sell</SelectItem>
              </SelectContent>
            </Select>
            <div className="h-5" />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="cedear-transaction-quantity-min" className="text-muted-foreground text-xs">
              Qty ≥
            </label>
            <Input
              id="cedear-transaction-quantity-min"
              type="number"
              placeholder="0"
              value={qtyMin}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setQtyMin(e.target.value)}
              className="bg-background border-border w-28"
            />
            <div className="h-5" />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cedear-transaction-quantity-max" className="text-muted-foreground text-xs">
              Qty ≤
            </label>
            <Input
              id="cedear-transaction-quantity-max"
              type="number"
              placeholder="0"
              value={qtyMax}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setQtyMax(e.target.value)}
              className="bg-background border-border w-28"
            />
            <div className="h-5">
              {validationErrors.value && <span className="text-xs text-red-400">{validationErrors.value}</span>}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cedear-transaction-date-from" className="text-muted-foreground text-xs">
              Date from
            </label>
            <Input
              id="cedear-transaction-date-from"
              type="date"
              value={dateFrom}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setDateFrom(e.target.value)}
              className="bg-background border-border w-40"
            />
            <div className="h-5" />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cedear-transaction-date-to" className="text-muted-foreground text-xs">
              Date to
            </label>
            <Input
              id="cedear-transaction-date-to"
              type="date"
              value={dateTo}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setDateTo(e.target.value)}
              className="bg-background border-border w-40"
            />
            <div className="h-5">
              {validationErrors.date && <span className="text-xs text-red-400">{validationErrors.date}</span>}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">&nbsp;</span>
            <div className="flex items-center gap-2">
              <Checkbox
                id="split-adjusted"
                checked={splitAdjusted}
                onCheckedChange={(checked) => setSplitAdjusted(checked === true)}
              />
              <label htmlFor="split-adjusted" className="text-muted-foreground cursor-pointer text-xs leading-none">
                Split adjusted
              </label>
            </div>
            <div className="h-5" />
          </div>
        </div>

        <div className="border-border flex flex-wrap items-end gap-3 border-t pt-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="cedear-transaction-sort-by" className="text-muted-foreground text-xs">
              Sort by
            </label>
            <Select value={sortField} onValueChange={(v) => setSortField(v as SortField)}>
              <SelectTrigger id="cedear-transaction-sort-by" className="bg-background border-border w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DATE">Date</SelectItem>
                <SelectItem value="TICKER">Ticker</SelectItem>
                <SelectItem value="QUANTITY">Quantity</SelectItem>
                <SelectItem value="ARS_COST_BASIS">ARS Cost Basis</SelectItem>
                <SelectItem value="USD_COST_BASIS">USD Cost Basis</SelectItem>
                <SelectItem value="BROKER">Broker</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cedear-transaction-sort-direction" className="text-muted-foreground text-xs">
              Direction
            </label>
            <Select value={sortDir} onValueChange={(v) => setSortDir(v as SortDir)}>
              <SelectTrigger id="cedear-transaction-sort-direction" className="bg-background border-border w-32">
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
            disabled={Object.keys(validationErrors).length > 0 || !data || isEmptySystem}
            onClick={handleApply}
          >
            Apply
          </Button>
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground hover:bg-accent"
            onClick={handleClear}
          >
            Clear filters
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-label="Loading transactions"
          className="border-border bg-card overflow-hidden rounded-lg border"
        >
          <div className="space-y-0">
            <div className="border-border flex items-center gap-4 border-b px-6 py-4">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="ml-auto h-4 w-20" />
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-24" />
            </div>
            {Array.from({ length: 6 }, () => crypto.randomUUID()).map((id) => (
              <div key={id} className="border-border flex items-center gap-4 border-b px-6 py-4">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="ml-auto h-4 w-20" />
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mx-auto h-5 w-12 rounded-full" />
              </div>
            ))}
          </div>
          <div className="border-border flex items-center justify-between border-t px-6 py-3">
            <div className="flex items-center gap-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-8 w-20" />
            </div>
            <div className="flex items-center gap-1">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-8" />
            </div>
          </div>
        </div>
      ) : error ? (
        <ErrorCard {...getErrorProps(error)} />
      ) : transactions.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center">No transactions found</p>
      ) : (
        <div className="border-border bg-card overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground w-44 pl-6">Date</TableHead>
                <TableHead className="text-muted-foreground w-24">Ticker</TableHead>
                <TableHead className="text-muted-foreground w-20">Type</TableHead>
                <TableHead className="text-muted-foreground w-20 text-right">Qty</TableHead>
                <TableHead className="text-muted-foreground w-36 text-right">ARS Cost Basis</TableHead>
                <TableHead className="text-muted-foreground w-36 text-right">USD Cost Basis</TableHead>
                <TableHead className="text-muted-foreground w-28 text-right">CCL</TableHead>
                <TableHead className="text-muted-foreground w-28">Broker</TableHead>
                <TableHead className="text-muted-foreground w-24 text-center">Split Adj.</TableHead>
                <TableHead className="text-muted-foreground w-24 pr-6 text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id} className="border-border hover:bg-accent/50">
                  <TableCell className="text-muted-foreground pl-6">{fmtDate(tx.date)}</TableCell>
                  <TableCell className="font-medium">{tx.ticker}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        tx.transactionType === 'BUY'
                          ? 'bg-emerald-400/10 text-emerald-400'
                          : 'bg-red-400/10 text-red-400'
                      }`}
                    >
                      {tx.transactionType}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    <SensitiveValue>{tx.quantity}</SensitiveValue>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    <span className="text-blue-400">ARS</span>{' '}
                    <SensitiveValue>{fmtCurrency(tx.arsCostBasis)}</SensitiveValue>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    <span className="text-emerald-400">USD</span>{' '}
                    <SensitiveValue>{fmtCurrency(tx.usdCostBasis)}</SensitiveValue>
                  </TableCell>
                  <TableCell className="text-right font-semibold">{fmtCurrency(tx.ccl)}</TableCell>
                  <TableCell className="text-muted-foreground">{tx.broker}</TableCell>
                  <TableCell className="text-center">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        tx.splitAdjusted ? 'bg-amber-400/10 text-amber-400' : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {tx.splitAdjusted ? 'Yes' : 'No'}
                    </span>
                  </TableCell>
                  <TableCell className="pr-6 text-center">
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`View transaction ${tx.id}`}
                      className="hover:bg-accent gap-1 text-blue-400 hover:text-blue-300"
                      onClick={() => setSelectedTransaction(tx)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {data && (
            <DataTablePagination
              page={appliedFilters.page ?? 0}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              pageSize={pageSize}
              currentCount={transactions.length}
              onPageChange={(page) => setAppliedFilters((prev) => ({ ...prev, page }))}
              onPageSizeChange={handlePageSizeChange}
            />
          )}
        </div>
      )}
    </>
  );
};
