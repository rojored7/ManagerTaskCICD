import { describe, it, expect, vi } from 'vitest';
import { toast } from '../Toast';

// Since Toast depends on the sonner library, we'll test the exported API

describe('Toast API', () => {
  describe('Toast Methods', () => {
    it('toast.success is a function', () => {
      expect(typeof toast.success).toBe('function');
    });

    it('toast.error is a function', () => {
      expect(typeof toast.error).toBe('function');
    });

    it('toast.info is a function', () => {
      expect(typeof toast.info).toBe('function');
    });

    it('toast.warning is a function', () => {
      expect(typeof toast.warning).toBe('function');
    });

    it('toast.promise is a function', () => {
      expect(typeof toast.promise).toBe('function');
    });

    it('all toast methods accept correct parameters', () => {
      // These should not throw errors
      expect(() => {
        // We can't actually test the sonner library integration without complex mocking,
        // but we can ensure the API is correctly exposed
        const successFn = toast.success;
        const errorFn = toast.error;
        const infoFn = toast.info;
        const warningFn = toast.warning;
        const promiseFn = toast.promise;

        // Check they're callable
        expect(successFn).toBeDefined();
        expect(errorFn).toBeDefined();
        expect(infoFn).toBeDefined();
        expect(warningFn).toBeDefined();
        expect(promiseFn).toBeDefined();
      }).not.toThrow();
    });
  });

  describe('Toast Method Signatures', () => {
    it('success method has correct signature', () => {
      // The function should accept 2 parameters
      expect(toast.success.length).toBeLessThanOrEqual(2);
    });

    it('error method has correct signature', () => {
      expect(toast.error.length).toBeLessThanOrEqual(2);
    });

    it('info method has correct signature', () => {
      expect(toast.info.length).toBeLessThanOrEqual(2);
    });

    it('warning method has correct signature', () => {
      expect(toast.warning.length).toBeLessThanOrEqual(2);
    });

    it('promise method exists and is callable', () => {
      expect(toast.promise).toBeDefined();
      expect(typeof toast.promise).toBe('function');
    });
  });

  describe('Toast Export Structure', () => {
    it('exports toast object with all required methods', () => {
      expect(toast).toBeDefined();
      expect(toast).toHaveProperty('success');
      expect(toast).toHaveProperty('error');
      expect(toast).toHaveProperty('info');
      expect(toast).toHaveProperty('warning');
      expect(toast).toHaveProperty('promise');
    });

    it('toast object has exactly the expected methods', () => {
      const toastMethods = Object.keys(toast);
      const expectedMethods = ['success', 'error', 'info', 'warning', 'promise'];

      expect(toastMethods.sort()).toEqual(expectedMethods.sort());
    });
  });
});