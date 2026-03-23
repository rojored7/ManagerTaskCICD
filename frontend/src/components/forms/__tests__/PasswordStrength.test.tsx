import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { PasswordStrength } from '../PasswordStrength';

describe('PasswordStrength', () => {
  describe('Component Rendering', () => {
    it('should return null for empty password', () => {
      const { container } = render(<PasswordStrength password="" />);
      expect(container.firstChild).toBeNull();
    });

    it('should render strength indicator for non-empty password', () => {
      render(<PasswordStrength password="test" />);
      expect(screen.getByText(/Password strength:/)).toBeInTheDocument();
    });
  });

  describe('Password Strength Calculation', () => {
    it('should show Weak for very short passwords', () => {
      render(<PasswordStrength password="abc" />);
      expect(screen.getByText('Weak')).toBeInTheDocument();
    });

    it('should show Weak for passwords with only lowercase letters under 8 chars', () => {
      render(<PasswordStrength password="abcdefg" />);
      expect(screen.getByText('Weak')).toBeInTheDocument();
    });

    it('should show Fair for passwords with 8+ chars and mixed case', () => {
      render(<PasswordStrength password="AbcdEfgh" />);
      expect(screen.getByText('Fair')).toBeInTheDocument();
    });

    it('should show Fair for passwords with letters and numbers (8 chars)', () => {
      render(<PasswordStrength password="Abcd1234" />);
      expect(screen.getByText('Fair')).toBeInTheDocument();
    });

    it('should show Good for longer passwords with letters and numbers', () => {
      render(<PasswordStrength password="Abcd12345678" />);
      expect(screen.getByText('Good')).toBeInTheDocument();
    });

    it('should show Good for passwords with letters, numbers and special chars', () => {
      render(<PasswordStrength password="Abcd1234!" />);
      expect(screen.getByText('Good')).toBeInTheDocument();
    });

    it('should show Strong for long passwords with all character types', () => {
      render(<PasswordStrength password="Abcd12345678!" />);
      expect(screen.getByText('Strong')).toBeInTheDocument();
    });

    it('should show Strong for long complex passwords', () => {
      render(<PasswordStrength password="MySecureP@ssw0rd123!" />);
      expect(screen.getByText('Strong')).toBeInTheDocument();
    });

    it('should show Fair for 12+ character lowercase passwords', () => {
      render(<PasswordStrength password="abcdefghijklmnop" />);
      expect(screen.getByText('Fair')).toBeInTheDocument();
    });
  });

  describe('Visual Progress Bars', () => {
    it('should render correct number of filled bars based on strength', () => {
      const { container, rerender } = render(<PasswordStrength password="weak" />);

      // Weak - level 1
      let bars = container.querySelectorAll('.bg-red-500');
      expect(bars).toHaveLength(1);

      // Fair - level 2
      rerender(<PasswordStrength password="AbcdEfgh" />);
      bars = container.querySelectorAll('.bg-yellow-500');
      expect(bars).toHaveLength(2);

      // Good - level 3
      rerender(<PasswordStrength password="Abcd12345678" />);
      bars = container.querySelectorAll('.bg-blue-500');
      expect(bars).toHaveLength(3);

      // Strong - level 4
      rerender(<PasswordStrength password="Abcd12345678!" />);
      bars = container.querySelectorAll('.bg-green-500');
      expect(bars).toHaveLength(4);
    });

    it('should show gray bars for unfilled strength levels', () => {
      const { container } = render(<PasswordStrength password="weak" />);
      const grayBars = container.querySelectorAll('.bg-gray-200');
      expect(grayBars).toHaveLength(3); // 1 filled, 3 gray
    });
  });

  describe('Helper Text', () => {
    it('should show helper text for weak passwords', () => {
      render(<PasswordStrength password="weak" />);
      expect(screen.getByText(/use uppercase, lowercase, numbers, and symbols/)).toBeInTheDocument();
    });

    it('should show helper text for fair passwords', () => {
      render(<PasswordStrength password="AbcdEfgh" />);
      expect(screen.getByText(/use uppercase, lowercase, numbers, and symbols/)).toBeInTheDocument();
    });

    it('should not show helper text for good passwords', () => {
      render(<PasswordStrength password="Abcd12345678" />);
      expect(screen.queryByText(/use uppercase, lowercase, numbers, and symbols/)).not.toBeInTheDocument();
    });

    it('should not show helper text for strong passwords', () => {
      render(<PasswordStrength password="Abcd1234!" />);
      expect(screen.queryByText(/use uppercase, lowercase, numbers, and symbols/)).not.toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long passwords', () => {
      const longPassword = 'A'.repeat(50) + 'a'.repeat(50) + '123!@#';
      render(<PasswordStrength password={longPassword} />);
      expect(screen.getByText('Strong')).toBeInTheDocument();
    });

    it('should handle passwords with only special characters', () => {
      render(<PasswordStrength password="!@#$%^&*()" />);
      // Only special chars, no length bonus = Weak
      expect(screen.getByText('Weak')).toBeInTheDocument();
    });

    it('should handle passwords with unicode characters', () => {
      render(<PasswordStrength password="Pàsswörd123!" />);
      expect(screen.getByText('Strong')).toBeInTheDocument();
    });

    it('should handle passwords with spaces', () => {
      render(<PasswordStrength password="My Pass Word 123!" />);
      expect(screen.getByText('Strong')).toBeInTheDocument();
    });

    it('should handle passwords with only numbers', () => {
      render(<PasswordStrength password="123456789" />);
      expect(screen.getByText('Weak')).toBeInTheDocument();  // Only numbers + length = 2 points = Weak
    });

    it('should handle passwords with only uppercase', () => {
      render(<PasswordStrength password="ABCDEFGH" />);
      expect(screen.getByText('Weak')).toBeInTheDocument();  // Only uppercase + length = 2 points = Weak
    });
  });

  describe('CSS Classes', () => {
    it('should have correct container classes', () => {
      const { container } = render(<PasswordStrength password="test" />);
      const element = container.firstChild as HTMLElement;
      expect(element).toHaveClass('mt-2', 'space-y-1');
    });

    it('should have transition classes on progress bars', () => {
      const { container } = render(<PasswordStrength password="test" />);
      const bars = container.querySelectorAll('.transition-all');
      expect(bars.length).toBeGreaterThan(0);
      bars.forEach(bar => {
        expect(bar).toHaveClass('duration-300');
      });
    });
  });
});