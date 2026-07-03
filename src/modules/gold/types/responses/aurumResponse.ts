import type { SupplierResponse } from './suppliersResponse.ts';

export interface AurumResponse {
  id: string;
  price: string;
  grams: string;
  karat: number;
  type: string;
  description: string;
  supplier: SupplierResponse;
}
