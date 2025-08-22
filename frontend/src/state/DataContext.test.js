import React from 'react';
import { render, act } from '@testing-library/react';
import { DataProvider, useData } from './DataContext';
import { API_URL, LIMIT } from '../environment';

const mockChildren = jest.fn();

const TestComponent = () => {
  const context = useData();
  mockChildren(context);
  return null;
};

describe('DataContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should provide default values', () => {
    render(
      <DataProvider>
        <TestComponent />
      </DataProvider>
    );

    expect(mockChildren).toHaveBeenCalledWith(
      expect.objectContaining({
        items: [],
        total: 0,
        offset: 0,
        limit: LIMIT,
        query: '',
        order: '',
        fetchItems: expect.any(Function),
        setQuery: expect.any(Function),
        setOrder: expect.any(Function),
      })
    );
  });

  it('should fetch items successfully', async () => {
    const mockResponse = {
      items: [{ id: 1, name: 'Item 1' }],
      total: 1,
      offset: 0,
      limit: LIMIT,
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(
      <DataProvider>
        <TestComponent />
      </DataProvider>
    );

    await act(async () => {
      const { fetchItems } = mockChildren.mock.calls[0][0];
      await fetchItems(0, LIMIT, '', '');
    });

    expect(mockChildren).toHaveBeenLastCalledWith(
      expect.objectContaining({
        items: mockResponse.items,
        total: mockResponse.total,
        offset: mockResponse.offset,
        limit: mockResponse.limit,
      })
    );
  });

  it('should handle fetch errors gracefully', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network Error'));

    render(
      <DataProvider>
        <TestComponent />
      </DataProvider>
    );

    await act(async () => {
      const { fetchItems } = mockChildren.mock.calls[0][0];
      await fetchItems(0, LIMIT, '', '');
    });

    expect(mockChildren).toHaveBeenLastCalledWith(
      expect.objectContaining({
        items: [],
        total: 0,
        offset: 0,
        limit: LIMIT,
      })
    );
  });

  it('should update query and order states', () => {
    render(
      <DataProvider>
        <TestComponent />
      </DataProvider>
    );

    const { setQuery, setOrder } = mockChildren.mock.calls[0][0];

    act(() => {
      setQuery('test query');
    });

    expect(mockChildren).toHaveBeenLastCalledWith(
      expect.objectContaining({
        query: 'test query',
      })
    );

    act(() => {
      setOrder('asc');
    });

    expect(mockChildren).toHaveBeenLastCalledWith(
      expect.objectContaining({
        order: 'asc',
      })
    );
  });
});
