import { useState } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/shadcn/components/ui/dialog';
import {
  addUniqueFeeAssetOption,
  createFeeAssetOption,
  getMockExchangeCryptos,
  STABLECOIN_OPTIONS,
} from './addTransactionDialog.options';
import type { DialogStep, FeeAssetOption, FieldErrors, FormState } from './addTransactionDialog.types';
import { subtractDecimalStrings } from './transactionAmountMath';
import { TransactionFeeDateStep } from './TransactionFeeDateStep';
import { TransactionOperationStep } from './TransactionOperationStep';
import { TransactionReviewStep } from './TransactionReviewStep';
import { TransactionTradeStep } from './TransactionTradeStep';

interface Props {
  open: boolean;
  onClose: () => void;
}

const EMPTY: FormState = {
  coingeckoId: '',
  coinmarketcapId: '',
  cryptoSelection: '',
  stablecoinCoingeckoId: '',
  stablecoinCoinmarketcapId: '',
  stablecoinSelection: '',
  quantity: '',
  totalAmount: '',
  unitPrice: '',
  feeAssetSelection: '',
  feeCoingeckoId: '',
  feeCoinmarketcapId: '',
  feeAmount: '',
  feeDeductedFromReceivedAmount: false,
  transactionType: '',
  exchange: '',
  date: '',
};

const STEP_LABELS = ['Operation', 'Trade', 'Fee & Date', 'Review'] as const;

function isPositiveNumber(value: string) {
  const number = Number(value);
  return value.trim() !== '' && Number.isFinite(number) && number > 0;
}

function toIsoDateTime(value: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function logPayloadPreview(form: FormState) {
  // eslint-disable-next-line no-console -- Requested temporary visibility into the future API payload.
  console.info('[AddTransactionDialog] Payload preview', {
    exchange: form.exchange,
    side: form.transactionType.toUpperCase(),
    occurredAt: toIsoDateTime(form.date),
    baseAsset: {
      coingeckoId: form.coingeckoId,
      coinmarketcapId: form.coinmarketcapId,
    },
    quoteAsset: {
      coingeckoId: form.stablecoinCoingeckoId,
      coinmarketcapId: form.stablecoinCoinmarketcapId,
    },
    baseQuantity: form.quantity,
    quoteAmount: form.totalAmount,
    unitPrice: form.unitPrice,
    fee: form.feeAssetSelection
      ? {
          amount: form.feeAmount,
          asset: {
            coingeckoId: form.feeCoingeckoId,
            coinmarketcapId: form.feeCoinmarketcapId,
          },
          deductedFromReceivedAmount: form.feeDeductedFromReceivedAmount,
        }
      : null,
  });
}

export function AddTransactionDialog({ open, onClose }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [step, setStep] = useState<DialogStep>(1);

  const isBuy = form.transactionType === 'buy';
  const isManualCrypto = isBuy && form.cryptoSelection === 'other';
  const exchangeCryptos = getMockExchangeCryptos(form.exchange);
  const selectedStablecoin = STABLECOIN_OPTIONS.find(({ value }) => value === form.stablecoinSelection);
  const selectedCrypto = exchangeCryptos.find(({ coingeckoId }) => coingeckoId === form.cryptoSelection);
  const receivedAssetIds = isBuy
    ? { coingeckoId: form.coingeckoId, coinmarketcapId: form.coinmarketcapId }
    : {
        coingeckoId: form.stablecoinCoingeckoId,
        coinmarketcapId: form.stablecoinCoinmarketcapId,
      };
  const canDeductFeeFromReceivedAmount = Boolean(
    form.feeAssetSelection &&
    form.feeCoingeckoId === receivedAssetIds.coingeckoId &&
    form.feeCoinmarketcapId === receivedAssetIds.coinmarketcapId,
  );
  const unitPriceUnit = selectedStablecoin
    ? `${selectedStablecoin.symbol} / ${selectedCrypto?.symbol ?? 'crypto'}`
    : null;
  const cryptoUnit = selectedCrypto?.symbol ?? (isManualCrypto ? form.coingeckoId : 'crypto');
  const stablecoinUnit = selectedStablecoin?.symbol ?? (form.stablecoinCoingeckoId || 'stablecoin');
  const cryptoDescription = selectedCrypto
    ? `${selectedCrypto.name} (${selectedCrypto.symbol})`
    : isManualCrypto
      ? `Manual IDs — CoinGecko: ${form.coingeckoId}; CoinMarketCap: ${form.coinmarketcapId}`
      : '—';
  const stablecoinDescription = selectedStablecoin
    ? selectedStablecoin.label
    : form.stablecoinSelection === 'other'
      ? `Manual IDs — CoinGecko: ${form.stablecoinCoingeckoId}; CoinMarketCap: ${form.stablecoinCoinmarketcapId}`
      : '—';
  const grossReceivedAmount = isBuy ? form.quantity : form.totalAmount;
  const estimatedAmountReceived = form.feeDeductedFromReceivedAmount
    ? subtractDecimalStrings(grossReceivedAmount, form.feeAmount)
    : grossReceivedAmount || null;
  const receivedAssetUnit = isBuy ? cryptoUnit : stablecoinUnit;

  const feeAssetOptions: FeeAssetOption[] = [];

  if (isManualCrypto) {
    addUniqueFeeAssetOption(
      feeAssetOptions,
      createFeeAssetOption(`Crypto bought (manual IDs) — ${form.coingeckoId}`, form.coingeckoId, form.coinmarketcapId),
    );
  }

  if (selectedCrypto) {
    addUniqueFeeAssetOption(
      feeAssetOptions,
      createFeeAssetOption(
        `${selectedCrypto.name} (${selectedCrypto.symbol})`,
        selectedCrypto.coingeckoId,
        selectedCrypto.coinmarketcapId,
      ),
    );
  }

  if (selectedStablecoin) {
    addUniqueFeeAssetOption(
      feeAssetOptions,
      createFeeAssetOption(
        selectedStablecoin.label,
        selectedStablecoin.coingeckoId,
        selectedStablecoin.coinmarketcapId,
      ),
    );
  } else if (form.stablecoinSelection === 'other' && form.stablecoinCoingeckoId && form.stablecoinCoinmarketcapId) {
    addUniqueFeeAssetOption(
      feeAssetOptions,
      createFeeAssetOption(
        `Stablecoin — ${form.stablecoinCoingeckoId}`,
        form.stablecoinCoingeckoId,
        form.stablecoinCoinmarketcapId,
      ),
    );
  }

  exchangeCryptos.forEach((crypto) => {
    addUniqueFeeAssetOption(
      feeAssetOptions,
      createFeeAssetOption(`${crypto.name} (${crypto.symbol})`, crypto.coingeckoId, crypto.coinmarketcapId),
    );
  });
  const selectedFeeAsset = feeAssetOptions.find(({ value }) => value === form.feeAssetSelection);

  const clearError = (key: keyof FormState) => {
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const handleInputChange = (key: keyof FormState) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const isTransactionAssetId =
      key === 'coingeckoId' ||
      key === 'coinmarketcapId' ||
      key === 'stablecoinCoingeckoId' ||
      key === 'stablecoinCoinmarketcapId';
    const nextForm = {
      ...form,
      [key]: value,
      ...(isTransactionAssetId
        ? {
            feeAssetSelection: '',
            feeCoingeckoId: '',
            feeCoinmarketcapId: '',
            feeAmount: '',
            feeDeductedFromReceivedAmount: false,
          }
        : {}),
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    clearError(key);
  };

  const handleExchangeChange = (exchange: string) => {
    const nextForm = {
      ...form,
      exchange,
      cryptoSelection: '',
      coingeckoId: '',
      coinmarketcapId: '',
      feeAssetSelection: '',
      feeCoingeckoId: '',
      feeCoinmarketcapId: '',
      feeAmount: '',
      feeDeductedFromReceivedAmount: false,
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    setFieldErrors({});
  };

  const handleTransactionTypeChange = (transactionType: string) => {
    const nextForm = {
      ...form,
      transactionType,
      coingeckoId: '',
      coinmarketcapId: '',
      cryptoSelection: '',
      feeAssetSelection: '',
      feeCoingeckoId: '',
      feeCoinmarketcapId: '',
      feeAmount: '',
      feeDeductedFromReceivedAmount: false,
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    setFieldErrors({});
  };

  const handleStablecoinChange = (stablecoinSelection: string) => {
    const stablecoin = STABLECOIN_OPTIONS.find((option) => option.value === stablecoinSelection);
    const nextForm = {
      ...form,
      stablecoinSelection,
      stablecoinCoingeckoId: stablecoin?.coingeckoId ?? '',
      stablecoinCoinmarketcapId: stablecoin?.coinmarketcapId ?? '',
      feeAssetSelection: '',
      feeCoingeckoId: '',
      feeCoinmarketcapId: '',
      feeAmount: '',
      feeDeductedFromReceivedAmount: false,
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next.stablecoinSelection;
      delete next.stablecoinCoingeckoId;
      delete next.stablecoinCoinmarketcapId;
      return next;
    });
  };

  const handleFeeAssetChange = (feeAssetSelection: string) => {
    const feeAsset = feeAssetOptions.find((option) => option.value === feeAssetSelection);
    const nextForm = {
      ...form,
      feeAssetSelection,
      feeCoingeckoId: feeAsset?.coingeckoId ?? '',
      feeCoinmarketcapId: feeAsset?.coinmarketcapId ?? '',
      feeAmount: '',
      feeDeductedFromReceivedAmount: false,
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    clearError('feeAssetSelection');
  };

  const handleFeeDeductedFromReceivedAmountChange = (deducted: boolean) => {
    const nextForm = { ...form, feeDeductedFromReceivedAmount: deducted };
    setForm(nextForm);
    logPayloadPreview(nextForm);
  };

  const handleCryptoChange = (cryptoSelection: string) => {
    const crypto = exchangeCryptos.find((option) => option.coingeckoId === cryptoSelection);
    const nextForm = {
      ...form,
      cryptoSelection,
      coingeckoId: crypto?.coingeckoId ?? '',
      coinmarketcapId: crypto?.coinmarketcapId ?? '',
      feeAssetSelection: '',
      feeCoingeckoId: '',
      feeCoinmarketcapId: '',
      feeAmount: '',
      feeDeductedFromReceivedAmount: false,
    };
    setForm(nextForm);
    logPayloadPreview(nextForm);
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next.cryptoSelection;
      delete next.coingeckoId;
      delete next.coinmarketcapId;
      return next;
    });
  };

  const handleClose = () => {
    setForm(EMPTY);
    setFieldErrors({});
    setStep(1);
    onClose();
  };

  const validateStep = (stepToValidate: DialogStep) => {
    const errors: FieldErrors = {};

    if (stepToValidate === 1) {
      if (!form.exchange) errors.exchange = 'Select an exchange.';
      if (!form.transactionType) errors.transactionType = 'Select a transaction type.';
    }

    if (stepToValidate === 2) {
      if (!form.cryptoSelection) {
        errors.cryptoSelection = 'Select a crypto.';
      } else {
        if (!form.coingeckoId) errors.coingeckoId = 'CoinGecko ID is required.';
        if (!form.coinmarketcapId) errors.coinmarketcapId = 'CoinMarketCap ID is required.';
      }

      if (!form.stablecoinSelection) {
        errors.stablecoinSelection = 'Select a stablecoin.';
      } else if (form.stablecoinSelection === 'other') {
        if (!form.stablecoinCoingeckoId) errors.stablecoinCoingeckoId = 'CoinGecko ID is required.';
        if (!form.stablecoinCoinmarketcapId) errors.stablecoinCoinmarketcapId = 'CoinMarketCap ID is required.';
      }

      if (!isPositiveNumber(form.quantity)) errors.quantity = 'Enter a quantity greater than 0.';
      if (!isPositiveNumber(form.totalAmount)) errors.totalAmount = 'Enter a total amount greater than 0.';
      if (!isPositiveNumber(form.unitPrice)) errors.unitPrice = 'Enter a unit price greater than 0.';
    }

    if (stepToValidate === 3) {
      const hasFeeAsset = Boolean(form.feeAssetSelection);
      const hasFeeAmount = form.feeAmount.trim() !== '';
      if (!hasFeeAsset && hasFeeAmount) errors.feeAssetSelection = 'Select a fee currency.';
      if (hasFeeAsset && !isPositiveNumber(form.feeAmount)) errors.feeAmount = 'Enter a fee amount greater than 0.';
      if (
        form.feeDeductedFromReceivedAmount &&
        isPositiveNumber(form.feeAmount) &&
        subtractDecimalStrings(grossReceivedAmount, form.feeAmount) === null
      ) {
        errors.feeAmount = 'The fee cannot exceed the gross amount received.';
      }
      const transactionDate = new Date(form.date);
      if (!form.date || Number.isNaN(transactionDate.getTime())) {
        errors.date = 'Select a date and time.';
      } else if (transactionDate.getTime() > Date.now()) {
        errors.date = 'Date and time cannot be in the future.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContinue = () => {
    if (!validateStep(step)) return;
    setStep((current) => (current + 1) as DialogStep);
  };

  const handleBack = () => {
    setFieldErrors({});
    setStep((current) => (current - 1) as DialogStep);
  };

  const handleSubmit = () => {
    if (!validateStep(3)) {
      setStep(3);
      return;
    }
    // TODO: replace this mock submit with a real API call.
    logPayloadPreview(form);
    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && handleClose()}>
      <DialogContent className="flex max-h-[90dvh] max-w-lg flex-col overflow-hidden">
        <DialogHeader className="shrink-0 space-y-5">
          <DialogTitle>Add Transaction</DialogTitle>
          <div
            role="progressbar"
            aria-label="Transaction progress"
            aria-valuemin={1}
            aria-valuemax={4}
            aria-valuenow={step}
            aria-valuetext={`Step ${step} of 4: ${STEP_LABELS[step - 1]}`}
            className="flex gap-3"
          >
            {STEP_LABELS.map((label, index) => (
              <div key={label} className="min-w-0 flex-1">
                <div
                  aria-hidden="true"
                  className={`mb-1 h-1 rounded-full ${step >= index + 1 ? 'bg-blue-600' : 'bg-muted'}`}
                />
                <p className={`truncate text-xs ${step === index + 1 ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {index + 1}. {label}
                </p>
              </div>
            ))}
          </div>
        </DialogHeader>

        <div className="dialog-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4">
          {step === 1 && (
            <TransactionOperationStep
              exchange={form.exchange}
              transactionType={form.transactionType}
              fieldErrors={fieldErrors}
              onExchangeChange={handleExchangeChange}
              onTransactionTypeChange={handleTransactionTypeChange}
            />
          )}
          {step === 2 && (
            <TransactionTradeStep
              form={form}
              fieldErrors={fieldErrors}
              isBuy={isBuy}
              isManualCrypto={isManualCrypto}
              cryptoSectionTitle={isBuy ? 'Crypto Bought' : 'Crypto Sold'}
              stablecoinSectionTitle={isBuy ? 'Stablecoin Paid' : 'Stablecoin Received'}
              quantityInfo="Crypto quantity executed before fees"
              totalAmountInfo={isBuy ? 'Stablecoin amount paid before fees' : 'Stablecoin amount received before fees'}
              unitPriceUnit={unitPriceUnit}
              exchangeCryptos={exchangeCryptos}
              onInputChange={handleInputChange}
              onCryptoChange={handleCryptoChange}
              onStablecoinChange={handleStablecoinChange}
            />
          )}
          {step === 3 && (
            <TransactionFeeDateStep
              form={form}
              fieldErrors={fieldErrors}
              feeAssetOptions={feeAssetOptions}
              feeDeductedFromReceivedAmount={form.feeDeductedFromReceivedAmount}
              canDeductFeeFromReceivedAmount={canDeductFeeFromReceivedAmount}
              onFeeAssetChange={handleFeeAssetChange}
              onFeeDeductedFromReceivedAmountChange={handleFeeDeductedFromReceivedAmountChange}
              onInputChange={handleInputChange}
            />
          )}
          {step === 4 && (
            <TransactionReviewStep
              form={form}
              cryptoDescription={cryptoDescription}
              stablecoinDescription={stablecoinDescription}
              cryptoUnit={cryptoUnit}
              stablecoinUnit={stablecoinUnit}
              feeAssetDescription={selectedFeeAsset?.label ?? null}
              receivedAssetUnit={receivedAssetUnit}
              estimatedAmountReceived={estimatedAmountReceived}
            />
          )}
        </div>

        <DialogFooter className="shrink-0 gap-2 px-6 pt-0 pb-6">
          {step === 1 ? (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:bg-accent"
              onClick={handleClose}
            >
              Cancel
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:bg-accent"
              onClick={handleBack}
            >
              Back
            </Button>
          )}
          {step < 4 ? (
            <Button type="button" className="bg-blue-600 text-white hover:bg-blue-700" onClick={handleContinue}>
              Continue
            </Button>
          ) : (
            <Button type="button" className="bg-blue-600 text-white hover:bg-blue-700" onClick={handleSubmit}>
              Add Transaction
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
