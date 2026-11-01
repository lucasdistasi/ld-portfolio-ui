import type { VaultResponse } from './vaultResponse.ts';

export interface GoldItemResponse {
  id: string;
  price: string;
  grams: string;
  karat: number;
  type: string;
  description: string;
  supplier: string;
  vault: VaultResponse;
}

export interface UnrealizedPnlResponse {
  netUnrealizedPnl: string;
  percentageUnrealizedPnl: string;
}

export interface AurumResponse extends GoldItemResponse {
  unrealizedPnl: UnrealizedPnlResponse | null;
}
