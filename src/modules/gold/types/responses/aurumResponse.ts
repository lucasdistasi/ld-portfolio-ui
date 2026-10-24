import type { VaultResponse } from './vaultResponse.ts';

export interface AurumResponse {
  id: string;
  price: string;
  grams: string;
  karat: number;
  type: string;
  description: string;
  supplier: string;
  vault: VaultResponse;
}
