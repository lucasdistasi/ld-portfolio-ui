export interface PortfolioAllocationResponse {
  data: AllocationData;
  cachedAt: string;
}

interface AllocationData {
  gold: number;
  cedears: number;
  crypto: number;
}
