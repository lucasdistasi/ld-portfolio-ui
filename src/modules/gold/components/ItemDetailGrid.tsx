import type { AurumResponse } from '../types/responses/aurumResponse';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

interface Props {
  response: AurumResponse;
}

export function ItemDetailGrid({ response }: Props) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
      <div className="col-span-2 flex flex-col gap-1">
        <p className="text-muted-foreground text-xs">Description</p>
        <p className="text-sm font-semibold wrap-break-word">{response.description}</p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-muted-foreground text-xs">Type</p>
        <p className="text-sm font-semibold">{response.type}</p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-muted-foreground text-xs">Karat</p>
        <p className="text-sm font-semibold">{response.karat}k</p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-muted-foreground text-xs">Grams</p>
        <p className="text-sm font-semibold">
          <SensitiveValue>{response.grams}g</SensitiveValue>
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-muted-foreground text-xs">Price</p>
        <p className="text-sm font-semibold">
          <SensitiveValue>
            ${Number(response.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </SensitiveValue>
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-muted-foreground text-xs">Vault</p>
        <p className="text-sm font-semibold">{response.vault.name}</p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-muted-foreground text-xs">Supplier</p>
        <p className="text-sm font-semibold">{response.supplier}</p>
      </div>
    </div>
  );
}
