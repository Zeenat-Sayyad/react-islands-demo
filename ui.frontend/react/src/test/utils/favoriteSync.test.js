import React from 'react';
import { render, screen, act } from '@testing-library/react';
import ProductList from '../../component/ProductList/ProductList';
import { FAVORITE_CHANGED, emit } from '../../utils/events';

const pageData = {
  heading: 'My Products',
  products: [
    { productPath: '/content/p/a', productName: 'Product A', productCategory: 'X' },
    { productPath: '/content/p/b', productName: 'Product B', productCategory: 'X' },
  ],
};

test('ProductList updates when another island changes a favourite', () => {
  render(<ProductList pageData={pageData} dynamicData={{ products: [] }} />);
  expect(screen.getByText('0 of 2 Active')).toBeInTheDocument();

  act(() => emit(FAVORITE_CHANGED, { productPath: '/content/p/a', isFavorite: true }));
  expect(screen.getByText('1 of 2 Active')).toBeInTheDocument();

  act(() => emit(FAVORITE_CHANGED, { productPath: '/content/p/a', isFavorite: false }));
  expect(screen.getByText('0 of 2 Active')).toBeInTheDocument();
});
