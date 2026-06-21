import axios from 'axios';
import { ApiError } from '@/shared/errors/ApiError';
import type { ErrorCardProps } from '@/shared/components/ErrorCard';

export function getErrorProps(error: Error | null): ErrorCardProps {
  if (error instanceof ApiError && error.problem) {
    return {
      status: error.problem.status,
      title: 'Error',
      detail: error.problem.detail,
      errors: error.problem.errors,
    };
  }

  if (axios.isAxiosError(error)) {
    return {
      status: error.response?.status ?? 'Unknown',
      title: 'Server Error',
      detail: 'An unexpected error occurred while communicating with the server. Please try again later.',
    };
  }

  return {
    status: 'Unknown',
    title: 'Something went wrong',
    detail: 'An unexpected application error occurred. Please try again later.',
  };
}
