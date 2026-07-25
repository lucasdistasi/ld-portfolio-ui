import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { useGetSuppliers } from '../hooks/useGetSuppliers';
import { addItemSchema, type AddItemForm } from '../schemas/item.schema';

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (data: AddItemForm) => Promise<void>;
}

export function AddGoldTransactionDialog({ open, onClose, onAdd }: Props) {
  const [error, setError] = useState<ApiError | null>(null);
  const { data: suppliers, isLoading: suppliersLoading, error: suppliersError } = useGetSuppliers(open);
  const suppliersReady = !suppliersLoading && !suppliersError && suppliers && suppliers.length > 0;

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AddItemForm>({
    resolver: zodResolver(addItemSchema),
    defaultValues: {
      grams: '',
      karat: undefined,
      arsPrice: '',
      usdPrice: '',
      currency: undefined,
      transactionType: undefined,
      date: '',
      description: '',
      type: undefined,
      supplierId: '',
    },
  });

  useEffect(() => {
    if (open) {
      reset();
    }
  }, [open, reset]);

  const handleClose = () => {
    setError(null);
    onClose();
  };

  const onSubmit = async (data: AddItemForm) => {
    setError(null);

    try {
      await onAdd(data);
      handleClose();
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError('Failed to add gold transaction'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !isSubmitting && handleClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Gold Transaction</DialogTitle>
        </DialogHeader>

        {error?.problem && <DialogError problem={error.problem} />}

        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
          <div className="flex flex-col gap-y-4 px-6 py-4">
            <div className="grid grid-cols-2 gap-x-4 gap-y-4">
              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">Grams</p>
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  autoComplete="off"
                  {...register('grams')}
                  className={`bg-background border-border ${
                    errors.grams ? 'border-red-500 focus-visible:ring-red-500' : ''
                  }`}
                />
                {errors.grams && <p className="mt-1 text-xs text-red-400">{errors.grams.message}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">Karat</p>
                <Controller
                  name="karat"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value?.toString() ?? ''}
                      onValueChange={(v) => field.onChange(v ? Number(v) : undefined)}
                    >
                      <SelectTrigger
                        className={`bg-background border-border w-full ${
                          errors.karat ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      >
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="22">22k</SelectItem>
                        <SelectItem value="24">24k</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.karat && <p className="mt-1 text-xs text-red-400">{errors.karat.message}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">Description</p>
                <Input
                  placeholder="Gold bar 10g"
                  autoComplete="off"
                  maxLength={64}
                  {...register('description')}
                  className={`bg-background border-border ${
                    errors.description ? 'border-red-500 focus-visible:ring-red-500' : ''
                  }`}
                />
                {errors.description && <p className="mt-1 text-xs text-red-400">{errors.description.message}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">Aurum type</p>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value ?? ''} onValueChange={field.onChange}>
                      <SelectTrigger
                        className={`bg-background border-border w-full ${
                          errors.type ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      >
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BAR">BAR</SelectItem>
                        <SelectItem value="COIN">COIN</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.type && <p className="mt-1 text-xs text-red-400">{errors.type.message}</p>}
              </div>
            </div>

            <div className="border-border border-t" />

            <div className="grid grid-cols-2 gap-x-4 gap-y-4">
              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">ARS Price</p>
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  autoComplete="off"
                  {...register('arsPrice')}
                  className={`bg-background border-border ${
                    errors.arsPrice ? 'border-red-500 focus-visible:ring-red-500' : ''
                  }`}
                />
                {errors.arsPrice && <p className="mt-1 text-xs text-red-400">{errors.arsPrice.message}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">USD Price</p>
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  autoComplete="off"
                  {...register('usdPrice')}
                  className={`bg-background border-border ${
                    errors.usdPrice ? 'border-red-500 focus-visible:ring-red-500' : ''
                  }`}
                />
                {errors.usdPrice && <p className="mt-1 text-xs text-red-400">{errors.usdPrice.message}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">Currency</p>
                <Controller
                  name="currency"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value ?? ''} onValueChange={field.onChange}>
                      <SelectTrigger
                        className={`bg-background border-border w-full ${
                          errors.currency ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      >
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ARS">ARS</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.currency && <p className="mt-1 text-xs text-red-400">{errors.currency.message}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">Transaction type</p>
                <Controller
                  name="transactionType"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value ?? ''} onValueChange={field.onChange}>
                      <SelectTrigger
                        className={`bg-background border-border w-full ${
                          errors.transactionType ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      >
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BUY">BUY</SelectItem>
                        <SelectItem value="SELL">SELL</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.transactionType && (
                  <p className="mt-1 text-xs text-red-400">{errors.transactionType.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">Date</p>
                <Input
                  type="date"
                  autoComplete="off"
                  {...register('date')}
                  className={`bg-background border-border ${
                    errors.date ? 'border-red-500 focus-visible:ring-red-500' : ''
                  }`}
                />
                {errors.date && <p className="mt-1 text-xs text-red-400">{errors.date.message}</p>}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <p className="text-muted-foreground text-xs">Supplier</p>
              <Controller
                name="supplierId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value ?? ''} onValueChange={field.onChange}>
                    <SelectTrigger
                      className={`bg-background border-border w-full ${
                        errors.supplierId ? 'border-red-500 focus-visible:ring-red-500' : ''
                      }`}
                    >
                      <SelectValue placeholder={suppliers ? 'Select a supplier' : 'Loading...'} />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers?.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.supplierId && <p className="mt-1 text-xs text-red-400">{errors.supplierId.message}</p>}
            </div>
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
            <Button
              type="submit"
              className="bg-blue-600 text-white hover:bg-blue-700"
              disabled={isSubmitting || !suppliersReady}
            >
              {isSubmitting ? 'Adding...' : 'Add Item'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
