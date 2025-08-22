import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Item from './Item';

describe('Item Component', () => {
  const mockStyle = { color: 'red' };

  it('should render the loading message when the item is not available', () => {
    render(
      <BrowserRouter>
        <Item index={0} style={mockStyle} data={[]} />
      </BrowserRouter>
    );

    const loadingElement = screen.getByText(/Loading.../i);
    expect(loadingElement).toBeInTheDocument();
    expect(loadingElement).toHaveStyle('color: red');
  });

  it('should render the item details when the item is available', () => {
    const mockData = [
      { id: 1, name: 'Item 1', category: 'Category 1', price: 10.5 },
    ];

    render(
      <BrowserRouter>
        <Item index={0} style={mockStyle} data={mockData} />
      </BrowserRouter>
    );

    const linkElement = screen.getByRole('link', { name: /Item 1/i });
    const categoryElement = screen.getByText(/Category 1/i);
    const priceElement = screen.getByText(/\$10.5/i);

    expect(linkElement).toBeInTheDocument();
    expect(linkElement).toHaveAttribute('href', '/items/1');
    expect(categoryElement).toBeInTheDocument();
    expect(priceElement).toBeInTheDocument();
  });

  it('should apply the correct styles to the item', () => {
    const mockData = [
      { id: 1, name: 'Item 1', category: 'Category 1', price: 10.5 },
    ];

    render(
      <BrowserRouter>
        <Item index={0} style={mockStyle} data={mockData} />
      </BrowserRouter>
    );

    const itemElement = screen.getByText(/Item 1/i).closest('div');
    expect(itemElement).toHaveClass('item');
  });
});
