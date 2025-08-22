import React, { useState, useEffect } from 'react';
import { useData } from '../state/DataContext';
import styles from './Filter.module.css';

const Filter = () => {
  const { query, setQuery, order, setOrder } = useData();
  const [localQuery, setLocalQuery] = useState(query);

  // Debounced version of setQuery
  useEffect(() => {
    const handler = setTimeout(
      () => setQuery(localQuery),
      300
    );

    return () => clearTimeout(handler);
  }, [localQuery, setQuery]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setLocalQuery(value);
  };

  const handleSortOrderChange = (e) => {
    const value = e.target.value;
    setOrder(value);
  };

  return (
    <form className={styles.filterForm} data-testid="filter">
      <input
        type="search"
        placeholder="Search..."
        value={localQuery}
        onChange={handleSearchChange}
        className={styles.filterField}
      />
      <div className={styles.filterSeparator}></div>
      <label htmlFor="order-field">Price:</label>
      <select
        id="order-field"
        value={order}
        onChange={handleSortOrderChange}
        className={styles.filterFieldSelect}
      >
        <option value="">None</option>
        <option value="asc">Ascending</option>
        <option value="desc">Descending</option>
      </select>
    </form>
  );
};

export default Filter;
