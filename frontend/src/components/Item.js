import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Item.module.css';

function Item({ index, style, data }) {
  const item = data[index];

  if (!item) {
    return (
      <div
        style={style}
        className={styles.loading}
      >
        Loading...
      </div>
    );
  }

  return (
    <div
      style={style}
      key={item.id}
      className={styles.item}
    >
      <Link to={'/items/' + item.id}>{item.name}</Link>
      <div>{item.category}</div>
      <div>${item.price}</div>
    </div>
  );
}

export default Item;
