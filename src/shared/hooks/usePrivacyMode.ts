import { create } from 'zustand';

const STORAGE_KEY = 'privacy-mode';
const LEGACY_STORAGE_KEY = 'balances-hidden';

interface PrivacyModeState {
  isHidden: boolean;
  toggle: () => void;
}

function getInitialIsHidden() {
  const storedValue = localStorage.getItem(STORAGE_KEY);
  if (storedValue != null) return storedValue === 'true';

  const legacyValue = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (legacyValue === 'true') {
    localStorage.setItem(STORAGE_KEY, legacyValue);
    return true;
  }

  return false;
}

export const usePrivacyMode = create<PrivacyModeState>()((set) => ({
  isHidden: getInitialIsHidden(),

  toggle: () =>
    set((state) => {
      const isHidden = !state.isHidden;
      localStorage.setItem(STORAGE_KEY, String(isHidden));
      localStorage.removeItem(LEGACY_STORAGE_KEY);

      return { isHidden };
    }),
}));
