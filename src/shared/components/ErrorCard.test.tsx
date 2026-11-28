import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ErrorCard } from './ErrorCard';

describe('ErrorCard', () => {
  it('renders status, details, and validation errors', () => {
    render(
      <ErrorCard
        status={503}
        title="Service unavailable"
        detail="Please try again later."
        errors={['The service is offline.']}
      />,
    );

    expect(screen.getByText('Service unavailable (503)')).toBeInTheDocument();
    expect(screen.getByText('Please try again later.')).toBeInTheDocument();
    expect(screen.getByRole('list')).toHaveTextContent('The service is offline.');
  });

  it('uses the default title when optional error details are absent', () => {
    render(<ErrorCard />);

    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
