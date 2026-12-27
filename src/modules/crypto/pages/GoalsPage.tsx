import { useState } from 'react';
import { useGetGoals } from '@/modules/crypto/hooks/useGetGoals';
import { AddGoalDialog } from '@/modules/crypto/components/AddGoalDialog';
import { DeleteGoalDialog } from '@/modules/crypto/components/DeleteGoalDialog';
import { EditGoalDialog } from '@/modules/crypto/components/EditGoalDialog';
import type { CryptoGoalResponse } from '@/modules/crypto/types/responses/cryptoGoalResponse';
import { DataTablePagination } from '@/shared/components/DataTablePagination';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { Pencil, Trash2 } from 'lucide-react';

const INITIAL_PAGE_SIZE = 10;

const quantityFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 8,
});

const percentageFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatQuantity(value: string): string {
  const quantity = Number(value);
  return Number.isFinite(quantity) ? quantityFormatter.format(quantity) : '—';
}

function formatCurrency(value: string): string {
  const amount = Number(value);
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : '—';
}

function getProgressColors(percentage: number) {
  if (percentage <= 0) {
    return { bar: 'bg-slate-400', track: 'bg-slate-400/20' };
  }
  if (percentage < 40) {
    return { bar: 'bg-rose-500', track: 'bg-muted' };
  }
  if (percentage < 70) {
    return { bar: 'bg-amber-400', track: 'bg-muted' };
  }
  if (percentage < 100) {
    return { bar: 'bg-sky-400', track: 'bg-muted' };
  }

  return { bar: 'bg-emerald-500', track: 'bg-muted' };
}

function GoalProgress({ goal }: { goal: CryptoGoalResponse }) {
  const percentage = Number.isFinite(goal.completionPercentage)
    ? Math.min(Math.max(goal.completionPercentage, 0), 100)
    : 0;
  const isAchieved = percentage >= 100;
  const colors = getProgressColors(percentage);

  return (
    <div className="min-w-48 space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        {isAchieved && <span className="font-medium text-emerald-500">🎉 Achieved</span>}
        <span className="text-foreground ml-auto font-medium tabular-nums">
          {percentageFormatter.format(percentage)}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`${goal.crypto.name} goal progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        aria-valuetext={isAchieved ? 'Achieved' : `${percentageFormatter.format(percentage)}% complete`}
        className={`${colors.track} h-2 overflow-hidden rounded-full`}
      >
        <div className={`h-full rounded-full transition-[width] ${colors.bar}`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

function GoalsTableSkeleton() {
  return (
    <div role="status" aria-label="Loading crypto goals" className="space-y-4">
      <Skeleton className="h-10 w-full rounded-lg" />
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-14 w-full rounded-lg" />
      ))}
    </div>
  );
}

export function GoalsPage() {
  useDocumentTitle('Cryptos | Goals');

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(INITIAL_PAGE_SIZE);
  const [addGoalOpen, setAddGoalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<CryptoGoalResponse | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<CryptoGoalResponse | null>(null);
  const { data, isLoading, error, refetch } = useGetGoals({ page, size: pageSize });
  const goals = data?.content ?? [];

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Crypto Goals</h1>
          <p className="text-muted-foreground mt-1 text-sm">Track your progress toward each crypto goal.</p>
        </div>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setAddGoalOpen(true)}>
          Add Goal
        </Button>
      </div>

      {isLoading && <GoalsTableSkeleton />}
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

          {goals.length === 0 ? (
            <p className="text-muted-foreground py-12 text-center">No crypto goals found.</p>
          ) : (
            <div className="border-border bg-card overflow-hidden rounded-lg border">
              <Table className="min-w-[1136px] table-fixed" aria-label="Crypto goals" aria-busy={isLoading}>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground w-44 pl-6">Crypto</TableHead>
                    <TableHead className="text-muted-foreground w-56">Progress</TableHead>
                    <TableHead className="text-muted-foreground w-40 text-right">Current</TableHead>
                    <TableHead className="text-muted-foreground w-40 text-right">Goal</TableHead>
                    <TableHead className="text-muted-foreground w-48 pr-6 text-right">Remaining</TableHead>
                    <TableHead className="text-muted-foreground w-56 pr-6 text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {goals.map((goal) => (
                    <TableRow key={goal.id} className="border-border hover:bg-accent/50">
                      <TableCell className="w-44 pl-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={goal.crypto.image ?? '/crypto-placeholder.svg'}
                            alt=""
                            aria-hidden="true"
                            className="size-8 rounded-full object-contain"
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src = '/crypto-placeholder.svg';
                            }}
                          />
                          <div>
                            <p className="font-medium">{goal.crypto.name}</p>
                            <p className="text-muted-foreground text-xs">{goal.crypto.symbol}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="w-56">
                        <GoalProgress goal={goal} />
                      </TableCell>
                      <TableCell className="w-40 text-right font-mono text-sm tabular-nums">
                        <SensitiveValue>
                          {formatQuantity(goal.currentQuantity)} {goal.crypto.symbol}
                        </SensitiveValue>
                      </TableCell>
                      <TableCell className="w-40 text-right font-mono text-sm tabular-nums">
                        <SensitiveValue>
                          {formatQuantity(goal.targetQuantity)} {goal.crypto.symbol}
                        </SensitiveValue>
                      </TableCell>
                      <TableCell className="w-48 pr-6 text-right">
                        <p className="font-mono text-sm tabular-nums">
                          <SensitiveValue>
                            {formatQuantity(goal.remainingQuantity)} {goal.crypto.symbol}
                          </SensitiveValue>
                        </p>
                        <p className="text-muted-foreground mt-1 text-xs">
                          {goal.remainingValue.usd === null || goal.completionPercentage >= 100 ? (
                            '—'
                          ) : (
                            <SensitiveValue>{formatCurrency(goal.remainingValue.usd)}</SensitiveValue>
                          )}
                        </p>
                      </TableCell>
                      <TableCell className="w-56 pr-6">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-label={`Edit ${goal.crypto.name} goal`}
                            className="text-muted-foreground gap-1"
                            onClick={() => setEditingGoal(goal)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-label={`Delete ${goal.crypto.name} goal`}
                            className="gap-1 text-red-400"
                            onClick={() => setDeletingGoal(goal)}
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
                currentCount={goals.length}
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
      {editingGoal && <EditGoalDialog key={editingGoal.id} goal={editingGoal} onClose={() => setEditingGoal(null)} />}
      <AddGoalDialog open={addGoalOpen} onClose={() => setAddGoalOpen(false)} />
      {deletingGoal && (
        <DeleteGoalDialog
          key={deletingGoal.id}
          goal={deletingGoal}
          onClose={() => setDeletingGoal(null)}
          onDeleted={() => {
            setDeletingGoal(null);
            if (goals.length === 1 && page > 0) setPage(page - 1);
          }}
        />
      )}
    </>
  );
}

export { GoalsPage as Component };
