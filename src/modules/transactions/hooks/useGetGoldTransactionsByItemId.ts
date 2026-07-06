import { useQuery } from '@tanstack/react-query';
import { getGoldTransactionsByItemId } from '@/modules/transactions/api/getGoldTransactionsByItemId';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse';

export function useGetGoldTransactionsByItemId(itemId: string | null) {
  return useQuery<GoldTransactionResponse[]>({
    queryKey: ['getGoldTransactionsByItemId', itemId],
    queryFn: () => getGoldTransactionsByItemId(itemId!),
    enabled: !!itemId,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
