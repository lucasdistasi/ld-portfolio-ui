import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function PrivacyModeToggle() {
  const [isHidden, setIsHidden] = useState(false);
  const label = isHidden ? 'Show financial values' : 'Hide financial values';

  return (
    <button
      type="button"
      onClick={() => setIsHidden((previous) => !previous)}
      aria-label="Toggle privacy mode"
      aria-pressed={isHidden}
      title={label}
      className="hover:bg-accent hover:text-accent-foreground flex items-center justify-center rounded-md p-2 transition-colors"
    >
      {isHidden ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
}
