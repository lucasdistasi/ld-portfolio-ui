export interface PageResponse<T> {
  page: number;
  totalPages: number;
  totalElements: number;
  currentPageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  content: T[];
}
