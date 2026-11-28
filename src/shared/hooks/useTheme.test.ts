import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTheme } from './useTheme';

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    useTheme.setState({ isDark: false });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('persists each toggle and synchronizes the document class', () => {
    useTheme.getState().toggle();

    expect(useTheme.getState().isDark).toBe(true);
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('color-theme')).toBe('dark');

    useTheme.getState().toggle();

    expect(useTheme.getState().isDark).toBe(false);
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem('color-theme')).toBe('light');
  });

  it('initializes from the saved light preference', async () => {
    localStorage.setItem('color-theme', 'light');
    vi.resetModules();

    const { useTheme: freshTheme } = await import('./useTheme');

    expect(freshTheme.getState().isDark).toBe(false);
  });
});
