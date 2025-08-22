import React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import styles from './LoadingSpinner.module.css';

const LoadingSpinner = () => (
  <div className={styles.spinnerContainer}>
    <CircularProgress />
  </div>
);

export default LoadingSpinner;
