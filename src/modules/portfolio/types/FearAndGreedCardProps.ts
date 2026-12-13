import type { StocksFearAndGreedIndex } from '@/modules/portfolio/types/responses/fearAndGreedIndexResponse.ts';

export interface StockFearAndGreedCardProps {
  data: StocksFearAndGreedIndex | null | undefined;
}

export interface CryptoFearAndGreedCardProps {
  data: {
    source: string;
    value: number | null;
    description: string | null;
  }[];
}
