import { Input } from '@/shared/shadcn/components/ui/input';
import { Checkbox } from '@/shared/shadcn/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import type { FeeAssetOption, FieldErrors, FormState } from './addTransactionDialog.types';
import { FieldLabel, GroupLabel } from './TransactionFormLabels';

type InputChangeHandler = (key: keyof FormState) => (event: React.ChangeEvent<HTMLInputElement>) => void;

function FeeAssetLabel({ asset }: { asset: FeeAssetOption }) {
  return (
    <span className="flex items-center gap-2">
      <img
        src={asset.imageUrl}
        alt=""
        aria-hidden="true"
        className="size-5 shrink-0 rounded-full object-contain"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = '/crypto-placeholder.svg';
        }}
      />
      <span>{asset.label}</span>
    </span>
  );
}

function getCurrentLocalDateTime() {
  const now = new Date();
  const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return localDateTime.toISOString().slice(0, 16);
}

interface Props {
  form: FormState;
  fieldErrors: FieldErrors;
  feeAssetOptions: FeeAssetOption[];
  feeDeductedFromReceivedAmount: boolean;
  canDeductFeeFromReceivedAmount: boolean;
  onFeeAssetChange: (feeAssetSelection: string) => void;
  onFeeDeductedFromReceivedAmountChange: (deducted: boolean) => void;
  onInputChange: InputChangeHandler;
}

export function TransactionFeeDateStep({
  form,
  fieldErrors,
  feeAssetOptions,
  feeDeductedFromReceivedAmount,
  canDeductFeeFromReceivedAmount,
  onFeeAssetChange,
  onFeeDeductedFromReceivedAmountChange,
  onInputChange,
}: Props) {
  const selectedFeeAsset = feeAssetOptions.find(({ value }) => value === form.feeAssetSelection);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <GroupLabel>Fee</GroupLabel>
        <p className="text-muted-foreground text-xs">Leave the fee blank if there was no fee.</p>
        <div>
          <FieldLabel htmlFor="fee-asset-selection">Fee Currency</FieldLabel>
          <Select value={form.feeAssetSelection} onValueChange={onFeeAssetChange}>
            <SelectTrigger
              id="fee-asset-selection"
              aria-label="Fee currency"
              aria-invalid={!!fieldErrors.feeAssetSelection}
              className={`bg-background border-border w-full ${
                fieldErrors.feeAssetSelection ? 'border-red-500 focus-visible:ring-red-500' : ''
              }`}
            >
              <SelectValue placeholder="No fee (optional)">
                {selectedFeeAsset ? <FeeAssetLabel asset={selectedFeeAsset} /> : undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="no-fee">No fee</SelectItem>
              {feeAssetOptions.map((asset) => (
                <SelectItem key={asset.value} value={asset.value}>
                  <FeeAssetLabel asset={asset} />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-muted-foreground mt-1 text-xs">
            Includes exchange assets and assets selected for this transaction.
          </p>
          {fieldErrors.feeAssetSelection && (
            <p className="mt-1 text-xs text-red-400">{fieldErrors.feeAssetSelection}</p>
          )}
        </div>
        <div>
          <FieldLabel htmlFor="fee-amount">Fee Amount</FieldLabel>
          <Input
            id="fee-amount"
            placeholder="0.00"
            type="number"
            min="0"
            step="any"
            value={form.feeAmount}
            onChange={onInputChange('feeAmount')}
            disabled={!form.feeAssetSelection}
            aria-invalid={!!fieldErrors.feeAmount}
            className={`bg-background border-border ${
              fieldErrors.feeAmount ? 'border-red-500 focus-visible:ring-red-500' : ''
            }`}
          />
          {fieldErrors.feeAmount && <p className="mt-1 text-xs text-red-400">{fieldErrors.feeAmount}</p>}
        </div>
        {canDeductFeeFromReceivedAmount && (
          <div className="flex items-start gap-2">
            <Checkbox
              id="fee-deducted-from-received-amount"
              checked={feeDeductedFromReceivedAmount}
              onCheckedChange={(checked) => onFeeDeductedFromReceivedAmountChange(checked === true)}
            />
            <div className="space-y-1">
              <FieldLabel htmlFor="fee-deducted-from-received-amount" className="cursor-pointer font-medium">
                Fee was deducted from the amount received
              </FieldLabel>
              <p className="text-muted-foreground text-xs">
                The fee is subtracted from the asset received in this transaction.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="border-border border-t" />

      <div className="space-y-3">
        <GroupLabel>Transaction Date</GroupLabel>
        <div>
          <FieldLabel htmlFor="transaction-date">Date &amp; Time</FieldLabel>
          <Input
            id="transaction-date"
            type="datetime-local"
            max={getCurrentLocalDateTime()}
            value={form.date}
            onChange={onInputChange('date')}
            aria-invalid={!!fieldErrors.date}
            className={`bg-background border-border ${
              fieldErrors.date ? 'border-red-500 focus-visible:ring-red-500' : ''
            }`}
          />
          {fieldErrors.date && <p className="mt-1 text-xs text-red-400">{fieldErrors.date}</p>}
        </div>
      </div>
    </div>
  );
}
