export interface FearAndGreedIndexResponse {
  data: FearAndGreedIndexData;
  cachedAt: string;
}

interface FearAndGreedIndexData {
  crypto: IndexData;
  stock: IndexData;
}

interface IndexData {
  value: number;
  description: string;
}
