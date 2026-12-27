import { useState } from 'react';
import { AddTransactionDialog } from '@/modules/crypto/components/AddTransactionDialog';
import { CryptoTransactionDetailDialog } from '@/modules/crypto/components/CryptoTransactionDetailDialog';
import { useGetCryptoTransactions } from '@/modules/transactions/hooks/useGetCryptoTransactions';
import type { CryptoSortBy, GetCryptoTransactionsParams } from '@/modules/transactions/api/getCryptoTransactions';
import type {
  CryptoTransactionResponse,
  CryptoTransactionType,
} from '@/modules/transactions/types/responses/cryptoTransactionResponse';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { DataTablePagination } from '@/shared/components/DataTablePagination';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { getRangeFilterErrors } from '@/shared/utils/getRangeFilterErrors';
import { formatDateTime } from '@/shared/utils/formatDateTime';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Eye } from 'lucide-react';

const INITIAL_PAGE_SIZE = 10;

function formatAmount(value: string): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return value;

  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function TransactionTableSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading transactions"
      className="border-border bg-card overflow-hidden rounded-lg border"
    >
      <div className="border-border flex items-center gap-4 border-b px-6 py-4">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="ml-auto h-4 w-28" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-12" />
      </div>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="border-border flex items-center gap-4 border-b px-6 py-4">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="ml-auto h-4 w-28" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-12" />
        </div>
      ))}
    </div>
  );
}

export const TransactionsPage = () => {
  useDocumentTitle('Cryptos | Transactions');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<CryptoTransactionResponse | null>(null);
  const [pageSize, setPageSize] = useState(INITIAL_PAGE_SIZE);
  const [sortBy, setSortBy] = useState<CryptoSortBy>('DATE');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [ticker, setTicker] = useState('');
  const [name, setName] = useState('');
  const [transactionType, setTransactionType] = useState<CryptoTransactionType | 'ALL'>('ALL');
  const [netAmountMin, setNetAmountMin] = useState('');
  const [netAmountMax, setNetAmountMax] = useState('');
  const [exchange, setExchange] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [appliedFilters, setAppliedFilters] = useState<GetCryptoTransactionsParams>({
    page: 0,
    size: INITIAL_PAGE_SIZE,
    sortBy: 'DATE',
    sortOrder: 'DESC',
  });

  const validationErrors = getRangeFilterErrors(netAmountMin, netAmountMax, dateFrom, dateTo, 'amount');
  const { data, isLoading, error, refetch } = useGetCryptoTransactions(appliedFilters);
  const transactions = data?.content ?? [];

  const handleApply = () => {
    if (Object.keys(validationErrors).length > 0) return;

    setAppliedFilters({
      page: 0,
      size: pageSize,
      sortBy,
      sortOrder,
      ticker: ticker.trim() || undefined,
      name: name.trim() || undefined,
      transactionType: transactionType === 'ALL' ? undefined : transactionType,
      netAmountGreaterThan: netAmountMin || undefined,
      netAmountLessThan: netAmountMax || undefined,
      exchange: exchange.trim() || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    });
  };

  const handleClear = () => {
    setTicker('');
    setName('');
    setTransactionType('ALL');
    setNetAmountMin('');
    setNetAmountMax('');
    setExchange('');
    setDateFrom('');
    setDateTo('');
    setSortBy('DATE');
    setSortOrder('DESC');
    setAppliedFilters({
      page: 0,
      size: pageSize,
      sortBy: 'DATE',
      sortOrder: 'DESC',
    });
  };

  const handlePageSizeChange = (newSize: string) => {
    const size = Number(newSize);
    setPageSize(size);
    setAppliedFilters((previous) => ({ ...previous, page: 0, size }));
  };

  return (
    <>
      <AddTransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      <CryptoTransactionDetailDialog transaction={selectedTransaction} onClose={() => setSelectedTransaction(null)} />

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Transaction
        </Button>
      </div>

      <form
        className="border-border bg-card mb-4 space-y-4 rounded-lg border p-4"
        onSubmit={(event) => {
          event.preventDefault();
          handleApply();
        }}
      >
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="crypto-transaction-ticker" className="text-muted-foreground text-xs">
              Ticker
            </label>
            <Input
              id="crypto-transaction-ticker"
              placeholder="e.g. BTC"
              value={ticker}
              onChange={(event) => setTicker(event.target.value)}
              className="bg-background border-border w-32"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="crypto-transaction-name" className="text-muted-foreground text-xs">
              Crypto name
            </label>
            <Input
              id="crypto-transaction-name"
              placeholder="e.g. Bitcoin"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="bg-background border-border w-40"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="crypto-transaction-type" className="text-muted-foreground text-xs">
              Type
            </label>
            <Select
              value={transactionType}
              onValueChange={(value) => setTransactionType(value as CryptoTransactionType | 'ALL')}
            >
              <SelectTrigger id="crypto-transaction-type" className="bg-background border-border w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All</SelectItem>
                <SelectItem value="BUY">Buy</SelectItem>
                <SelectItem value="SELL">Sell</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="crypto-transaction-exchange" className="text-muted-foreground text-xs">
              Exchange
            </label>
            <Input
              id="crypto-transaction-exchange"
              placeholder="e.g. Binance"
              value={exchange}
              onChange={(event) => setExchange(event.target.value)}
              className="bg-background border-border w-36"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="crypto-transaction-amount-min" className="text-muted-foreground text-xs">
              Net amount (native currency) ≥
            </label>
            <Input
              id="crypto-transaction-amount-min"
              type="number"
              step="any"
              placeholder="0.00"
              value={netAmountMin}
              onChange={(event) => setNetAmountMin(event.target.value)}
              className="bg-background border-border w-40"
            />
            <div className="h-5" />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="crypto-transaction-amount-max" className="text-muted-foreground text-xs">
              Net amount (native currency) ≤
            </label>
            <Input
              id="crypto-transaction-amount-max"
              type="number"
              step="any"
              placeholder="0.00"
              value={netAmountMax}
              onChange={(event) => setNetAmountMax(event.target.value)}
              className="bg-background border-border w-40"
            />
            <div className="h-5">
              {validationErrors.value && <span className="text-xs text-red-400">{validationErrors.value}</span>}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="crypto-transaction-date-from" className="text-muted-foreground text-xs">
              Date from
            </label>
            <Input
              id="crypto-transaction-date-from"
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
              className="bg-background border-border w-40"
            />
            <div className="h-5" />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="crypto-transaction-date-to" className="text-muted-foreground text-xs">
              Date to
            </label>
            <Input
              id="crypto-transaction-date-to"
              type="date"
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
              className="bg-background border-border w-40"
            />
            <div className="h-5">
              {validationErrors.date && <span className="text-xs text-red-400">{validationErrors.date}</span>}
            </div>
          </div>
        </div>

        <div className="border-border flex flex-wrap items-end gap-3 border-t pt-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="crypto-transaction-sort-by" className="text-muted-foreground text-xs">
              Sort by
            </label>
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as CryptoSortBy)}>
              <SelectTrigger id="crypto-transaction-sort-by" className="bg-background border-border w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DATE">Date</SelectItem>
                <SelectItem value="TICKER">Ticker</SelectItem>
                <SelectItem value="NAME">Name</SelectItem>
                <SelectItem value="TRANSACTION_TYPE">Type</SelectItem>
                <SelectItem value="NET_AMOUNT">Net Amount</SelectItem>
                <SelectItem value="EXCHANGE">Exchange</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="crypto-transaction-sort-direction" className="text-muted-foreground text-xs">
              Direction
            </label>
            <Select value={sortOrder} onValueChange={(value) => setSortOrder(value as 'ASC' | 'DESC')}>
              <SelectTrigger id="crypto-transaction-sort-direction" className="bg-background border-border w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ASC">Ascending</SelectItem>
                <SelectItem value="DESC">Descending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            className="bg-blue-600 text-white hover:bg-blue-700"
            disabled={Object.keys(validationErrors).length > 0}
          >
            Apply
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="text-muted-foreground hover:text-foreground hover:bg-accent"
            onClick={handleClear}
          >
            Clear filters
          </Button>
        </div>
      </form>

      {isLoading && <TransactionTableSkeleton />}
      {!isLoading && error && (
        <div className="space-y-3">
          <ErrorCard {...getErrorProps(error)} />
          <Button variant="outline" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      )}
      {!isLoading && !error && transactions.length === 0 && (
        <p className="text-muted-foreground py-12 text-center">No transactions found.</p>
      )}
      {!isLoading && !error && transactions.length > 0 && (
        <div className="border-border bg-card overflow-hidden rounded-lg border">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground w-44 pl-6">Date</TableHead>
                <TableHead className="text-muted-foreground w-24">Ticker</TableHead>
                <TableHead className="text-muted-foreground">Name</TableHead>
                <TableHead className="text-muted-foreground w-20">Type</TableHead>
                <TableHead className="text-muted-foreground w-48 text-right">Net Amount</TableHead>
                <TableHead className="text-muted-foreground w-36">Exchange</TableHead>
                <TableHead className="text-muted-foreground w-24 pr-6 text-right" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id} className="border-border hover:bg-accent/50">
                  <TableCell className="text-muted-foreground pl-6">{formatDateTime(transaction.date)}</TableCell>
                  <TableCell className="font-medium">{transaction.ticker}</TableCell>
                  <TableCell className="text-muted-foreground">{transaction.name}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        transaction.transactionType === 'BUY'
                          ? 'bg-emerald-400/10 text-emerald-400'
                          : 'bg-red-400/10 text-red-400'
                      }`}
                    >
                      {transaction.transactionType}
                    </span>
                  </TableCell>
                  <TableCell className="w-48 text-right font-semibold">
                    {transaction.currency} <SensitiveValue>{formatAmount(transaction.netAmount)}</SensitiveValue>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{transaction.exchange}</TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label={`View ${transaction.name} transaction details`}
                      className="hover:bg-accent gap-1 text-blue-400 hover:text-blue-300"
                      onClick={() => setSelectedTransaction(transaction)}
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
              onPageChange={(page) => setAppliedFilters((previous) => ({ ...previous, page }))}
              onPageSizeChange={handlePageSizeChange}
            />
          )}
        </div>
      )}
    </>
  );
};

export { TransactionsPage as Component };
