import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { addPlatformSchema, type AddPlatformForm } from '../schemas/platform.schema';
import type { PlatformRequest, PlatformType } from '../types/requests/platformRequest';

export type { PlatformType } from '../types/requests/platformRequest';
export type NewPlatform = PlatformRequest;

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (platform: NewPlatform) => Promise<void>;
}

export function AddPlatformDialog({ open, onClose, onAdd }: Props) {
  const [type, setType] = useState<PlatformType | ''>('');
  const [typeError, setTypeError] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddPlatformForm>({
    resolver: zodResolver(addPlatformSchema),
    defaultValues: { name: '' },
  });

  const resetForm = () => {
    setError(null);
    reset();
    setType('');
    setTypeError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const onSubmit = async (data: AddPlatformForm) => {
    setError(null);

    if (!type) {
      setTypeError('Select a platform type.');
      return;
    }

    setTypeError(null);

    try {
      await onAdd({ name: data.name, type });
      handleClose();
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError('Failed to add platform'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && !isSubmitting && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Platform</DialogTitle>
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

        <form className="space-y-4 px-6 py-4" onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
          <div className="flex flex-col gap-1">
            <label htmlFor="platform-name" className="text-muted-foreground text-xs">
              Name
            </label>
            <Input
              id="platform-name"
              autoComplete="off"
              maxLength={64}
              {...register('name')}
              aria-invalid={!!errors.name}
              className={`bg-background border-border ${errors.name ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
            />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="platform-type" className="text-muted-foreground text-xs">
              Type
            </label>
            <Select
              value={type}
              onValueChange={(value) => {
                setType(value as PlatformType);
                setTypeError(null);
              }}
            >
              <SelectTrigger
                id="platform-type"
                className={`bg-background border-border w-full ${typeError ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                aria-invalid={!!typeError}
              >
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CEX">CEX</SelectItem>
                <SelectItem value="DEX">DEX</SelectItem>
                <SelectItem value="HOT WALLET">HOT WALLET</SelectItem>
                <SelectItem value="COLD WALLET">COLD WALLET</SelectItem>
              </SelectContent>
            </Select>
            {typeError && <p className="mt-1 text-xs text-red-400">{typeError}</p>}
          </div>

          <DialogFooter className="gap-2 p-0">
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
              {isSubmitting ? 'Adding...' : 'Add Platform'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
