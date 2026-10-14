import { Button } from '@/shared/shadcn/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { getPageNumbers } from '@/shared/utils/getPageNumbers';

export interface DataTablePaginationProps {
  page: number;
  totalPages: number;
  totalElements: number;
  pageSize: number;
  currentCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: string) => void;
  pageSizeOptions?: number[];
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 15, 20];

export function DataTablePagination({
  page,
  totalPages,
  totalElements,
  pageSize,
  currentCount,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
}: DataTablePaginationProps) {
  const isFirstPage = page === 0;
  const isLastPage = page >= totalPages - 1;

  return (
    <nav aria-label="Table pagination" className="border-border flex items-center justify-between border-t px-6 py-3">
      <div className="flex items-center gap-4">
        <p className="text-muted-foreground text-sm">
          Showing {currentCount} of {totalElements} results
        </p>
        <Select value={String(pageSize)} onValueChange={onPageSizeChange}>
          <SelectTrigger aria-label="Results per page" className="h-8 w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pageSizeOptions.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-1">
        <Button
          size="sm"
          variant="ghost"
          className="text-muted-foreground h-8 w-8 p-0"
          aria-label="Jump back 10 pages"
          disabled={isFirstPage}
          onClick={() => onPageChange(Math.max(0, page - 10))}
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-muted-foreground h-8 w-8 p-0"
          aria-label="Previous page"
          disabled={isFirstPage}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {getPageNumbers(page, totalPages).map((entry) => {
          if (entry.type === 'ellipsis') {
            return (
              <span key={`ellipsis-${entry.position}`} className="text-muted-foreground px-1 text-sm">
                ...
              </span>
            );
          }
          const pageNum = entry.number;
          return (
            <Button
              key={pageNum}
              size="sm"
              variant={pageNum === page ? 'default' : 'ghost'}
              aria-label={`Page ${pageNum + 1}`}
              aria-current={pageNum === page ? 'page' : undefined}
              className={`h-8 min-w-8 p-0 ${
                pageNum === page
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
              onClick={() => onPageChange(pageNum)}
            >
              {pageNum + 1}
            </Button>
          );
        })}

        <Button
          size="sm"
          variant="ghost"
          className="text-muted-foreground h-8 w-8 p-0"
          aria-label="Next page"
          disabled={isLastPage}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-muted-foreground h-8 w-8 p-0"
          aria-label="Jump forward 10 pages"
          disabled={isLastPage}
          onClick={() => onPageChange(Math.min(totalPages - 1, page + 10))}
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}
