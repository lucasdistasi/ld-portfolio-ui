import { useState, type SubmitEvent } from 'react';
import type { CryptoGoalResponse } from '@/modules/crypto/types/responses/cryptoGoalResponse';
import { useGetGoalById } from '@/modules/crypto/hooks/useGetGoalById';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/shadcn/components/ui/dialog';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { getErrorProps } from '@/shared/utils/getErrorProps';

interface Props {
  goal: CryptoGoalResponse;
  onClose: () => void;
}

export function EditGoalDialog({ goal, onClose }: Props) {
  const isMockMode = import.meta.env.MODE === 'mock';
  const { data, isLoading, error, refetch } = useGetGoalById(goal.id, !isMockMode);
  const goalDetails = isMockMode ? goal : data;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit goal</DialogTitle>
        </DialogHeader>

        {goalDetails ? (
          <GoalEditForm goal={goalDetails} onClose={onClose} />
        ) : (
          <div className="space-y-4 px-6 py-4">
            {isLoading ? (
              <div role="status" aria-label="Loading goal details" className="space-y-4">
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

function GoalEditForm({ goal, onClose }: Props) {
  const [targetQuantity, setTargetQuantity] = useState(goal.targetQuantity);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    onClose();
  };

  return (
    <form className="space-y-4 px-6 py-4" onSubmit={handleSubmit}>
      <div className="flex items-center gap-3">
        <img
          src={goal.crypto.image ?? '/crypto-placeholder.svg'}
          alt=""
          aria-hidden="true"
          className="size-10 rounded-full object-contain"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = '/crypto-placeholder.svg';
          }}
        />
        <p className="font-medium">
          {goal.crypto.name} <span className="text-muted-foreground">({goal.crypto.symbol})</span>
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="edit-goal-target-quantity" className="text-muted-foreground text-xs">
          Goal quantity
        </label>
        <Input
          id="edit-goal-target-quantity"
          type="number"
          step="any"
          value={targetQuantity}
          onChange={(event) => setTargetQuantity(event.target.value)}
          className="bg-background border-border"
        />
      </div>

      <DialogFooter className="gap-2 p-0">
        <Button type="button" variant="ghost" className="text-muted-foreground hover:bg-accent" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700">
          Save
        </Button>
      </DialogFooter>
    </form>
  );
}
