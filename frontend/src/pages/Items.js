import React, { useCallback, useEffect, useState, useRef } from 'react';
import { FixedSizeList } from 'react-window';
import { useData } from '../state/DataContext';
import Filter from '../components/Filter';
import Item from '../components/Item';
import LoadingSpinner from '../components/LoadingSpinner';
import styles from './Items.module.css';

const ITEM_SIZE = 50; // Height of each row
const LIST_HEIGHT = 400; // Height of the visible area

function Items() {
  const { items, total, offset, limit, order, query, fetchItems } =
    useData();
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);
  let controller = new AbortController();

  const loadMoreItems = useCallback(async () => {
    if (loading || (total > 0 && items.length >= total)) {
      return;
    }

    setLoading(true);

    const nextOffset = items.length === 0 ? 0 : offset + limit;

    controller = new AbortController();

    fetchItems(
      nextOffset,
      limit,
      order,
      query,
      controller.signal
    ).finally(() => setLoading(false));
  }, [fetchItems, offset, items.length, total, loading]);

  useEffect(() => {
    setLoading(true);

    controller = new AbortController();

    fetchItems(0, limit, order, query, controller.signal).finally(() => {
      setLoading(false);

      if (listRef.current) {
        listRef.current.scrollTo(0); // Scroll to the top
      }
    });

    return () => controller.abort('Component unmounted, aborting fetch');
  }, [fetchItems, order, query]);

  const handleScroll = ({ scrollOffset, scrollDirection }) => {
    const visibleItems = offset * ITEM_SIZE - limit;

    if (
      items.length < total &&
      scrollDirection === 'forward' &&
      scrollOffset > visibleItems
    ) {
      loadMoreItems();
    }
  };

  return (
    <div>
      <Filter data-testid="filter"/>
      <div className={styles.loadingSpinnerContainer}>
        {loading && <LoadingSpinner className={styles.loadingSpinner} />}
        {items.length ? (
          <FixedSizeList
            data-testid="fixed-size-list"
            ref={listRef}
            height={LIST_HEIGHT}
            // Add 1 for the loading placeholder
            itemCount={total || items.length + 1}
            itemSize={ITEM_SIZE}
            width="100%"
            onScroll={handleScroll}
            itemData={items}
          >
            {Item}
          </FixedSizeList>
        ) : (
          <p>There are no items</p>
        )}
      </div>
    </div>
  );
}

export default Items;
