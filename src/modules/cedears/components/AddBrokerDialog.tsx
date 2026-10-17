import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { addBrokerSchema, type AddBrokerForm } from '../schemas/broker.schema';

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (name: string) => Promise<void>;
}

export function AddBrokerDialog({ open, onClose, onAdd }: Props) {
  const [error, setError] = useState<ApiError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddBrokerForm>({
    resolver: zodResolver(addBrokerSchema),
    defaultValues: { name: '' },
  });

  const handleClose = () => {
    setError(null);
    reset();
    onClose();
  };

  const onSubmit = async (data: AddBrokerForm) => {
    setError(null);

    try {
      await onAdd(data.name);
      handleClose();
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError('Failed to add broker'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !isSubmitting && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Broker</DialogTitle>
        </DialogHeader>

        {error &&
          (error.problem ? (
            <DialogError problem={error.problem} />
          ) : (
            <div className="mx-6 mt-6 mb-2 rounded-md border border-red-500/30 bg-red-500/5 p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <p className="text-sm text-red-400">{error.message}</p>
              </div>
            </div>
          ))}

        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
          <div className="px-6 py-4">
            <p className="text-muted-foreground mb-1 text-xs">Broker Name</p>
            <Input
              aria-label="Broker Name"
              placeholder="e.g. Balanz"
              autoComplete="off"
              maxLength={32}
              {...register('name')}
              className={`bg-background border-border ${
                errors.name ? 'border-red-500 focus-visible:ring-red-500' : ''
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:bg-accent"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700" disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add Broker'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
