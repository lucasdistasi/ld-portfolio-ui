import { useState, useMemo, type ChangeEvent } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Eye, Loader2 } from 'lucide-react';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { getPageNumbers } from '@/shared/utils/getPageNumbers';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useGetGoldTransactions } from '@/modules/transactions/hooks/useGetGoldTransactions';
import type { GetGoldTransactionsParams } from '@/modules/transactions/api/getGoldTransactions';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse';
import { useQueryClient } from '@tanstack/react-query';
import { usePostGoldItem } from '../hooks/usePostGoldItem';
import type { PageResponse } from '@/shared/types/pageResponse';
import { AddGoldTransactionDialog } from '../components/AddGoldTransactionDialog';
import { ItemDetailDialog } from '../components/ItemDetailDialog';

type SortField = 'date' | 'arsPrice' | 'usdPrice';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE_OPTIONS = [10, 15, 20];

function fmt(value: number | null | undefined) {
  if (value == null) return '—';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const TransactionsPage = () => {
  useDocumentTitle('Gold | Transactions');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<GoldTransactionResponse | null>(null);
  const queryClient = useQueryClient();
  const { mutateAsync } = usePostGoldItem();

  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const [priceCurrency, setPriceCurrency] = useState('USD');
  const [paymentCurrency, setPaymentCurrency] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const validationErrors = useMemo(() => {
    const errors: { price?: string; date?: string } = {};
    if (priceMin && priceMax && Number(priceMin) > Number(priceMax)) {
      errors.price = 'Min price must be less than or equal to max price';
    }
    if (dateFrom && dateTo && dateFrom > dateTo) {
      errors.date = 'From date must be on or before to date';
    }
    return errors;
  }, [priceMin, priceMax, dateFrom, dateTo]);

  const [pageSize, setPageSize] = useState(10);

  const [appliedFilters, setAppliedFilters] = useState<GetGoldTransactionsParams>({
    page: 0,
    size: 10,
  });

  const handlePageSizeChange = (newSize: string) => {
    const size = Number(newSize);
    setPageSize(size);
    setAppliedFilters((prev) => ({ ...prev, page: 0, size }));
  };

  const { data, isLoading, error } = useGetGoldTransactions(appliedFilters);
  const transactions = data?.content ?? [];

  const hasNoActiveFilters =
    !appliedFilters.currency &&
    appliedFilters.minPrice == null &&
    appliedFilters.maxPrice == null &&
    !appliedFilters.fromDate &&
    !appliedFilters.toDate &&
    !appliedFilters.transactionCurrency;

  const isEmptySystem = hasNoActiveFilters && !!data && data.totalElements === 0;

  const handleApply = () => {
    if (Object.keys(validationErrors).length > 0) return;
    setAppliedFilters({
      page: 0,
      size: pageSize,
      sortBy: sortField === 'date' ? 'DATE' : sortField === 'arsPrice' ? 'ARS_PRICE' : 'USD_PRICE',
      sortOrder: sortDir.toUpperCase() as 'ASC' | 'DESC',
      currency: priceCurrency as 'USD' | 'ARS',
      minPrice: priceMin ? Number(priceMin) : undefined,
      maxPrice: priceMax ? Number(priceMax) : undefined,
      fromDate: dateFrom || undefined,
      toDate: dateTo || undefined,
      transactionCurrency: (paymentCurrency || undefined) as 'USD' | 'ARS' | undefined,
    });
  };

  const handleClear = () => {
    setPriceCurrency('USD');
    setPaymentCurrency('');
    setPriceMin('');
    setPriceMax('');
    setDateFrom('');
    setDateTo('');
    setSortField('date');
    setSortDir('desc');
    setAppliedFilters({ page: 0, size: pageSize });
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Gold Transaction
        </Button>
      </div>

      <AddGoldTransactionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onAdd={async (data) => {
          const result = await mutateAsync({
            ...data,
            grams: Number(data.grams),
            arsPrice: Number(data.arsPrice),
            usdPrice: Number(data.usdPrice),
          });

          queryClient.setQueryData<PageResponse<GoldTransactionResponse>>(
            [
              'getGoldTransactions',
              appliedFilters.page,
              appliedFilters.size,
              appliedFilters.sortBy,
              appliedFilters.sortOrder,
              appliedFilters.currency,
              appliedFilters.minPrice,
              appliedFilters.maxPrice,
              appliedFilters.fromDate,
              appliedFilters.toDate,
              appliedFilters.transactionCurrency,
            ],
            (old) => {
              if (!old) return old;
              return {
                ...old,
                content: [
                  {
                    id: result.id + '-pending',
                    itemId: result.id,
                    arsPrice: Number(data.arsPrice),
                    usdPrice: Number(data.usdPrice),
                    currency: data.currency,
                    transactionType: data.transactionType,
                    date: data.date,
                    isProcessing: true as const,
                  },
                  ...old.content,
                ],
                totalElements: old.totalElements + 1,
              };
            },
          );
        }}
      />
      <ItemDetailDialog
        itemId={selectedItemId}
        transaction={selectedTransaction}
        onClose={() => {
          setSelectedItemId(null);
          setSelectedTransaction(null);
        }}
      />

      <div className="border-border bg-card mb-4 space-y-4 rounded-lg border p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Price in</span>
            <Select value={priceCurrency} onValueChange={(v) => setPriceCurrency(v)}>
              <SelectTrigger className="bg-background border-border w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="ARS">ARS</SelectItem>
              </SelectContent>
            </Select>
            <div className="h-5" />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Price ≥</span>
            <Input
              type="number"
              placeholder="0.00"
              value={priceMin}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPriceMin(e.target.value)}
              className="bg-background border-border w-36"
            />
            <div className="h-5" />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Price ≤</span>
            <Input
              type="number"
              placeholder="0.00"
              value={priceMax}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPriceMax(e.target.value)}
              className="bg-background border-border w-36"
            />
            <div className="h-5">
              {validationErrors.price && <span className="text-xs text-red-400">{validationErrors.price}</span>}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Paid in</span>
            <Select value={paymentCurrency} onValueChange={(v) => setPaymentCurrency(v)}>
              <SelectTrigger className="bg-background border-border w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All</SelectItem>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="ARS">ARS</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Date from</span>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setDateFrom(e.target.value)}
              className="bg-background border-border w-40"
            />
            <div className="h-5" />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Date to</span>
            <Input
              type="date"
              value={dateTo}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setDateTo(e.target.value)}
              className="bg-background border-border w-40"
            />
            <div className="h-5">
              {validationErrors.date && <span className="text-xs text-red-400">{validationErrors.date}</span>}
            </div>
          </div>
        </div>

        <div className="border-border flex flex-wrap items-end gap-3 border-t pt-4">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Sort by</span>
            <Select value={sortField} onValueChange={(v) => setSortField(v as SortField)}>
              <SelectTrigger className="bg-background border-border w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date</SelectItem>
                <SelectItem value="arsPrice">ARS Price</SelectItem>
                <SelectItem value="usdPrice">USD Price</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Direction</span>
            <Select value={sortDir} onValueChange={(v) => setSortDir(v as SortDir)}>
              <SelectTrigger className="bg-background border-border w-32">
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
        <div className="flex justify-center py-12">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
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
                <TableHead className="text-muted-foreground w-40 pl-6 text-center">Date</TableHead>
                <TableHead className="text-muted-foreground w-20 text-center">Type</TableHead>
                <TableHead className="text-muted-foreground w-24 text-center">Currency</TableHead>
                <TableHead className="text-muted-foreground w-[200px] text-right">ARS Price</TableHead>
                <TableHead className="text-muted-foreground w-[200px] text-right">USD Price</TableHead>
                <TableHead className="text-muted-foreground w-24 pr-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id} className="border-border hover:bg-accent/50">
                  <TableCell className="text-muted-foreground pl-6 text-center">
                    {new Intl.DateTimeFormat('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    }).format(new Date(tx.date + 'T00:00:00'))}
                  </TableCell>
                  <TableCell className="text-center">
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
                  <TableCell className="text-center">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        tx.currency === 'USD' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-blue-400/10 text-blue-400'
                      }`}
                    >
                      {tx.currency}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-right font-semibold">
                    <span className="text-blue-400">ARS</span> {fmt(tx.arsPrice)}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-right font-semibold">
                    <span className="text-emerald-400">USD</span> {fmt(tx.usdPrice)}
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    {'isProcessing' in tx ? (
                      <span className="inline-flex h-9 items-center gap-1 rounded-md px-3 text-xs text-yellow-400">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Processing...
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="hover:bg-accent gap-1 text-blue-400 hover:text-blue-300"
                        onClick={() => {
                          setSelectedItemId(tx.itemId);
                          setSelectedTransaction(tx);
                        }}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {data && (
            <div className="border-border flex items-center justify-between border-t px-6 py-3">
              <div className="flex items-center gap-4">
                <p className="text-muted-foreground text-sm">
                  Showing {transactions.length} of {data.totalElements} results
                </p>
                <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
                  <SelectTrigger className="h-8 w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <SelectItem key={size} value={String(size)}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground h-8 w-8 p-0"
                  disabled={appliedFilters.page === 0}
                  onClick={() => setAppliedFilters((prev) => ({ ...prev, page: Math.max(0, (prev.page ?? 0) - 10) }))}
                >
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground h-8 w-8 p-0"
                  disabled={appliedFilters.page === 0}
                  onClick={() => setAppliedFilters((prev) => ({ ...prev, page: (prev.page ?? 0) - 1 }))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {getPageNumbers(data.page, data.totalPages).map((entry) => {
                  if (entry.type === 'ellipsis') {
                    return (
                      <span key={`ellipsis-${entry.position}`} className="text-muted-foreground px-1 text-sm">
                        ...
                      </span>
                    );
                  }
                  const pageNum = entry.number;
                  return (
                    <Button
                      key={pageNum}
                      size="sm"
                      variant={pageNum === appliedFilters.page ? 'default' : 'ghost'}
                      className={`h-8 min-w-8 p-0 ${
                        pageNum === appliedFilters.page
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                      }`}
                      onClick={() => setAppliedFilters((prev) => ({ ...prev, page: pageNum }))}
                    >
                      {pageNum + 1}
                    </Button>
                  );
                })}

                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground h-8 w-8 p-0"
                  disabled={!data?.hasNextPage}
                  onClick={() => setAppliedFilters((prev) => ({ ...prev, page: (prev.page ?? 0) + 1 }))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground h-8 w-8 p-0"
                  disabled={!data?.hasNextPage}
                  onClick={() =>
                    setAppliedFilters((prev) => ({
                      ...prev,
                      page: Math.min(data.totalPages - 1, (prev.page ?? 0) + 10),
                    }))
                  }
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};
