/**
 * LandingPage Tests
 */

import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/utils';
import LandingPage from './LandingPage';

describe('LandingPage', () => {
  it('should render without crashing', () => {
    const { container } = renderWithProviders(<LandingPage />);
    expect(container).toBeTruthy();
  });

  it('should display navigation header', () => {
    renderWithProviders(<LandingPage />);
    const taskManagers = screen.getAllByText('Task Manager');
    expect(taskManagers.length).toBeGreaterThan(0);
    const signInLinks = screen.getAllByRole('link', { name: /sign in/i });
    expect(signInLinks.length).toBeGreaterThan(0);
  });

  it('should display hero section with main heading', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText(/manage tasks with/i)).toBeInTheDocument();
    expect(screen.getByText(/confidence/i)).toBeInTheDocument();
  });

  it('should display features section', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText('Task Management')).toBeInTheDocument();
    expect(screen.getByText('Team Collaboration')).toBeInTheDocument();
    expect(screen.getByText('Smart Scheduling')).toBeInTheDocument();
  });

  it('should display pricing plans', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText('Free')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByText('Business')).toBeInTheDocument();
  });

  it('should display footer', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText(/© 2024 task manager/i)).toBeInTheDocument();
  });
});
