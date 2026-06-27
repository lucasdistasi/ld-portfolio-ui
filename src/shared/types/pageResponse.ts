export interface PageResponse<T> {
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  content: T[];
}
