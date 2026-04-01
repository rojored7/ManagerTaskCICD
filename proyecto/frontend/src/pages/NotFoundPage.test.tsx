/**
 * NotFoundPage Tests
 */

import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/utils';
import NotFoundPage from './NotFoundPage';

describe('NotFoundPage', () => {
  it('should render without crashing', () => {
    const { container } = renderWithProviders(<NotFoundPage />);
    expect(container).toBeTruthy();
  });

  it('should display 404 error code', () => {
    renderWithProviders(<NotFoundPage />);
    expect(screen.getByText('404')).toBeInTheDocument();
  });

  it('should display page not found message', () => {
    renderWithProviders(<NotFoundPage />);
    expect(screen.getByText('Page Not Found')).toBeInTheDocument();
  });

  it('should display helpful message to user', () => {
    renderWithProviders(<NotFoundPage />);
    expect(screen.getByText(/couldn't find the page/i)).toBeInTheDocument();
  });

  it('should display link to go back home', () => {
    renderWithProviders(<NotFoundPage />);
    const link = screen.getByRole('link', { name: /go back home/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/');
  });

  it('should have proper styling classes', () => {
    const { container } = renderWithProviders(<NotFoundPage />);
    expect(container.firstChild).toHaveClass('min-h-screen');
  });
});
