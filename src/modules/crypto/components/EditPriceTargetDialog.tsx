import type { CryptoPriceTargetResponse } from '@/modules/crypto/types/responses/cryptoPriceTargetResponse';
import { useGetPriceTargetById } from '@/modules/crypto/hooks/useGetPriceTargetById';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/shadcn/components/ui/dialog';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { getErrorProps } from '@/shared/utils/getErrorProps';

interface Props {
  priceTarget: CryptoPriceTargetResponse;
  onClose: () => void;
}

export function EditPriceTargetDialog({ priceTarget, onClose }: Props) {
  const isMockMode = import.meta.env.MODE === 'mock';
  const { data, isLoading, error, refetch } = useGetPriceTargetById(priceTarget.id, !isMockMode);
  const priceTargetDetails = isMockMode ? priceTarget : data;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit price target</DialogTitle>
        </DialogHeader>

        {priceTargetDetails ? (
          <div className="space-y-4 px-6 py-4">
            <div className="flex items-center gap-3">
              <img
                src={priceTargetDetails.crypto.image ?? '/crypto-placeholder.svg'}
                alt=""
                aria-hidden="true"
                className="size-10 rounded-full object-contain"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/crypto-placeholder.svg';
                }}
              />
              <p className="font-medium">
                {priceTargetDetails.crypto.name}{' '}
                <span className="text-muted-foreground">({priceTargetDetails.crypto.symbol})</span>
              </p>
            </div>

            <div className="border-border bg-muted/30 rounded-md border px-4 py-3">
              <p className="text-muted-foreground text-xs">Target price (USD)</p>
              <p className="mt-1 font-mono text-sm tabular-nums">{priceTargetDetails.targetPrice.usd}</p>
            </div>

            <DialogFooter className="gap-2 p-0">
              <Button type="button" variant="ghost" className="text-muted-foreground hover:bg-accent" onClick={onClose}>
                Cancel
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4 px-6 py-4">
            {isLoading ? (
              <div role="status" aria-label="Loading price target details" className="space-y-4">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : error ? (
              <div className="space-y-3">
                <ErrorCard {...getErrorProps(error)} />
                <Button type="button" variant="outline" onClick={() => void refetch()}>
                  Retry
                </Button>
              </div>
            ) : null}
            <DialogFooter className="gap-2 p-0">
              <Button type="button" variant="ghost" className="text-muted-foreground hover:bg-accent" onClick={onClose}>
                Cancel
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
