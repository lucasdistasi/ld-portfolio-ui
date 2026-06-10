import { useTheme } from '@/shared/hooks/useTheme';
import DarkButton from './DarkButton';
import LightButton from './LightButton';

export function DarkModeToggle() {
  const { isDark, toggle } = useTheme();

  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="hover:bg-accent hover:text-accent-foreground flex items-center justify-center rounded-md p-2 transition-colors"
    >
      {isDark ? <LightButton /> : <DarkButton />}
    </button>
  );
}
