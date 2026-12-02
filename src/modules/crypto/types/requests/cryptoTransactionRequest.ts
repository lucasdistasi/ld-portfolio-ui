export interface CryptoAssetRequest {
  coingeckoId: string;
  coinMarketCapId: number;
}

export interface CryptoTransactionFeeRequest {
  amount: string;
  asset: CryptoAssetRequest;
  deductedFromReceivedAmount: boolean;
}

export interface CryptoTransactionRequest {
  platformId: string;
  side: 'BUY' | 'SELL';
  occurredAt: string;
  baseAsset: CryptoAssetRequest;
  quoteAsset: CryptoAssetRequest;
  baseQuantity: string;
  quoteAmount: string;
  unitPrice: string;
  fee: CryptoTransactionFeeRequest | null;
}
