import { useState } from 'react';
import { AddPriceTargetDialog } from '@/modules/crypto/components/AddPriceTargetDialog';
import { DeletePriceTargetDialog } from '@/modules/crypto/components/DeletePriceTargetDialog';
import { EditPriceTargetDialog } from '@/modules/crypto/components/EditPriceTargetDialog';
import { useGetPriceTargets } from '@/modules/crypto/hooks/useGetPriceTargets';
import type { CryptoPriceTargetResponse } from '@/modules/crypto/types/responses/cryptoPriceTargetResponse';
import { DataTablePagination } from '@/shared/components/DataTablePagination';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { Pencil, Trash2 } from 'lucide-react';

const INITIAL_PAGE_SIZE = 10;

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 8,
});

const percentageFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

function formatCurrency(value: string): string {
  const amount = Number(value);
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : '—';
}

function formatCurrencyChange(value: string): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';

  return amount > 0 ? `+${currencyFormatter.format(amount)}` : currencyFormatter.format(amount);
}

function formatPercentageChange(value: number): string {
  if (!Number.isFinite(value)) return '—';

  return `${value > 0 ? '+' : ''}${percentageFormatter.format(value)}%`;
}

function PriceTargetsTableSkeleton() {
  return (
    <div role="status" aria-label="Loading price targets" className="space-y-4">
      <Skeleton className="h-10 w-full rounded-lg" />
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-14 w-full rounded-lg" />
      ))}
    </div>
  );
}

export function PriceTargetsPage() {
  useDocumentTitle('Cryptos | Price Targets');

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(INITIAL_PAGE_SIZE);
  const [addPriceTargetOpen, setAddPriceTargetOpen] = useState(false);
  const [editingPriceTarget, setEditingPriceTarget] = useState<CryptoPriceTargetResponse | null>(null);
  const [deletingPriceTarget, setDeletingPriceTarget] = useState<CryptoPriceTargetResponse | null>(null);
  const { data, isLoading, error, refetch } = useGetPriceTargets({ page, size: pageSize });
  const priceTargets = data?.content ?? [];

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Crypto Price Targets</h1>
          <p className="text-muted-foreground mt-1 text-sm">Compare current prices with your target prices.</p>
        </div>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setAddPriceTargetOpen(true)}>
          Add Price Target
        </Button>
      </div>

      {isLoading && <PriceTargetsTableSkeleton />}
      {!isLoading && error && !data && (
        <div className="space-y-3">
          <ErrorCard {...getErrorProps(error)} />
          <Button variant="outline" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      )}
      {!isLoading && (!error || data) && (
        <>
          {error && (
            <div className="mb-4 space-y-3">
              <ErrorCard {...getErrorProps(error)} />
              <Button variant="outline" onClick={() => void refetch()}>
                Retry
              </Button>
            </div>
          )}

          {priceTargets.length === 0 ? (
            <p className="text-muted-foreground py-12 text-center">No price targets found.</p>
          ) : (
            <div className="border-border bg-card overflow-hidden rounded-lg border">
              <Table className="min-w-[1024px] table-fixed" aria-label="Crypto price targets" aria-busy={isLoading}>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground w-56 pl-6">Crypto</TableHead>
                    <TableHead className="text-muted-foreground w-44 text-right">Current Price</TableHead>
                    <TableHead className="text-muted-foreground w-44 text-right">Target Price</TableHead>
                    <TableHead className="text-muted-foreground w-56 text-right">Change to Target</TableHead>
                    <TableHead className="text-muted-foreground w-56 pr-6 text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {priceTargets.map((priceTarget: CryptoPriceTargetResponse) => (
                    <TableRow key={priceTarget.id} className="border-border hover:bg-accent/50">
                      <TableCell className="w-56 pl-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={priceTarget.crypto.image ?? '/crypto-placeholder.svg'}
                            alt=""
                            aria-hidden="true"
                            className="size-8 rounded-full object-contain"
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src = '/crypto-placeholder.svg';
                            }}
                          />
                          <div>
                            <p className="font-medium">{priceTarget.crypto.name}</p>
                            <p className="text-muted-foreground text-xs">{priceTarget.crypto.symbol}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="w-44 text-right font-mono text-sm tabular-nums">
                        {priceTarget.crypto.price.usd === null ? '—' : formatCurrency(priceTarget.crypto.price.usd)}
                      </TableCell>
                      <TableCell className="w-44 text-right font-mono text-sm tabular-nums">
                        {formatCurrency(priceTarget.targetPrice.usd)}
                      </TableCell>
                      <TableCell className="w-56 text-right">
                        <p className="font-mono text-sm tabular-nums">
                          {priceTarget.changeToTarget.usd === null
                            ? '—'
                            : formatCurrencyChange(priceTarget.changeToTarget.usd)}
                        </p>
                        <p className="text-muted-foreground mt-1 text-xs tabular-nums">
                          {priceTarget.changeToTarget.percentage === null
                            ? '—'
                            : formatPercentageChange(priceTarget.changeToTarget.percentage)}
                        </p>
                      </TableCell>
                      <TableCell className="w-56 pr-6">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-label={`Edit ${priceTarget.crypto.name} price target`}
                            className="text-muted-foreground gap-1"
                            onClick={() => setEditingPriceTarget(priceTarget)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-label={`Delete ${priceTarget.crypto.name} price target`}
                            className="gap-1 text-red-400"
                            onClick={() => setDeletingPriceTarget(priceTarget)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <DataTablePagination
                page={page}
                totalPages={data?.totalPages ?? 0}
                totalElements={data?.totalElements ?? 0}
                pageSize={pageSize}
                currentCount={priceTargets.length}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(Number(size));
                  setPage(0);
                }}
              />
            </div>
          )}
        </>
      )}
      {editingPriceTarget && (
        <EditPriceTargetDialog
          key={editingPriceTarget.id}
          priceTarget={editingPriceTarget}
          onClose={() => setEditingPriceTarget(null)}
        />
      )}
      <AddPriceTargetDialog open={addPriceTargetOpen} onClose={() => setAddPriceTargetOpen(false)} />
      {deletingPriceTarget && (
        <DeletePriceTargetDialog
          key={deletingPriceTarget.id}
          priceTarget={deletingPriceTarget}
          onClose={() => setDeletingPriceTarget(null)}
          onDeleted={() => {
            setDeletingPriceTarget(null);
            if (priceTargets.length === 1 && page > 0) setPage(page - 1);
          }}
        />
      )}
    </>
  );
}

export { PriceTargetsPage as Component };
