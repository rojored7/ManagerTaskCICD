import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Skeleton } from '../Skeleton';

describe('Skeleton Component', () => {
  it('renders skeleton element', () => {
    const { container } = render(<Skeleton />);
    const skeleton = container.firstChild;

    expect(skeleton).toBeInTheDocument();
  });

  it('has animation class by default', () => {
    const { container } = render(<Skeleton />);
    const skeleton = container.firstChild;

    expect(skeleton).toHaveClass('animate-pulse');
  });

  it('has background color class', () => {
    const { container } = render(<Skeleton />);
    const skeleton = container.firstChild;

    expect(skeleton).toHaveClass('bg-gray-200');
  });

  it('has rounded corners by default', () => {
    const { container } = render(<Skeleton />);
    const skeleton = container.firstChild;

    expect(skeleton).toHaveClass('rounded-md');
  });

  it('applies custom className', () => {
    const { container } = render(<Skeleton className="h-10 w-full" />);
    const skeleton = container.firstChild;

    expect(skeleton).toHaveClass('h-10', 'w-full');
    expect(skeleton).toHaveClass('animate-pulse', 'bg-gray-200', 'rounded-md');
  });

  it('merges custom styles with default styles', () => {
    const { container } = render(<Skeleton className="rounded-full h-12 w-12" />);
    const skeleton = container.firstChild;

    // Custom rounded-full should override default rounded-md
    expect(skeleton).toHaveClass('rounded-full', 'h-12', 'w-12');
    expect(skeleton).toHaveClass('animate-pulse', 'bg-gray-200');
  });

  it('accepts all div HTML attributes', () => {
    const { container } = render(
      <Skeleton
        data-testid="skeleton-loader"
        aria-label="Loading content"
        role="status"
      />
    );
    const skeleton = container.firstChild as HTMLElement;

    expect(skeleton).toHaveAttribute('data-testid', 'skeleton-loader');
    expect(skeleton).toHaveAttribute('aria-label', 'Loading content');
    expect(skeleton).toHaveAttribute('role', 'status');
  });

  describe('Common Usage Patterns', () => {
    it('works as a text placeholder', () => {
      const { container } = render(
        <div className="space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      );

      const skeletons = container.querySelectorAll('.animate-pulse');
      expect(skeletons).toHaveLength(2);
    });

    it('works as a card placeholder', () => {
      const { container } = render(
        <div className="p-4 border rounded-lg">
          <Skeleton className="h-12 w-12 rounded-full mb-4" />
          <Skeleton className="h-4 w-3/4 mb-2" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      );

      const skeletons = container.querySelectorAll('.animate-pulse');
      expect(skeletons).toHaveLength(3);
    });

    it('works as a button placeholder', () => {
      const { container } = render(
        <Skeleton className="h-10 w-24 rounded" />
      );
      const skeleton = container.firstChild;

      expect(skeleton).toHaveClass('h-10', 'w-24', 'rounded');
    });

    it('works as an image placeholder', () => {
      const { container } = render(
        <Skeleton className="h-64 w-full rounded-lg" />
      );
      const skeleton = container.firstChild;

      expect(skeleton).toHaveClass('h-64', 'w-full', 'rounded-lg');
    });

    it('works as an avatar placeholder', () => {
      const { container } = render(
        <Skeleton className="h-10 w-10 rounded-full" />
      );
      const skeleton = container.firstChild;

      expect(skeleton).toHaveClass('h-10', 'w-10', 'rounded-full');
    });
  });

  describe('Accessibility', () => {
    it('can have appropriate ARIA attributes for loading state', () => {
      const { container } = render(
        <Skeleton role="status" aria-live="polite" aria-label="Loading user information" />
      );
      const skeleton = container.firstChild as HTMLElement;

      expect(skeleton).toHaveAttribute('role', 'status');
      expect(skeleton).toHaveAttribute('aria-live', 'polite');
      expect(skeleton).toHaveAttribute('aria-label', 'Loading user information');
    });

    it('can be hidden from screen readers when decorative', () => {
      const { container } = render(
        <Skeleton aria-hidden="true" />
      );
      const skeleton = container.firstChild as HTMLElement;

      expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('Performance', () => {
    it('uses CSS animation for performance', () => {
      const { container } = render(<Skeleton />);
      const skeleton = container.firstChild;

      // animate-pulse is a CSS animation, not JavaScript-based
      expect(skeleton).toHaveClass('animate-pulse');
    });

    it('renders as a simple div element', () => {
      const { container } = render(<Skeleton />);
      const skeleton = container.firstChild as HTMLElement;

      expect(skeleton.tagName).toBe('DIV');
    });
  });

  describe('Composition', () => {
    it('can be composed in a list', () => {
      const { container } = render(
        <div>
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-20 mb-2" />
          ))}
        </div>
      );

      const skeletons = container.querySelectorAll('.animate-pulse');
      expect(skeletons).toHaveLength(3);
    });

    it('can be composed in a grid', () => {
      const { container } = render(
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      );

      const skeletons = container.querySelectorAll('.animate-pulse');
      expect(skeletons).toHaveLength(6);
    });

    it('can be nested for complex layouts', () => {
      const { container } = render(
        <div className="flex space-x-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      );

      const skeletons = container.querySelectorAll('.animate-pulse');
      expect(skeletons).toHaveLength(3);
    });
  });
});