import { useState, useEffect } from 'react';
import { useForm, useFieldArray, useWatch, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Info, Plus, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { useGetBrokers } from '@/modules/cedears/hooks/useGetBrokers';
import { transactionSchema, type TransactionForm } from '../schemas/transaction.schema';

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (data: TransactionForm) => Promise<void>;
}

export function AddTransactionDialog({ open, onClose, onAdd }: Props) {
  const [error, setError] = useState<ApiError | null>(null);
  const {
    data: brokers,
    isLoading: brokersLoading,
    isFetching: brokersFetching,
    error: brokersError,
    refetch: refetchBrokers,
  } = useGetBrokers(open);
  const brokersReady = !brokersLoading && !brokersError && brokers && brokers.length > 0;

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TransactionForm>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      ticker: '',
      quantity: '',
      type: undefined,
      subtotal: '',
      taxes: [],
      brokerId: '',
      date: '',
    },
  });

  const selectedBrokerId = useWatch({ control, name: 'brokerId' });
  const selectedTransactionType = useWatch({ control, name: 'type' });

  const { fields, append, remove } = useFieldArray({ control, name: 'taxes' });

  useEffect(() => {
    if (open) {
      reset();
    }
  }, [open, reset]);

  const handleClose = () => {
    setError(null);
    onClose();
  };

  let brokerPlaceholder = 'No brokers available';
  if (brokers?.length) brokerPlaceholder = 'Select a broker';
  if (brokersError) brokerPlaceholder = 'Brokers unavailable';
  if (brokersLoading) brokerPlaceholder = 'Loading...';

  const onSubmit = async (data: TransactionForm) => {
    setError(null);
    try {
      await onAdd(data);
      handleClose();
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError('Failed to add transaction'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !isSubmitting && handleClose()}>
      <DialogContent className="flex max-h-[85dvh] max-w-lg flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>Add Cedear Transaction</DialogTitle>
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
                <p className="text-muted-foreground text-xs">Broker</p>
                <Controller
                  name="brokerId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ?? ''}
                      onValueChange={field.onChange}
                      disabled={isSubmitting || !brokersReady}
                    >
                      <SelectTrigger
                        aria-label="Broker"
                        className={`bg-background border-border w-full ${
                          errors.brokerId ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      >
                        <SelectValue placeholder={brokerPlaceholder} />
                      </SelectTrigger>
                      <SelectContent>
                        {brokers?.map((b) => (
                          <SelectItem key={b.id} value={b.id}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {brokersError && (
                  <div role="alert" className="flex items-center justify-between gap-3 text-xs text-red-400">
                    <span>Unable to load brokers.</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs"
                      disabled={brokersFetching}
                      onClick={() => void refetchBrokers()}
                    >
                      {brokersFetching ? 'Retrying...' : 'Retry brokers'}
                    </Button>
                  </div>
                )}
                {!brokersError && !brokersLoading && brokers?.length === 0 && (
                  <p className="text-muted-foreground text-xs">
                    No brokers are available. Add a broker before creating a transaction.
                  </p>
                )}
                {errors.brokerId && <p className="mt-1 text-xs text-red-400">{errors.brokerId.message}</p>}
              </div>

              {selectedBrokerId && (
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Transaction type</p>
                  <Controller
                    name="type"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={isSubmitting}>
                        <SelectTrigger
                          aria-label="Transaction type"
                          className={`bg-background border-border w-full ${
                            errors.type ? 'border-red-500 focus-visible:ring-red-500' : ''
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
                  {errors.type && <p className="mt-1 text-xs text-red-400">{errors.type.message}</p>}
                </div>
              )}

              {selectedBrokerId && selectedTransactionType && (
                <>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                    <div className="flex flex-col gap-1">
                      <p className="text-muted-foreground text-xs">Ticker</p>
                      <Input
                        aria-label="Ticker"
                        placeholder="e.g. SPY"
                        autoComplete="off"
                        maxLength={12}
                        {...register('ticker')}
                        className={`bg-background border-border ${
                          errors.ticker ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      />
                      {errors.ticker && <p className="mt-1 text-xs text-red-400">{errors.ticker.message}</p>}
                    </div>

                    <div className="flex flex-col gap-1">
                      <p className="text-muted-foreground text-xs">Quantity</p>
                      <Input
                        aria-label="Quantity"
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        autoComplete="off"
                        {...register('quantity')}
                        className={`bg-background border-border ${
                          errors.quantity ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      />
                      {errors.quantity && <p className="mt-1 text-xs text-red-400">{errors.quantity.message}</p>}
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <p className="text-muted-foreground text-xs">Subtotal</p>
                        <span
                          className="text-muted-foreground inline-flex"
                          aria-label="Transaction amount before taxes and fees"
                          role="img"
                          title="Transaction amount before taxes and fees"
                        >
                          <Info className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                      <Input
                        aria-label="Subtotal"
                        type="text"
                        inputMode="decimal"
                        placeholder="0.00"
                        autoComplete="off"
                        {...register('subtotal')}
                        className={`bg-background border-border ${
                          errors.subtotal ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      />
                      {errors.subtotal && <p className="mt-1 text-xs text-red-400">{errors.subtotal.message}</p>}
                    </div>
                  </div>

                  <div className="border-border border-t" />

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <p className="text-muted-foreground text-xs font-medium">Taxes</p>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-6 gap-1 text-xs text-blue-400"
                        disabled={fields.length >= 10}
                        onClick={() => append({ name: '', amount: '' })}
                      >
                        <Plus className="h-3 w-3" />
                        Add tax
                      </Button>
                    </div>
                    {fields.map((field, index) => (
                      <div key={field.id} className="flex items-start gap-2">
                        <div className="flex flex-1 flex-col gap-1">
                          <Input
                            aria-label={`Tax ${index + 1} name`}
                            placeholder="Name"
                            autoComplete="off"
                            {...register(`taxes.${index}.name`)}
                            className={`bg-background border-border h-8 text-xs ${
                              errors.taxes?.[index]?.name ? 'border-red-500 focus-visible:ring-red-500' : ''
                            }`}
                          />
                        </div>
                        <div className="flex flex-1 flex-col gap-1">
                          <Input
                            aria-label={`Tax ${index + 1} amount`}
                            type="text"
                            inputMode="decimal"
                            placeholder="0.00"
                            autoComplete="off"
                            {...register(`taxes.${index}.amount`)}
                            className={`bg-background border-border h-8 text-xs ${
                              errors.taxes?.[index]?.amount ? 'border-red-500 focus-visible:ring-red-500' : ''
                            }`}
                          />
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          aria-label={`Remove tax ${index + 1}`}
                          className="mt-0.5 h-8 w-8 shrink-0 p-0 text-red-400 hover:text-red-300"
                          onClick={() => remove(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    {errors.taxes && !Array.isArray(errors.taxes) && (
                      <p className="text-xs text-red-400">{errors.taxes.message}</p>
                    )}
                  </div>

                  <div className="border-border border-t" />

                  <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                    <div className="flex flex-col gap-1">
                      <p className="text-muted-foreground text-xs">Date</p>
                      <Input
                        aria-label="Date"
                        type="datetime-local"
                        autoComplete="off"
                        {...register('date')}
                        className={`bg-background border-border ${
                          errors.date ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      />
                      {errors.date && <p className="mt-1 text-xs text-red-400">{errors.date.message}</p>}
                    </div>
                  </div>
                </>
              )}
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
                  disabled={isSubmitting || !brokersReady || !selectedBrokerId || !selectedTransactionType}
                >
                  {isSubmitting ? 'Adding...' : 'Add Transaction'}
                </Button>
              </DialogFooter>
            </div>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
