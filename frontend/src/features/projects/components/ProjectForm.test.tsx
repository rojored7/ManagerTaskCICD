/**
 * ProjectForm Component Tests
 * TDD: Write tests FIRST, then implement the component
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProjectForm } from './ProjectForm';
import type { Project } from '../types';

describe('ProjectForm', () => {
  const mockOnSubmit = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
    mockOnCancel.mockClear();
  });

  describe('Rendering', () => {
    it('should render form title for create mode', () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      expect(screen.getByText('Create New Project')).toBeInTheDocument();
    });

    it('should render form title for edit mode', () => {
      const project: Project = {
        id: '1',
        userId: 'user-1',
        name: 'Test Project',
        description: 'Test description',
        color: '#3B82F6',
        icon: 'Folder',
        isArchived: false,
        settings: {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      render(
        <ProjectForm
          project={project}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText('Edit Project')).toBeInTheDocument();
    });

    it('should render all required fields', () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      expect(screen.getByLabelText(/project name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
      expect(screen.getByText(/color/i)).toBeInTheDocument();
      expect(screen.getByText(/icon/i)).toBeInTheDocument();
    });

    it('should render submit and cancel buttons', () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      expect(screen.getByRole('button', { name: /create project/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });

    it('should pre-fill form when editing existing project', () => {
      const project: Project = {
        id: '1',
        userId: 'user-1',
        name: 'Existing Project',
        description: 'Existing description',
        color: '#10B981',
        icon: 'Briefcase',
        isArchived: false,
        settings: {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      render(
        <ProjectForm
          project={project}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      const nameInput = screen.getByLabelText(/project name/i) as HTMLInputElement;
      const descInput = screen.getByLabelText(/description/i) as HTMLTextAreaElement;

      expect(nameInput.value).toBe('Existing Project');
      expect(descInput.value).toBe('Existing description');
    });
  });

  describe('Validation', () => {
    it('should show error when name is empty and submitted', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const submitButton = screen.getByRole('button', { name: /create project/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/project name is required/i)).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should show error when name is too short (< 3 characters)', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const nameInput = screen.getByLabelText(/project name/i);
      fireEvent.change(nameInput, { target: { value: 'AB' } });

      const submitButton = screen.getByRole('button', { name: /create project/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/at least 3 characters/i)).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should show error when name is too long (> 100 characters)', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const longName = 'A'.repeat(101);
      const nameInput = screen.getByLabelText(/project name/i);
      fireEvent.change(nameInput, { target: { value: longName } });

      const submitButton = screen.getByRole('button', { name: /create project/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/maximum 100 characters/i)).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should show error when description is too long (> 500 characters)', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const longDesc = 'A'.repeat(501);
      const nameInput = screen.getByLabelText(/project name/i);
      const descInput = screen.getByLabelText(/description/i);

      fireEvent.change(nameInput, { target: { value: 'Valid Name' } });
      fireEvent.change(descInput, { target: { value: longDesc } });

      const submitButton = screen.getByRole('button', { name: /create project/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/maximum 500 characters/i)).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should clear error when user corrects invalid input', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const nameInput = screen.getByLabelText(/project name/i);
      const submitButton = screen.getByRole('button', { name: /create project/i });

      // Submit empty form
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/project name is required/i)).toBeInTheDocument();
      });

      // Correct the error
      fireEvent.change(nameInput, { target: { value: 'Valid Project Name' } });

      await waitFor(() => {
        expect(screen.queryByText(/project name is required/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Color Selection', () => {
    it('should display default color options', () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const colorOptions = screen.getAllByTestId(/color-option/i);
      expect(colorOptions.length).toBeGreaterThan(0);
    });

    it('should select a color when clicked', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const colorOptions = screen.getAllByTestId(/color-option/i);
      const firstColor = colorOptions[0];

      fireEvent.click(firstColor);

      await waitFor(() => {
        expect(firstColor).toHaveAttribute('data-selected', 'true');
      });
    });

    it('should submit selected color with form data', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const nameInput = screen.getByLabelText(/project name/i);
      fireEvent.change(nameInput, { target: { value: 'Test Project' } });

      const colorOptions = screen.getAllByTestId(/color-option/i);
      fireEvent.click(colorOptions[1]);

      const submitButton = screen.getByRole('button', { name: /create project/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Test Project',
            color: expect.any(String),
          })
        );
      });
    });
  });

  describe('Icon Selection', () => {
    it('should display icon options', () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const iconOptions = screen.getAllByTestId(/icon-option/i);
      expect(iconOptions.length).toBeGreaterThan(0);
    });

    it('should select an icon when clicked', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const iconOptions = screen.getAllByTestId(/icon-option/i);
      const firstIcon = iconOptions[0];

      fireEvent.click(firstIcon);

      await waitFor(() => {
        expect(firstIcon).toHaveAttribute('data-selected', 'true');
      });
    });

    it('should submit selected icon with form data', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const nameInput = screen.getByLabelText(/project name/i);
      fireEvent.change(nameInput, { target: { value: 'Test Project' } });

      const iconOptions = screen.getAllByTestId(/icon-option/i);
      fireEvent.click(iconOptions[1]);

      const submitButton = screen.getByRole('button', { name: /create project/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Test Project',
            icon: expect.any(String),
          })
        );
      });
    });
  });

  describe('Form Submission', () => {
    it('should call onSubmit with valid data', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const nameInput = screen.getByLabelText(/project name/i);
      const descInput = screen.getByLabelText(/description/i);

      fireEvent.change(nameInput, { target: { value: 'New Project' } });
      fireEvent.change(descInput, { target: { value: 'Project description' } });

      const submitButton = screen.getByRole('button', { name: /create project/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          name: 'New Project',
          description: 'Project description',
          color: expect.any(String),
          icon: expect.any(String),
        });
      });
    });

    it('should disable submit button while submitting', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} loading />);

      const submitButton = screen.getByRole('button', { name: /create project/i });
      expect(submitButton).toBeDisabled();
    });

    it('should show loading state on submit button', () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} loading />);

      const submitButton = screen.getByRole('button', { name: /create project/i });
      expect(submitButton).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
    });

    it('should call onCancel when cancel button clicked', () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalled();
    });

    it('should display error message when error prop is provided', () => {
      const errorMessage = 'Failed to create project';
      render(
        <ProjectForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          error={errorMessage}
        />
      );

      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle description as optional field', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const nameInput = screen.getByLabelText(/project name/i);
      fireEvent.change(nameInput, { target: { value: 'Project Without Description' } });

      const submitButton = screen.getByRole('button', { name: /create project/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Project Without Description',
            // description is undefined when empty (per implementation)
          })
        );
      });

      // Verify description is undefined when trimmed to empty
      const call = mockOnSubmit.mock.calls[0][0];
      expect(call.description).toBeUndefined();
    });

    it('should trim whitespace from name field', async () => {
      render(<ProjectForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const nameInput = screen.getByLabelText(/project name/i);
      fireEvent.change(nameInput, { target: { value: '  Trimmed Name  ' } });

      const submitButton = screen.getByRole('button', { name: /create project/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Trimmed Name',
          })
        );
      });
    });
  });
});
