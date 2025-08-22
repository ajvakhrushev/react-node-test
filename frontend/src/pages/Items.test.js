import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { FixedSizeList } from 'react-window';
import { useData } from '../state/DataContext';

jest.mock('react-window', () => ({
  FixedSizeList: jest.fn(() => <div data-testid="fixed-size-list" />),
}));

jest.mock('../state/DataContext', () => ({
  useData: jest.fn(),
}));

jest.mock('../components/Filter', () => () => <div data-testid="filter"></div>);
jest.mock('../components/LoadingSpinner', () => () => <div data-testid="loading-spinner"></div>);
jest.mock('../components/Item', () => () => <div data-testid="item"></div>);

import Items from './Items';

describe('Items Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render with no items', async () => {
    const fetchItemsMock = jest.fn(() => Promise.resolve());
    useData.mockReturnValue({
      items: [],
      total: 0,
      offset: 0,
      limit: 50,
      order: '',
      query: '',
      fetchItems: fetchItemsMock
    });

    await act(async () => {
      render(<Items />);
    });

    expect(screen.getByTestId('filter')).toBeInTheDocument();
    expect(screen.getByText(/There are no items/i)).toBeInTheDocument();
  });

  it('should call loadMoreItems when scrolling near the bottom', async () => {
    const fetchItemsMock = jest.fn(() => Promise.resolve());
    useData.mockReturnValue({
      items: [{ id: 1, name: 'Item 1' }],
      total: 100,
      offset: 0,
      limit: 50,
      order: '',
      query: '',
      fetchItems: fetchItemsMock
    });

    await act(async () => {
      render(<Items />);
    });

    const onScroll = FixedSizeList.mock.calls[0][0].onScroll;

    act(() => {
      onScroll({ scrollOffset: 200, scrollDirection: 'forward' });
    });

    expect(fetchItemsMock).toHaveBeenCalled();
  });

  it('should fetch items on mount', async () => {
    const fetchItemsMock = jest.fn(() => Promise.resolve());
    useData.mockReturnValue({
      items: [],
      total: 0,
      offset: 0,
      limit: 50,
      order: '',
      query: '',
      fetchItems: fetchItemsMock
    });

    await act(async () => {
      render(<Items />);
    });

    expect(fetchItemsMock).toHaveBeenCalledWith(0, 50, '', '', expect.anything());
  });
});
