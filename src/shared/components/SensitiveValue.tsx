import type { ReactNode } from 'react';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';

interface SensitiveValueProps {
  children: ReactNode;
}

export function SensitiveValue({ children }: SensitiveValueProps) {
  const isHidden = usePrivacyMode((state) => state.isHidden);

  if (!isHidden) {
    return <>{children}</>;
  }

  return (
    <>
      <span aria-hidden="true">••••••</span>
      <span className="sr-only">Hidden</span>
    </>
  );
}
