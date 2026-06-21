import { aurumBalanceTrackerApi } from './client.ts';
import type { SupplierResponse } from '../types/responses/suppliersResponse.ts';
import { ApiError } from '@/shared/errors/ApiError.ts';

export const getSuppliers = async (): Promise<SupplierResponse[]> => {
  const response = await aurumBalanceTrackerApi.get<SupplierResponse[]>('/v1/suppliers');

  if (response.status === 204 || !response.data) {
    return [];
  }

  if (!Array.isArray(response.data)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
