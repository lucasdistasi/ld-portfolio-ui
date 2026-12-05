import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PrivacyModeToggle } from './PrivacyModeToggle';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';

describe('PrivacyModeToggle', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    localStorage.removeItem('balances-hidden');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    localStorage.removeItem('balances-hidden');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  it('toggles and persists privacy mode', async () => {
    const user = userEvent.setup();
    render(<PrivacyModeToggle />);

    const hideButton = screen.getByRole('button', { name: 'Toggle privacy mode' });
    expect(hideButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(hideButton);

    const showButton = screen.getByRole('button', { name: 'Toggle privacy mode' });
    expect(showButton).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem('privacy-mode')).toBe('true');

    await user.click(showButton);

    expect(screen.getByRole('button', { name: 'Toggle privacy mode' })).toHaveAttribute('aria-pressed', 'false');
    expect(localStorage.getItem('privacy-mode')).toBe('false');
  });
});
