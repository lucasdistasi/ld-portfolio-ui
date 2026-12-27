import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import type { FieldErrors } from './addTransactionDialog.types';
import type { PlatformResponse } from '../types/responses/platformResponse';
import { GroupLabel } from './TransactionFormLabels';

interface Props {
  platformId: string;
  platforms: PlatformResponse[];
  isLoadingPlatforms: boolean;
  hasPlatformError: boolean;
  isLoadingHoldings: boolean;
  hasHoldingsError: boolean;
  transactionType: string;
  fieldErrors: FieldErrors;
  onPlatformChange: (platformId: string) => void;
  onTransactionTypeChange: (transactionType: string) => void;
  onRetryPlatforms: () => void;
  onRetryHoldings: () => void;
}

export function TransactionOperationStep({
  platformId,
  platforms,
  isLoadingPlatforms,
  hasPlatformError,
  isLoadingHoldings,
  hasHoldingsError,
  transactionType,
  fieldErrors,
  onPlatformChange,
  onTransactionTypeChange,
  onRetryPlatforms,
  onRetryHoldings,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <GroupLabel>Platform</GroupLabel>
        <Select value={platformId} onValueChange={onPlatformChange}>
          <SelectTrigger
            aria-label="Platform"
            aria-invalid={!!fieldErrors.platformId}
            className={`bg-background border-border w-full ${
              fieldErrors.platformId ? 'border-red-500 focus-visible:ring-red-500' : ''
            }`}
          >
            <SelectValue placeholder="Select a platform" />
          </SelectTrigger>
          <SelectContent>
            {isLoadingPlatforms && (
              <SelectItem value="loading-platforms" disabled>
                Loading platforms...
              </SelectItem>
            )}
            {!isLoadingPlatforms &&
              platforms.length > 0 &&
              platforms.map((platform) => (
                <SelectItem key={platform.id} value={platform.id}>
                  {platform.name}
                </SelectItem>
              ))}
            {!isLoadingPlatforms && platforms.length === 0 && (
              <SelectItem value="no-cex-platforms" disabled>
                No CEX platforms found
              </SelectItem>
            )}
          </SelectContent>
        </Select>
        {fieldErrors.platformId && <p className="mt-1 text-xs text-red-400">{fieldErrors.platformId}</p>}
        {hasPlatformError && (
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-red-400">Could not load platforms.</p>
            <button type="button" className="text-xs text-blue-400 hover:underline" onClick={onRetryPlatforms}>
              Retry
            </button>
          </div>
        )}
        {Boolean(platformId) && isLoadingHoldings && (
          <p role="status" className="text-muted-foreground text-xs">
            Loading assets for this platform...
          </p>
        )}
        {Boolean(platformId) && hasHoldingsError && (
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-red-400">Could not load assets for this platform.</p>
            <button type="button" className="text-xs text-blue-400 hover:underline" onClick={onRetryHoldings}>
              Retry
            </button>
          </div>
        )}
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
