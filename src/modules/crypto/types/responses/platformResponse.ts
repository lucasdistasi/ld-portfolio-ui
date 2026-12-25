import type { PlatformType } from '../requests/platformRequest.ts';

export interface PlatformResponse {
  id: string;
  name: string;
  type: PlatformType;
  canEdit: boolean;
  canDelete: boolean;
}
