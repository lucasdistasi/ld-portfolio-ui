import type { SupplierResponse } from './suppliersResponse.ts';

export interface AurumResponse {
  id: string;
  price: string;
  grams: string;
  karat: string;
  type: string;
  description: string;
  supplier: SupplierResponse;
}
