import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SensitiveValue } from './SensitiveValue';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';

describe('SensitiveValue', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    localStorage.removeItem('balances-hidden');
    usePrivacyMode.setState({ isHidden: false });
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    localStorage.removeItem('balances-hidden');
    usePrivacyMode.setState({ isHidden: false });
  });

  it('renders the original value while visibility is enabled', () => {
    render(<SensitiveValue>$1,000,000.00</SensitiveValue>);

    expect(screen.getByText('$1,000,000.00')).toBeInTheDocument();
  });

  it('replaces the value with an accessible mask while hidden', () => {
    usePrivacyMode.setState({ isHidden: true });

    render(<SensitiveValue>$1,000,000.00</SensitiveValue>);

    expect(screen.getByText('Hidden')).toBeInTheDocument();
    expect(screen.getByText('••••••')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByText('$1,000,000.00')).not.toBeInTheDocument();
  });
});
