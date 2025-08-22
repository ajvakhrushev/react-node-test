import React from 'react';
import { render, screen } from '@testing-library/react';
import LoadingSpinner from './LoadingSpinner';

jest.mock('@mui/material/CircularProgress', () => () => <div data-testid="circular-progress" />);

describe('LoadingSpinner Component', () => {
  it('should render the LoadingSpinner component', () => {
    render(<LoadingSpinner />);
    const spinnerContainer = screen.getByTestId('spinner-container');
    expect(spinnerContainer).toBeInTheDocument();
  });

  it('should render the CircularProgress component', () => {
    render(<LoadingSpinner />);
    const circularProgress = screen.getByTestId('circular-progress');
    expect(circularProgress).toBeInTheDocument();
  });

  it('should apply the spinnerContainer class to the container', () => {
    render(<LoadingSpinner />);
    const spinnerContainer = screen.getByTestId('spinner-container');
    expect(spinnerContainer).toHaveClass('spinnerContainer');
  });
});
