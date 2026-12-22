import { transactionServiceApi } from '@/modules/transactions/api/client.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import { parsePageResponse } from '@/shared/utils/parsePageResponse.ts';
import type {
  CryptoTransactionResponse,
  CryptoTransactionType,
} from '@/modules/transactions/types/responses/cryptoTransactionResponse.ts';

export type CryptoSortBy = 'TICKER' | 'NAME' | 'TRANSACTION_TYPE' | 'NET_AMOUNT' | 'EXCHANGE' | 'DATE';

export interface GetCryptoTransactionsParams {
  page?: number;
  size?: number;
  sortBy?: CryptoSortBy;
  sortOrder?: 'ASC' | 'DESC';
  ticker?: string;
  name?: string;
  transactionType?: CryptoTransactionType;
  netAmountGreaterThan?: string;
  netAmountLessThan?: string;
  exchange?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function getCryptoTransactions(
  params: GetCryptoTransactionsParams = {},
): Promise<PageResponse<CryptoTransactionResponse>> {
  const response = await transactionServiceApi.get<PageResponse<CryptoTransactionResponse>>('/v1/crypto-transactions', {
    params,
  });

  return parsePageResponse(response);
}
