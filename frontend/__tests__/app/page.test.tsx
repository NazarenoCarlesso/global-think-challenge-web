import Home from '@/app/page';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

jest.mock('@/components/cart/Cart', () => ({
  Cart: () => <aside>esto es un carrito</aside>,
}));

jest.mock('@/components/layout/Header', () => ({
  Header: () => <header>esto es un header</header>,
}));

jest.mock('@/components/layout/Title', () => ({
  Title: () => <h1>esto es un titulo</h1>,
}));

jest.mock('@/components/products/ProductsList', () => ({
  ProductsList: () => <></>,
}));

jest.mock('@/components/products/SearchBar', () => ({
  SearchBar: () => <></>,
}));

describe('Home', () => {
  it('renders a heading', () => {
    render(<Home />);

    const heading = screen.getByRole('heading', { level: 1 });

    // Mostrar HTML en consola
    // screen.debug();

    expect(heading).toBeInTheDocument();
  });
});
