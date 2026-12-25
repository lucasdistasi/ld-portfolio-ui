import { useState, type SubmitEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { useDeletePlatform } from '@/modules/crypto/hooks/useDeletePlatform';
import type { PlatformResponse } from '@/modules/crypto/types/responses/platformResponse';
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
  platform: PlatformResponse;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeletePlatformDialog({ platform, onClose, onDeleted }: Props) {
  const { mutateAsync, isPending } = useDeletePlatform();
  const [apiError, setApiError] = useState<ApiError | null>(null);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError(null);

    if (import.meta.env.MODE === 'mock') {
      onClose();
      return;
    }

    try {
      await mutateAsync(platform.id);
      onDeleted();
    } catch (error) {
      setApiError(error instanceof ApiError ? error : new ApiError('Failed to delete platform'));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="max-w-md" closeDisabled={isPending}>
        <DialogHeader>
          <DialogTitle>Delete {platform.name}?</DialogTitle>
          <DialogDescription>This permanently deletes the platform and cannot be undone.</DialogDescription>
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
              {isPending ? 'Deleting…' : 'Delete Platform'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
