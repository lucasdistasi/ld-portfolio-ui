import { aurumBalanceTrackerApi } from './client.ts';
import type { VaultResponse } from '../types/responses/vaultResponse.ts';
import type { VaultRequest } from '../types/requests/vaultRequest.ts';

export const postVault = async (data: VaultRequest): Promise<VaultResponse> => {
  const response = await aurumBalanceTrackerApi.post<VaultResponse>('/v1/vaults', data);
  return response.data;
};
