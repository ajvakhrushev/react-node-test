import React, { createContext, useCallback, useContext, useState } from 'react';
import { API_URL, LIMIT } from '../environment';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [limit, setLimit] = useState(LIMIT);
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState('');

  const createApiUrl = (offset, limit, order, query) => {
    const apiUrl = new URL(API_URL + `/api/items`);

    apiUrl.searchParams.append('offset', offset);
    apiUrl.searchParams.append('limit', limit);

    if (query) {
      apiUrl.searchParams.append('q', query);
    }

    if (order) {
      apiUrl.searchParams.append('order', order);
    }

    return apiUrl;
  };

  const fetchItems = useCallback(
    async (
      offset = 0,
      limit = LIMIT,
      order,
      query,
      signal
    ) => {
      const fetchOptions = {};
      let response = [];

      if (signal) {
        // Use the provided signal for aborting
        fetchOptions.signal = signal;
      }

      try {
        const res = await fetch(
          createApiUrl(offset, limit, order, query),
          fetchOptions
        );

        response = await res.json();
      } catch (error) {
        console.error('Failed to fetch items:', error);
      }

      setItems((items) => {
        if (offset === 0) {
          return response.items ?? [];
        }

        return response.items ? [...items, ...response.items] : items ?? [];
      });
      setTotal(response.total ?? 0);
      setOffset(response.offset ?? 0);
      setLimit(response.limit ?? LIMIT);
    },
    []
  );

  return (
    <DataContext.Provider
      value={{
        items,
        total,
        offset,
        limit,
        query,
        setQuery,
        order,
        setOrder,
        fetchItems,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
