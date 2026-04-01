import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Spinner, PageLoader, InlineLoader } from '../Spinner';

describe('Spinner Components', () => {
  describe('Spinner', () => {
    it('renders spinner with default size', () => {
      const { container } = render(<Spinner />);
      const spinner = container.querySelector('svg');

      expect(spinner).toBeInTheDocument();
      expect(spinner).toHaveClass('animate-spin', 'text-primary-600', 'h-6', 'w-6');
    });

    it('renders with small size', () => {
      const { container } = render(<Spinner size="sm" />);
      const spinner = container.querySelector('svg');

      expect(spinner).toHaveClass('h-4', 'w-4');
    });

    it('renders with medium size', () => {
      const { container } = render(<Spinner size="md" />);
      const spinner = container.querySelector('svg');

      expect(spinner).toHaveClass('h-6', 'w-6');
    });

    it('renders with large size', () => {
      const { container } = render(<Spinner size="lg" />);
      const spinner = container.querySelector('svg');

      expect(spinner).toHaveClass('h-8', 'w-8');
    });

    it('applies custom className', () => {
      const { container } = render(<Spinner className="custom-spinner" />);
      const spinner = container.querySelector('svg');

      expect(spinner).toHaveClass('custom-spinner', 'animate-spin');
    });

    it('uses Loader2 icon from lucide-react', () => {
      const { container } = render(<Spinner />);
      const spinner = container.querySelector('svg');

      expect(spinner).toHaveClass('lucide', 'lucide-loader-circle');
    });

    it('has aria-hidden for accessibility', () => {
      const { container } = render(<Spinner />);
      const spinner = container.querySelector('svg');

      expect(spinner).toHaveAttribute('aria-hidden', 'true');
    });

    it('maintains animation class', () => {
      const { container } = render(<Spinner />);
      const spinner = container.querySelector('svg');

      expect(spinner).toHaveClass('animate-spin');
    });
  });

  describe('PageLoader', () => {
    it('renders page loader with centered layout', () => {
      const { container } = render(<PageLoader />);

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('flex', 'items-center', 'justify-center', 'min-h-screen');
    });

    it('contains large spinner', () => {
      const { container } = render(<PageLoader />);
      const spinner = container.querySelector('svg');

      expect(spinner).toBeInTheDocument();
      expect(spinner).toHaveClass('h-8', 'w-8'); // Large size
    });

    it('centers spinner on full viewport', () => {
      const { container } = render(<PageLoader />);
      const wrapper = container.firstChild as HTMLElement;

      expect(wrapper).toHaveClass('min-h-screen');
      expect(wrapper).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('spinner animates continuously', () => {
      const { container } = render(<PageLoader />);
      const spinner = container.querySelector('svg');

      expect(spinner).toHaveClass('animate-spin');
    });
  });

  describe('InlineLoader', () => {
    it('renders with default loading text', () => {
      render(<InlineLoader />);

      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('renders with custom loading text', () => {
      render(<InlineLoader text="Please wait..." />);

      expect(screen.getByText('Please wait...')).toBeInTheDocument();
    });

    it('contains small spinner', () => {
      const { container } = render(<InlineLoader />);
      const spinner = container.querySelector('svg');

      expect(spinner).toBeInTheDocument();
      expect(spinner).toHaveClass('h-4', 'w-4'); // Small size
    });

    it('has proper layout with spacing', () => {
      const { container } = render(<InlineLoader />);
      const wrapper = container.firstChild as HTMLElement;

      expect(wrapper).toHaveClass('flex', 'items-center', 'justify-center', 'space-x-2', 'p-4');
    });

    it('applies correct text styles', () => {
      render(<InlineLoader text="Loading data..." />);
      const text = screen.getByText('Loading data...');

      expect(text).toHaveClass('text-sm', 'text-gray-600');
    });

    it('maintains horizontal layout', () => {
      const { container } = render(<InlineLoader text="Test" />);
      const wrapper = container.firstChild as HTMLElement;

      expect(wrapper).toHaveClass('flex', 'space-x-2');
      expect(wrapper.children).toHaveLength(2); // Spinner and text
    });
  });

  describe('Component Integration', () => {
    it('all spinner variants use the same base Spinner component', () => {
      const { container: container1 } = render(<Spinner />);
      const { container: container2 } = render(<PageLoader />);
      const { container: container3 } = render(<InlineLoader />);

      const spinner1 = container1.querySelector('svg');
      const spinner2 = container2.querySelector('svg');
      const spinner3 = container3.querySelector('svg');

      // All should have the animate-spin class
      expect(spinner1).toHaveClass('animate-spin');
      expect(spinner2).toHaveClass('animate-spin');
      expect(spinner3).toHaveClass('animate-spin');

      // All should have the lucide icon class
      expect(spinner1).toHaveClass('lucide-loader-circle');
      expect(spinner2).toHaveClass('lucide-loader-circle');
      expect(spinner3).toHaveClass('lucide-loader-circle');
    });

    it('components are composable', () => {
      render(
        <div>
          <PageLoader />
          <InlineLoader text="Also loading..." />
          <Spinner size="md" />
        </div>
      );

      const spinners = document.querySelectorAll('svg.animate-spin');
      expect(spinners).toHaveLength(3);
    });
  });

  describe('Performance', () => {
    it('uses CSS animations for performance', () => {
      const { container } = render(<Spinner />);
      const spinner = container.querySelector('svg');

      // animate-spin uses CSS animations which are GPU-accelerated
      expect(spinner).toHaveClass('animate-spin');
      // No JavaScript-based animation attributes
      expect(spinner).not.toHaveAttribute('data-animation');
    });

    it('spinners are lightweight SVG elements', () => {
      const { container } = render(<Spinner />);
      const spinner = container.querySelector('svg');

      expect(spinner?.tagName).toBe('svg');
      // SVG icons are lightweight and scalable
    });
  });
});