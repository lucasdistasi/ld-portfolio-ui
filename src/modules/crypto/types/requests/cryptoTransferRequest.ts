import type { CryptoAssetRequest } from './cryptoAssetRequest.ts';

export interface CryptoTransferFeeRequest {
  amount: string;
  asset: CryptoAssetRequest;
}

export interface CryptoTransferRequest {
  holdingId: string;
  targetPlatformId: string;
  quantityToTransfer: string;
  sendFullQuantity: boolean;
  fee?: CryptoTransferFeeRequest | null;
}
