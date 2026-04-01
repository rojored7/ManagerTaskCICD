/**
 * TaskSearch Component
 * Search bar with debounced search functionality
 */

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { cn } from '@/utils/cn';

interface TaskSearchProps {
  onSearch: (query: string) => void;
  initialValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  className?: string;
  debounceDelay?: number;
  isLoading?: boolean;
  recentSearches?: string[];
  resultCount?: number;
  error?: string;
}

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export function TaskSearch({
  onSearch,
  initialValue = '',
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder = 'Search tasks...',
  className,
  debounceDelay = 300,
  isLoading = false,
  recentSearches = [],
  resultCount,
  error,
}: TaskSearchProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(initialValue);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isFirstMount = useRef(true);
  
  const searchTerm = isControlled ? value : internalValue;
  const debouncedSearchTerm = useDebounce(searchTerm, debounceDelay);

  // Call onSearch when debounced value changes
  useEffect(() => {
    // Skip first mount to avoid initial call
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    // Use a flag to track if we should update state
    let isMounted = true;

    const performSearch = async () => {
      if (isMounted) {
        setIsSearching(true);
      }
      onSearch(debouncedSearchTerm);
      const timer = setTimeout(() => {
        if (isMounted) {
          setIsSearching(false);
        }
      }, 50);

      return timer;
    };

    const timer = performSearch();

    return () => {
      isMounted = false;
      timer.then(clearTimeout);
    };
  }, [debouncedSearchTerm, onSearch]);

  // Global keyboard shortcut (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;

    if (isControlled && onChange) {
      onChange(newValue);
    } else {
      setInternalValue(newValue);
    }
  }, [isControlled, onChange]);

  const handleClear = useCallback(() => {
    if (isControlled && onChange) {
      onChange('');
    } else {
      setInternalValue('');
    }
    // Call onSearch immediately when clearing
    onSearch('');
    if (onClear) {
      onClear();
    }
  }, [isControlled, onChange, onSearch, onClear]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleClear();
      setShowSuggestions(false);
    } else if (e.key === 'Enter' && onSubmit) {
      e.preventDefault();
      onSubmit(searchTerm);
    }
  }, [handleClear, onSubmit, searchTerm]);

  const handleFocus = useCallback(() => {
    if (recentSearches.length > 0 && !searchTerm) {
      setShowSuggestions(true);
    }
  }, [recentSearches.length, searchTerm]);

  const handleBlur = useCallback(() => {
    // Delay to allow click on suggestion
    setTimeout(() => setShowSuggestions(false), 200);
  }, []);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    if (isControlled && onChange) {
      onChange(suggestion);
    } else {
      setInternalValue(suggestion);
    }
    setShowSuggestions(false);
    searchInputRef.current?.focus();
  }, [isControlled, onChange]);

  // Memoize visibility conditions
  const showClearButton = useMemo(() => searchTerm && !isLoading, [searchTerm, isLoading]);
  const showSearchingIndicator = useMemo(() => isSearching && !isLoading, [isSearching, isLoading]);
  const showResultCount = useMemo(() => !isSearching && resultCount !== undefined, [isSearching, resultCount]);

  return (
    <div className={cn('relative', className)}>
      {/* Error message */}
      {error && (
        <div className="text-red-500 text-sm mb-2" role="alert">
          {error}
        </div>
      )}

      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none"
          data-testid="search-icon"
        />
        <Input
          ref={searchInputRef}
          type="text"
          role="searchbox"
          aria-label="Search tasks"
          value={searchTerm}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          className="pl-10 pr-10"
          data-testid="task-search-input"
          disabled={isLoading}
        />
        {showClearButton && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
            data-testid="clear-search-button"
            type="button"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {isLoading && (
          <div
            className="absolute right-3 top-1/2 transform -translate-y-1/2"
            data-testid="search-spinner"
          >
            <div className="animate-spin h-4 w-4 border-2 border-primary-600 border-t-transparent rounded-full" />
          </div>
        )}
      </div>

      {/* Search status announcement for screen readers */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {isSearching && 'Searching...'}
        {resultCount !== undefined && `${resultCount} results found`}
      </div>

      {/* Visible search status */}
      {showSearchingIndicator && (
        <div
          className="absolute top-full mt-1 text-sm text-gray-500"
          data-testid="searching-indicator"
          role="status"
        >
          Searching...
        </div>
      )}

      {/* Result count display */}
      {showResultCount && (
        <div
          className="absolute top-full mt-1 text-sm text-gray-600"
          role="status"
        >
          {resultCount} results found
        </div>
      )}

      {/* Recent searches suggestions */}
      {showSuggestions && recentSearches.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg z-10">
          <div className="p-2 text-xs text-gray-500 border-b">Recent searches</div>
          {recentSearches.map((search, index) => (
            <button
              key={index}
              className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm"
              onClick={() => handleSuggestionClick(search)}
              type="button"
            >
              {search}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
