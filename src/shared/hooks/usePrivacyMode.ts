import { create } from 'zustand';

const STORAGE_KEY = 'privacy-mode';

interface PrivacyModeState {
  isHidden: boolean;
  toggle: () => void;
}

function getInitialIsHidden() {
  const storedValue = localStorage.getItem(STORAGE_KEY);
  return storedValue === 'true';
}

export const usePrivacyMode = create<PrivacyModeState>()((set) => ({
  isHidden: getInitialIsHidden(),

  toggle: () =>
    set((state) => {
      const isHidden = !state.isHidden;
      localStorage.setItem(STORAGE_KEY, String(isHidden));

      return { isHidden };
    }),
}));
