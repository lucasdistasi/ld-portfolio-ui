export interface AssetAllocationResponse {
  assets: AssetAllocationItemResponse[];
  valuation?: {
    complete: boolean;
    unpricedCryptoCount: number;
  };
}

export interface AssetAllocationItemResponse {
  type: 'bitcoin' | 'stablecoins' | 'altcoins';
  balanceUsd: string | null;
  balanceBtc: string | null;
  allocationPercentage: number | null;
}
