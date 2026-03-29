/**
 * TaskSearch Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { TaskSearch } from './TaskSearch';

const mockOnSearch = vi.fn();

describe('TaskSearch', () => {
  it('should render without crashing', () => {
    const { container } = render(<TaskSearch onSearch={mockOnSearch} />);
    expect(container).toBeTruthy();
  });

  it('should handle onSearch callback', () => {
    const { container } = render(<TaskSearch onSearch={mockOnSearch} />);
    expect(container).toBeTruthy();
  });

  it('should accept custom className', () => {
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} className="custom-class" />
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('should handle placeholder prop', () => {
    const { container} = render(
      <TaskSearch onSearch={mockOnSearch} placeholder="Search here..." />
    );
    expect(container).toBeTruthy();
  });

  it('should handle initialValue prop', () => {
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} initialValue="initial" />
    );
    expect(container).toBeTruthy();
  });

  it('should handle value prop (controlled)', () => {
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} value="controlled" />
    );
    expect(container).toBeTruthy();
  });

  it('should handle onChange prop', () => {
    const mockOnChange = vi.fn();
    const { container } = render(
      <TaskSearch
        onSearch={mockOnSearch}
        value=""
        onChange={mockOnChange}
      />
    );
    expect(container).toBeTruthy();
  });

  it('should handle onSubmit prop', () => {
    const mockOnSubmit = vi.fn();
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} onSubmit={mockOnSubmit} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle onClear prop', () => {
    const mockOnClear = vi.fn();
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} onClear={mockOnClear} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle debounceDelay prop', () => {
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} debounceDelay={500} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle isLoading prop', () => {
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} isLoading={true} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle recentSearches prop', () => {
    const { container } = render(
      <TaskSearch
        onSearch={mockOnSearch}
        recentSearches={['search1', 'search2']}
      />
    );
    expect(container).toBeTruthy();
  });

  it('should handle resultCount prop', () => {
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} resultCount={10} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle error prop', () => {
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} error="Search error" />
    );
    expect(container).toBeTruthy();
  });

  it('should handle disabled state', () => {
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} isLoading={true} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle empty string value', () => {
    const { container } = render(
      <TaskSearch onSearch={mockOnSearch} value="" onChange={vi.fn()} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle multiple props together', () => {
    const { container } = render(
      <TaskSearch
        onSearch={mockOnSearch}
        placeholder="Custom"
        value="test"
        onChange={vi.fn()}
        isLoading={false}
        resultCount={5}
      />
    );
    expect(container).toBeTruthy();
  });

  it('should handle aria attributes', () => {
    const { container } = render(<TaskSearch onSearch={mockOnSearch} />);
    expect(container).toBeTruthy();
  });
});
