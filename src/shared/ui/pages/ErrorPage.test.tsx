import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/errors/ApiError';
import type { ProblemDetailResponse } from '@/shared/types/problemDetailResponse';
import ErrorPage from './ErrorPage';

function renderErrorPage(error: unknown) {
  const router = createMemoryRouter(
    [
      { path: '/', element: <h1>Home</h1> },
      {
        path: '/broken',
        loader: () => {
          throw error;
        },
        element: <p>This route should not render</p>,
        errorElement: <ErrorPage />,
        HydrateFallback: () => <p role="status">Loading route…</p>,
      },
    ],
    { initialEntries: ['/broken'] },
  );

  return render(<RouterProvider router={router} />);
}

describe('ErrorPage', () => {
  it('shows the HTTP status and status text for a route response error', async () => {
    renderErrorPage(new Response('Not found', { status: 404, statusText: 'Not Found' }));

    expect(await screen.findByText('404')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Not Found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go back home' })).toHaveAttribute('href', '/');
  });

  it('uses the API problem status for an ApiError', async () => {
    const problem: ProblemDetailResponse = {
      title: 'Service unavailable',
      status: 503,
      detail: 'The service is temporarily unavailable.',
      instance: '/api',
      errors: [],
    };
    renderErrorPage(new ApiError('Request failed', problem));

    expect(await screen.findByText('503')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'An unknown error has occurred' })).toBeInTheDocument();
  });

  it('falls back to a generic 500 for errors without an API status', async () => {
    renderErrorPage(new ApiError('Request failed'));

    expect(await screen.findByText('500')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'An unknown error has occurred' })).toBeInTheDocument();
  });
});
