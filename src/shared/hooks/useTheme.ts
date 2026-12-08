import { create } from 'zustand';

interface ThemeState {
  isDark: boolean;
  toggle: () => void;
}

function applyTheme(isDark: boolean) {
  document.documentElement.classList.toggle('dark', isDark);
  localStorage.setItem('color-theme', isDark ? 'dark' : 'light');
}

const initialIsDark = localStorage.getItem('color-theme') !== 'light';

export const useTheme = create<ThemeState>()((set) => ({
  isDark: initialIsDark,

  toggle: () =>
    set((themeState) => {
      const next = !themeState.isDark;
      applyTheme(next);

      return { isDark: next };
    }),
}));

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== 'color-theme' && event.key !== null) return;

    const isDark = event.newValue !== 'light';
    document.documentElement.classList.toggle('dark', isDark);
    useTheme.setState({ isDark });
  });
}
