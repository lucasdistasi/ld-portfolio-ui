import type { UnrealizedPnlResponse } from '../types/responses/aurumResponse';
import { UnrealizedPnlValue } from './UnrealizedPnlValue';

interface Props {
  value: UnrealizedPnlResponse | null;
}

export function UnrealizedPnlSection({ value }: Props) {
  return (
    <section>
      <h3 className="text-muted-foreground mb-3 text-xs font-semibold tracking-wide uppercase">Unrealized PnL</h3>
      <UnrealizedPnlValue value={value} align="left" />
    </section>
  );
}
