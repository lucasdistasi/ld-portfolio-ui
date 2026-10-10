import { describe, expect, it } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import { ApiError } from '@/shared/errors/ApiError';
import type { ProblemDetailResponse } from '@/shared/types/problemDetailResponse';
import { getErrorProps } from '@/shared/utils/getErrorProps';

const problem: ProblemDetailResponse = {
  title: 'Validation failed',
  status: 422,
  detail: 'One or more fields are invalid.',
  instance: '/v1/transactions',
  errors: ['Ticker is required'],
};

describe('getErrorProps', () => {
  it('maps an API problem detail to error card props', () => {
    expect(getErrorProps(new ApiError('Request failed', problem))).toEqual({
      status: 422,
      title: 'Error',
      detail: 'One or more fields are invalid.',
      errors: ['Ticker is required'],
    });
  });

  it('uses the generic error presentation when an ApiError has no problem detail', () => {
    expect(getErrorProps(new ApiError('Request failed'))).toEqual({
      status: 'Unknown',
      title: 'Something went wrong',
      detail: 'An unexpected application error occurred. Please try again later.',
    });
  });

  it('maps an HTTP error response to server error props', () => {
    const error = new AxiosError('Request failed');
    error.response = { status: 503 } as AxiosResponse;

    expect(getErrorProps(error)).toEqual({
      status: 503,
      title: 'Server Error',
      detail: 'An unexpected error occurred while communicating with the server. Please try again later.',
    });
  });

  it('uses an unknown status for an Axios error without a response', () => {
    expect(getErrorProps(new AxiosError('Network error'))).toEqual({
      status: 'Unknown',
      title: 'Server Error',
      detail: 'An unexpected error occurred while communicating with the server. Please try again later.',
    });
  });

  it.each([null, new Error('Unexpected failure')])('maps a generic error to the fallback presentation', (error) => {
    expect(getErrorProps(error)).toEqual({
      status: 'Unknown',
      title: 'Something went wrong',
      detail: 'An unexpected application error occurred. Please try again later.',
    });
  });
});
