import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PrivacyModeToggle } from './PrivacyModeToggle';

describe('PrivacyModeToggle', () => {
  it('toggles the privacy mode state', async () => {
    const user = userEvent.setup();
    render(<PrivacyModeToggle />);

    const hideButton = screen.getByRole('button', { name: 'Toggle privacy mode' });
    expect(hideButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(hideButton);

    const showButton = screen.getByRole('button', { name: 'Toggle privacy mode' });
    expect(showButton).toHaveAttribute('aria-pressed', 'true');

    await user.click(showButton);

    expect(screen.getByRole('button', { name: 'Toggle privacy mode' })).toHaveAttribute('aria-pressed', 'false');
  });
});
