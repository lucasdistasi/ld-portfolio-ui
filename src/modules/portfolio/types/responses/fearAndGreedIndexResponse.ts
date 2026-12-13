export interface FearAndGreedIndexResponse {
  data: FearAndGreedIndexData;
  cachedAt: string;
}

export interface FearAndGreedIndexData {
  crypto: CryptoFearAndGreedIndexes;
  stock: StocksFearAndGreedIndex | null;
}

export interface CryptoFearAndGreedIndexes {
  alternativeme: FearAndGreedIndexSource | null;
  coingecko: FearAndGreedIndexSource | null;
  coinmarketcap: FearAndGreedIndexSource | null;
}

interface FearAndGreedIndexValueAndDescription {
  value: number;
  description: string;
}

export type StocksFearAndGreedIndex = FearAndGreedIndexValueAndDescription;

export interface FearAndGreedIndexSource extends FearAndGreedIndexValueAndDescription {
  date: string;
  lastUpdatedAt: string;
}
