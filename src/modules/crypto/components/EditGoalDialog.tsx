import { useState, type SubmitEvent } from 'react';
import type { CryptoGoalResponse } from '@/modules/crypto/types/responses/cryptoGoalResponse';
import { usePatchGoal } from '@/modules/crypto/hooks/usePatchGoal';
import { useGetGoalById } from '@/modules/crypto/hooks/useGetGoalById';
import { getGoalTargetQuantityError } from '@/modules/crypto/schemas/goalTargetQuantity';
import { DialogError } from '@/shared/components/DialogError';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { ApiError } from '@/shared/errors/ApiError';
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
  const { mutateAsync, isPending } = usePatchGoal();
  const goalDetails = isMockMode ? goal : data;

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="max-w-md" closeDisabled={isPending}>
        <DialogHeader>
          <DialogTitle>Edit goal</DialogTitle>
        </DialogHeader>

        {goalDetails && (
          <GoalEditForm
            goal={goalDetails}
            onClose={onClose}
            isPending={isPending}
            onPatch={(targetQuantity) =>
              mutateAsync({
                goalId: goal.id,
                request: { targetQuantity },
              })
            }
          />
        )}
        {!goalDetails && (
          <div className="space-y-4 px-6 py-4">
            {isLoading && (
              <div role="status" aria-label="Loading goal details" className="space-y-4">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-10 w-full" />
              </div>
            )}
            {!isLoading && error && (
              <div className="space-y-3">
                <ErrorCard {...getErrorProps(error)} />
                <Button type="button" variant="outline" onClick={() => void refetch()}>
                  Retry
                </Button>
              </div>
            )}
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

interface GoalEditFormProps extends Props {
  isPending: boolean;
  onPatch: (targetQuantity: string) => Promise<CryptoGoalResponse>;
}

function GoalEditForm({ goal, onClose, isPending, onPatch }: GoalEditFormProps) {
  const [targetQuantity, setTargetQuantity] = useState(goal.targetQuantity);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const targetQuantityError = getGoalTargetQuantityError(targetQuantity);
  const visibleTargetQuantityError = hasSubmitted ? targetQuantityError : null;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    setApiError(null);
    if (targetQuantityError) return;

    if (import.meta.env.MODE === 'mock') {
      onClose();
      return;
    }

    try {
      await onPatch(targetQuantity.trim());
      onClose();
    } catch (error) {
      setApiError(error instanceof ApiError ? error : new ApiError('Failed to update crypto goal'));
    }
  };

  return (
    <form
      className="px-6 py-4"
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
    >
      <fieldset disabled={isPending} className="m-0 min-w-0 space-y-4 border-0 p-0">
        {apiError &&
          (apiError.problem ? (
            <DialogError problem={apiError.problem} />
          ) : (
            <p role="alert" className="text-sm text-red-400">
              {apiError.message}
            </p>
          ))}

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
            type="text"
            inputMode="decimal"
            value={targetQuantity}
            onChange={(event) => {
              setTargetQuantity(event.target.value);
              setApiError(null);
            }}
            aria-invalid={Boolean(visibleTargetQuantityError)}
            aria-describedby={visibleTargetQuantityError ? 'edit-goal-target-quantity-error' : undefined}
            className="bg-background border-border"
          />
          {visibleTargetQuantityError && (
            <p id="edit-goal-target-quantity-error" role="alert" className="text-xs text-red-400">
              {visibleTargetQuantityError}
            </p>
          )}
        </div>

        <DialogFooter className="gap-2 p-0">
          <Button
            type="button"
            variant="ghost"
            className="text-muted-foreground hover:bg-accent"
            onClick={onClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </fieldset>
    </form>
  );
}
