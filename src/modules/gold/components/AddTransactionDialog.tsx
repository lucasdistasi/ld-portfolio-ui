import { useState, useEffect } from 'react';
import { useForm, useWatch, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { AlertTriangle } from 'lucide-react';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { useGetVaults } from '../hooks/useGetVaults';
import { addItemSchema, type AddItemForm } from '../schemas/item.schema';

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (data: AddItemForm) => Promise<void>;
}

export function AddTransactionDialog({ open, onClose, onAdd }: Props) {
  const [error, setError] = useState<ApiError | null>(null);
  const { data: vaults, isLoading: vaultsLoading, error: vaultsError } = useGetVaults(open);
  const vaultsReady = !vaultsLoading && !vaultsError && vaults && vaults.length > 0;
  let vaultPlaceholder = 'Select a vault';
  if (vaultsError) vaultPlaceholder = 'Vaults unavailable';
  if (vaultsLoading) vaultPlaceholder = 'Loading vaults...';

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
      transactionType: 'BUY',
      date: '',
      description: '',
      type: undefined,
      vaultId: '',
      supplier: '',
    },
  });

  const selectedVaultId = useWatch({ control, name: 'vaultId' });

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
      <DialogContent className="flex max-h-[85dvh] max-w-lg flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>Add Gold Transaction</DialogTitle>
        </DialogHeader>

        {error?.problem && (
          <div className="shrink-0">
            <DialogError problem={error.problem} />
          </div>
        )}
        {error && !error.problem && (
          <div className="mx-6 mt-6 mb-2 shrink-0 rounded-md border border-red-500/30 bg-red-500/5 p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <p className="text-sm text-red-400">{error.message}</p>
            </div>
          </div>
        )}

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
          <fieldset disabled={isSubmitting} className="m-0 flex min-h-0 min-w-0 flex-1 flex-col border-0 p-0">
            <div className="dialog-scrollbar flex min-h-0 flex-1 flex-col gap-y-4 overflow-y-auto overscroll-contain px-6 py-4">
              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs">Vault</p>
                <Controller
                  name="vaultId"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={isSubmitting}>
                      <SelectTrigger
                        aria-label="Vault"
                        className={`bg-background border-border w-full ${
                          errors.vaultId ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      >
                        <SelectValue placeholder={vaultPlaceholder} />
                      </SelectTrigger>
                      <SelectContent>
                        {vaults?.map((vault) => (
                          <SelectItem key={vault.id} value={vault.id}>
                            {vault.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.vaultId && <p className="mt-1 text-xs text-red-400">{errors.vaultId.message}</p>}
              </div>

              <div className={selectedVaultId ? 'grid grid-cols-2 gap-x-4 gap-y-4' : 'hidden'}>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Grams</p>
                  <Input
                    type="text"
                    aria-label="Grams"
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
                        disabled={isSubmitting}
                      >
                        <SelectTrigger
                          aria-label="Karat"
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
                    aria-label="Description"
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
                      <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={isSubmitting}>
                        <SelectTrigger
                          aria-label="Aurum type"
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

                <div className="col-span-2 flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Supplier</p>
                  <Input
                    aria-label="Supplier"
                    placeholder="e.g. Casa de Moneda"
                    autoComplete="off"
                    maxLength={64}
                    {...register('supplier')}
                    className={`bg-background border-border ${
                      errors.supplier ? 'border-red-500 focus-visible:ring-red-500' : ''
                    }`}
                  />
                  {errors.supplier && <p className="mt-1 text-xs text-red-400">{errors.supplier.message}</p>}
                </div>
              </div>

              <div className={selectedVaultId ? 'border-border border-t' : 'hidden'} />

              <div className={selectedVaultId ? 'grid grid-cols-2 gap-x-4 gap-y-4' : 'hidden'}>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">ARS Price</p>
                  <Input
                    type="text"
                    aria-label="ARS Price"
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
                    aria-label="USD Price"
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
                      <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={isSubmitting}>
                        <SelectTrigger
                          aria-label="Currency"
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
                  <Input
                    aria-label="Transaction type"
                    value="BUY"
                    readOnly
                    className="bg-background border-border cursor-default"
                  />
                  <input type="hidden" {...register('transactionType')} />
                </div>

                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Date</p>
                  <Input
                    type="date"
                    aria-label="Date"
                    autoComplete="off"
                    {...register('date')}
                    className={`bg-background border-border ${
                      errors.date ? 'border-red-500 focus-visible:ring-red-500' : ''
                    }`}
                  />
                  {errors.date && <p className="mt-1 text-xs text-red-400">{errors.date.message}</p>}
                </div>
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
                <Button
                  type="submit"
                  className="bg-blue-600 text-white hover:bg-blue-700"
                  disabled={isSubmitting || !vaultsReady || !selectedVaultId}
                >
                  {isSubmitting ? 'Adding...' : 'Add Item'}
                </Button>
              </DialogFooter>
            </div>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
