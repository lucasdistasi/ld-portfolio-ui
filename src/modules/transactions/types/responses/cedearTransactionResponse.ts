export interface CedearTransactionResponse {
  id: string;
  ticker: string;
  quantity: number;
  transactionType: string;
  arsCostBasis: string;
  usdCostBasis: string;
  ccl: string;
  broker: string;
  date: string;
  splitAdjusted: boolean;
  originalTransactionDetails: OriginalTransactionDetails | null;
}

interface OriginalTransactionDetails {
  originalArsTransactionDetails: OriginalArsTransactionDetails;
  originalUsdTransactionDetails: OriginalUsdTransactionDetails;
}

interface OriginalArsTransactionDetails {
  unitPrice: string;
  taxes: Taxes;
  totalNetAmount: string;
}

interface OriginalUsdTransactionDetails {
  unitPrice: string;
  taxes: Taxes;
  totalNetAmount: string;
}

interface Taxes {
  iva: string;
  commission: string;
  marketFee: string;
}
