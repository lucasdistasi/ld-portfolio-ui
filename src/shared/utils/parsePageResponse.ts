import type { AxiosResponse } from 'axios';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import { ApiError } from '@/shared/errors/ApiError.ts';

const EMPTY_PAGE: PageResponse<never> = {
  page: 0,
  totalPages: 0,
  totalElements: 0,
  currentPageSize: 0,
  hasNextPage: false,
  hasPreviousPage: false,
  content: [],
};

export function parsePageResponse<T>(response: AxiosResponse<PageResponse<T>>): PageResponse<T> {
  if (response.status === 204 || !response.data) {
    return EMPTY_PAGE;
  }

  if (
    typeof response.data.page !== 'number' ||
    typeof response.data.totalPages !== 'number' ||
    !Array.isArray(response.data.content)
  ) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
}
