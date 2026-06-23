import { aurumBalanceTrackerApi } from './client.ts';
import type { SupplierResponse } from '../types/responses/suppliersResponse.ts';
import type { SupplierRequest } from '../types/requests/supplierRequest.ts';

export const postSupplier = async (data: SupplierRequest): Promise<SupplierResponse> => {
  const response = await aurumBalanceTrackerApi.post<SupplierResponse>('/v1/suppliers', data);
  return response.data;
};
