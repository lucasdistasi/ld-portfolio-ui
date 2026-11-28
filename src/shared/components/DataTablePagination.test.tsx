import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { selectOptionWithKeyboard } from '@/test/selectOptionWithKeyboard';
import { DataTablePagination } from './DataTablePagination';

describe('DataTablePagination', () => {
  it('reports page, jump, and page-size changes', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();

    render(
      <DataTablePagination
        page={5}
        totalPages={20}
        totalElements={200}
        pageSize={10}
        currentCount={10}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />,
    );

    expect(screen.getByText('Showing 10 of 200 results')).toBeInTheDocument();
    expect(screen.getAllByText('...')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Page 6' })).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenLastCalledWith(4);

    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenLastCalledWith(6);

    await user.click(screen.getByRole('button', { name: 'Jump back 10 pages' }));
    expect(onPageChange).toHaveBeenLastCalledWith(0);

    await user.click(screen.getByRole('button', { name: 'Jump forward 10 pages' }));
    expect(onPageChange).toHaveBeenLastCalledWith(15);

    await user.click(screen.getByRole('button', { name: 'Page 8' }));
    expect(onPageChange).toHaveBeenLastCalledWith(7);

    await selectOptionWithKeyboard(user, 'Results per page', '20');
    expect(onPageSizeChange).toHaveBeenCalledWith('20');
  });

  it('disables navigation at the only page', () => {
    render(
      <DataTablePagination
        page={0}
        totalPages={1}
        totalElements={0}
        pageSize={10}
        currentCount={0}
        onPageChange={vi.fn()}
        onPageSizeChange={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Jump back 10 pages' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Jump forward 10 pages' })).toBeDisabled();
  });
});
