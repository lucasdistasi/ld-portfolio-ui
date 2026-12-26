import { useState, type SubmitEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { useDeleteBroker } from '@/modules/cedears/hooks/useDeleteBroker';
import type { BrokerResponse } from '@/modules/cedears/types/responses/brokerResponse';
import { ApiError } from '@/shared/errors/ApiError';
import { DialogError } from '@/shared/components/DialogError';
import { Button } from '@/shared/shadcn/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/shadcn/components/ui/dialog';

interface Props {
  broker: Pick<BrokerResponse, 'id' | 'name'>;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteBrokerDialog({ broker, onClose, onDeleted }: Props) {
  const { mutateAsync, isPending } = useDeleteBroker();
  const [apiError, setApiError] = useState<ApiError | null>(null);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError(null);

    if (import.meta.env.MODE === 'mock') {
      onClose();
      return;
    }

    try {
      await mutateAsync(broker.id);
      onDeleted();
    } catch (error) {
      setApiError(error instanceof ApiError ? error : new ApiError('Failed to delete broker'));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="max-w-md" closeDisabled={isPending}>
        <DialogHeader>
          <DialogTitle>Delete {broker.name}?</DialogTitle>
          <DialogDescription>This permanently deletes the broker and cannot be undone.</DialogDescription>
        </DialogHeader>

        {apiError &&
          (apiError.problem ? (
            <DialogError problem={apiError.problem} />
          ) : (
            <p role="alert" className="text-sm text-red-400">
              {apiError.message}
            </p>
          ))}

        <form
          className="space-y-4 px-6 py-4"
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
        >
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
            <Button type="submit" variant="destructive" disabled={isPending}>
              <Trash2 className="size-4" aria-hidden="true" />
              {isPending ? 'Deleting…' : 'Delete Broker'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
