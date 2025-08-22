import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

jest.mock('./Items', () => () => <div>Items Component</div>);
jest.mock('./ItemDetail', () => () => <div>ItemDetail Component</div>);

describe('App Component', () => {
  it('should render the App component with navigation', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    const navLink = screen.getByRole('link', { name: /Items/i });
    expect(navLink).toBeInTheDocument();
  });

  it('should render the Items component for the root route', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const itemsComponent = screen.getByText(/Items Component/i);
    expect(itemsComponent).toBeInTheDocument();
  });

  it('should render the ItemDetail component for the /items/:id route', () => {
    render(
      <MemoryRouter initialEntries={['/items/1']}>
        <App />
      </MemoryRouter>
    );

    const itemDetailComponent = screen.getByText(/ItemDetail Component/i);
    expect(itemDetailComponent).toBeInTheDocument();
  });
});
