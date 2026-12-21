import { ApiError } from '@/shared/errors/ApiError.ts';
import { cedearsBalanceTrackerApi } from './client.ts';
import type { CedearChangesResponse } from '../types/responses/cedearChangesResponse.ts';

export const getCedearChanges = async (): Promise<CedearChangesResponse[]> => {
  const response = await cedearsBalanceTrackerApi.get<CedearChangesResponse[]>('/v1/insights/cedears/change');

  if (response.status === 204 || !response.data) {
    return [];
  }

  if (!Array.isArray(response.data)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
