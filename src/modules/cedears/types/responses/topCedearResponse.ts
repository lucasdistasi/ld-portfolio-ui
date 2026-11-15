export interface TopCedearResponse {
  ticker: string;
  balance: string;
  percentage: number;
}

export interface TopCedearsResponse {
  ars: TopCedearResponse[];
  usd: TopCedearResponse[];
}

export type CedearsCurrency = 'ARS' | 'USD';
