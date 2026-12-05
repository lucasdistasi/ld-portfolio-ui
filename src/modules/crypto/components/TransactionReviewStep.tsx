import type { ReactNode } from 'react';
import type { FormState } from './addTransactionDialog.types';
import { GroupLabel } from './TransactionFormLabels';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

interface Props {
  form: FormState;
  cryptoDescription: string;
  stablecoinDescription: string;
  cryptoUnit: string;
  stablecoinUnit: string;
  feeAssetDescription: string | null;
  receivedAssetUnit: string;
  estimatedAmountReceived: string | null;
}

function SummaryRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="border-border/60 flex items-start justify-between gap-4 border-b py-3 last:border-0">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="text-right text-sm font-medium break-all">{value}</dd>
    </div>
  );
}

export function TransactionReviewStep({
  form,
  cryptoDescription,
  stablecoinDescription,
  cryptoUnit,
  stablecoinUnit,
  feeAssetDescription,
  receivedAssetUnit,
  estimatedAmountReceived,
}: Props) {
  const formattedDate = new Date(form.date).toLocaleString();

  return (
    <div className="space-y-5 pt-2">
      <div>
        <GroupLabel>Transaction Summary</GroupLabel>
        <dl className="divide-border/60 border-border mt-2 divide-y rounded-lg border px-4">
          <SummaryRow label="Platform" value={form.exchange} />
          <SummaryRow label="Type" value={form.transactionType.toUpperCase()} />
          <SummaryRow label="Crypto" value={cryptoDescription} />
          <SummaryRow label="Stablecoin" value={stablecoinDescription} />
          <SummaryRow
            label="Executed Quantity (before fee)"
            value={<SensitiveValue>{`${form.quantity} ${cryptoUnit}`}</SensitiveValue>}
          />
          <SummaryRow label="Unit Price" value={`${form.unitPrice} ${stablecoinUnit} / ${cryptoUnit}`} />
          <SummaryRow
            label="Total Amount (before fee)"
            value={<SensitiveValue>{`${form.totalAmount} ${stablecoinUnit}`}</SensitiveValue>}
          />
          <SummaryRow
            label="Fee"
            value={
              feeAssetDescription ? (
                <>
                  <SensitiveValue>{`${form.feeAmount} ${feeAssetDescription}`}</SensitiveValue>
                  {' · '}
                  {form.feeDeductedFromReceivedAmount ? 'deducted from received amount' : 'charged separately'}
                </>
              ) : (
                'None'
              )
            }
          />
          <SummaryRow label="Date & Time" value={formattedDate} />
        </dl>
      </div>

      <div className="rounded-lg border border-blue-500/30 bg-blue-500/5 px-4 py-3">
        <p className="text-muted-foreground text-xs">Estimated amount received</p>
        <p className="mt-1 text-lg font-semibold">
          {estimatedAmountReceived === null ? (
            'Unable to estimate'
          ) : (
            <SensitiveValue>{`~${estimatedAmountReceived} ${receivedAssetUnit}`}</SensitiveValue>
          )}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">The final amount may vary slightly.</p>
      </div>
    </div>
  );
}
