import { useQuery } from '@tanstack/react-query';
import type { SupplierResponse } from '../types/responses/suppliersResponse.ts';
import { getSuppliers } from '../api/getSuppliers.ts';

export function useGetSuppliers(enabled = true) {
  return useQuery<SupplierResponse[]>({
    queryKey: ['getSuppliers'],
    queryFn: getSuppliers,
    staleTime: 60_000,
    gcTime: 300_000,
    enabled,
  });
}
