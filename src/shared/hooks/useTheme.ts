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
