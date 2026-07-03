import { useQuery } from '@tanstack/react-query';
import { getTroyOuncePrice } from '../api/getTroyOuncePrice.ts';
import type { TroyOuncePriceResponse } from '../types/responses/troyOuncePriceResponse.ts';

export function useGetTroyOuncePrice() {
  return useQuery<TroyOuncePriceResponse>({
    queryKey: ['getTroyOuncePrice'],
    queryFn: () => getTroyOuncePrice(),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
