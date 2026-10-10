import { describe, expect, it } from 'vitest';
import type { AxiosResponse } from 'axios';
import { ApiError } from '@/shared/errors/ApiError';
import type { PageResponse } from '@/shared/types/pageResponse';
import { parsePageResponse } from '@/shared/utils/parsePageResponse';

function response(data: unknown, status = 200): AxiosResponse<PageResponse<string>> {
  return { data, status } as unknown as AxiosResponse<PageResponse<string>>;
}

describe('parsePageResponse', () => {
  it('returns a valid paginated response unchanged', () => {
    const data: PageResponse<string> = {
      page: 1,
      totalPages: 3,
      totalElements: 5,
      currentPageSize: 2,
      hasNextPage: true,
      hasPreviousPage: true,
      content: ['third', 'fourth'],
    };

    expect(parsePageResponse(response(data))).toBe(data);
  });

  it('returns an empty page for a no-content response', () => {
    expect(parsePageResponse(response(null))).toEqual({
      page: 0,
      totalPages: 0,
      totalElements: 0,
      currentPageSize: 0,
      hasNextPage: false,
      hasPreviousPage: false,
      content: [],
    });
  });

  it('returns an empty page for HTTP 204', () => {
    expect(parsePageResponse(response({ unexpected: true }, 204))).toEqual({
      page: 0,
      totalPages: 0,
      totalElements: 0,
      currentPageSize: 0,
      hasNextPage: false,
      hasPreviousPage: false,
      content: [],
    });
  });

  it.each([
    ['page is not numeric', { page: '0', totalPages: 1, content: [] }],
    ['totalPages is not numeric', { page: 0, totalPages: '1', content: [] }],
    ['content is not an array', { page: 0, totalPages: 1, content: {} }],
  ])('throws ApiError when %s', (_description, data) => {
    expect(() => parsePageResponse(response(data))).toThrow(ApiError);
    expect(() => parsePageResponse(response(data))).toThrow('Unexpected response format');
  });
});
