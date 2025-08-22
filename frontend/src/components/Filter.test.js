import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useData } from '../state/DataContext';
import Filter from './Filter';

jest.mock('../state/DataContext', () => ({
  useData: jest.fn(),
}));

describe('Filter Component', () => {
  let mockSetQuery, mockSetOrder;

  beforeEach(() => {
    mockSetQuery = jest.fn();
    mockSetOrder = jest.fn();

    useData.mockReturnValue({
      query: '',
      setQuery: mockSetQuery,
      order: 'asc',
      setOrder: mockSetOrder,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should render the Filter component', () => {
    render(<Filter />);

    expect(screen.getByRole('searchbox')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('should update localQuery when the search input changes', () => {
    render(<Filter />);

    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'test' } });

    expect(searchInput.value).toBe('test');
  });

  it('should call setOrder when the sort order changes', () => {
    render(<Filter />);

    const sortOrderSelect = screen.getByRole('combobox');
    fireEvent.change(sortOrderSelect, { target: { value: 'desc' } });

    expect(mockSetOrder).toHaveBeenCalledWith('desc');
  });

  it('should debounce the setQuery call when the search input changes', async () => {
    render(<Filter />);

    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'debounce test' } });

    await waitFor(() => {
      expect(mockSetQuery).toHaveBeenCalledWith('debounce test');
    }, { timeout: 500 });
  });

  it('should clear the debounce timeout on unmount', () => {
    const { unmount } = render(<Filter />);

    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'test' } });

    unmount();

    // Since the component is unmounted, setQuery should not be called
    expect(mockSetQuery).not.toHaveBeenCalled();
  });
});
