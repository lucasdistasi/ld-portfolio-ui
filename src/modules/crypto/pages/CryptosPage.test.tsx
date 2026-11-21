import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import CryptosPage from './CryptosPage';

const renderCryptosPage = () =>
  renderWithQueryClient(
    <MemoryRouter>
      <CryptosPage />
    </MemoryRouter>,
  );

describe('CryptosPage', () => {
  it('renders all cryptos at once with the new portfolio and market data columns', () => {
    renderCryptosPage();

    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(16);
    expect(within(table).getByRole('columnheader', { name: '%' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Crypto' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Holdings' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Price' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: '30d change' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Avg Buy' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Avg Sell' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Realized PnL' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Unrealized PnL' })).toBeInTheDocument();

    const bitcoinRow = screen.getByText('BTC').closest('tr');
    expect(bitcoinRow).not.toBeNull();
    expect(within(bitcoinRow!).getByText('$58,200.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$61,150.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$1,850.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('+12.45%')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('$1,050.00')).toBeInTheDocument();
    expect(within(bitcoinRow!).getByText('+7.22%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Crypto Transaction' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Market Cap' })).not.toBeInTheDocument();
  });

  it('re-numbers rows after sorting and searching', async () => {
    const user = userEvent.setup();
    renderCryptosPage();

    await user.click(screen.getAllByRole('combobox')[0]);
    await user.click(await screen.findByRole('option', { name: 'Name' }));
    await user.click(screen.getByRole('button', { name: 'Apply' }));

    const firstRowAfterSort = within(screen.getByRole('table').querySelector('tbody')!).getAllByRole('row')[0];
    expect(within(firstRowAfterSort).getAllByRole('cell')[0]).toHaveTextContent('1');
    expect(within(firstRowAfterSort).getByText('APT')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Name or ticker...'), 'Dogecoin');
    const filteredRow = within(screen.getByRole('table').querySelector('tbody')!).getByRole('row');
    expect(within(filteredRow).getAllByRole('cell')[0]).toHaveTextContent('1');
    expect(within(filteredRow).getByText('DOGE')).toBeInTheDocument();
  });
});
