import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { EXCHANGE_OPTIONS } from './addTransactionDialog.options';
import type { FieldErrors } from './addTransactionDialog.types';
import { GroupLabel } from './TransactionFormLabels';

interface Props {
  exchange: string;
  transactionType: string;
  fieldErrors: FieldErrors;
  onExchangeChange: (exchange: string) => void;
  onTransactionTypeChange: (transactionType: string) => void;
}

export function TransactionOperationStep({
  exchange,
  transactionType,
  fieldErrors,
  onExchangeChange,
  onTransactionTypeChange,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <GroupLabel>Exchange</GroupLabel>
        <Select value={exchange} onValueChange={onExchangeChange}>
          <SelectTrigger
            aria-label="Exchange"
            aria-invalid={!!fieldErrors.exchange}
            className={`bg-background border-border w-full ${
              fieldErrors.exchange ? 'border-red-500 focus-visible:ring-red-500' : ''
            }`}
          >
            <SelectValue placeholder="Select exchange" />
          </SelectTrigger>
          <SelectContent>
            {EXCHANGE_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {fieldErrors.exchange && <p className="mt-1 text-xs text-red-400">{fieldErrors.exchange}</p>}
      </div>

      <div className="space-y-3">
        <GroupLabel>Transaction Type</GroupLabel>
        <Select value={transactionType} onValueChange={onTransactionTypeChange}>
          <SelectTrigger
            aria-label="Transaction type"
            aria-invalid={!!fieldErrors.transactionType}
            className={`bg-background border-border w-full ${
              fieldErrors.transactionType ? 'border-red-500 focus-visible:ring-red-500' : ''
            }`}
          >
            <SelectValue placeholder="Buy / Sell" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="buy">Buy</SelectItem>
            <SelectItem value="sell">Sell</SelectItem>
          </SelectContent>
        </Select>
        {fieldErrors.transactionType && <p className="mt-1 text-xs text-red-400">{fieldErrors.transactionType}</p>}
      </div>
    </div>
  );
}
