/**
 * ProjectForm Component
 * Form for creating or editing projects with validation
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { Project, CreateProjectDto } from '../types';
import { PROJECT_COLORS, PROJECT_ICONS } from '../types';
import * as Icons from 'lucide-react';

interface ProjectFormProps {
  project?: Project;
  onSubmit: (data: CreateProjectDto) => void;
  onCancel: () => void;
  loading?: boolean;
  error?: string;
}

interface FormData {
  name: string;
  description: string;
  color: string;
  icon: string;
}

interface FormErrors {
  name?: string;
  description?: string;
}

export function ProjectForm({
  project,
  onSubmit,
  onCancel,
  loading = false,
  error,
}: ProjectFormProps) {
  const isEditMode = !!project;

  // Initialize form data from project or defaults
  const initialFormData = useMemo(() => ({
    name: project?.name || '',
    description: project?.description || '',
    color: project?.color || PROJECT_COLORS[0],
    icon: project?.icon || PROJECT_ICONS[0],
  }), [project?.name, project?.description, project?.color, project?.icon]);

  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Update formData when initialFormData changes (project prop update)
  useEffect(() => {
    setFormData(initialFormData);
  }, [initialFormData]);

  const validateField = (name: string, value: string): string | undefined => {
    switch (name) {
      case 'name':
        if (!value.trim()) {
          return 'Project name is required';
        }
        if (value.trim().length < 3) {
          return 'Project name must be at least 3 characters';
        }
        if (value.trim().length > 100) {
          return 'Project name must be maximum 100 characters';
        }
        return undefined;

      case 'description':
        if (value.length > 500) {
          return 'Description must be maximum 500 characters';
        }
        return undefined;

      default:
        return undefined;
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    const nameError = validateField('name', formData.name);
    if (nameError) newErrors.name = nameError;

    const descError = validateField('description', formData.description);
    if (descError) newErrors.description = descError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFieldChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));

    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      const error = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  const handleBlur = (field: keyof FormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateField(field, formData[field]);
    if (error) {
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      name: true,
      description: true,
    });

    if (!validateForm()) {
      return;
    }

    // Prepare data for submission
    const submitData: CreateProjectDto = {
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      color: formData.color,
      icon: formData.icon,
    };

    onSubmit(submitData);
  };

  const renderColorPicker = () => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Color
      </label>
      <div className="flex flex-wrap gap-2">
        {PROJECT_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            data-testid={`color-option-${color}`}
            data-selected={formData.color === color}
            onClick={() => handleFieldChange('color', color)}
            className={`w-8 h-8 rounded-full border-2 transition-all ${
              formData.color === color
                ? 'border-gray-900 scale-110'
                : 'border-gray-300 hover:scale-105'
            }`}
            style={{ backgroundColor: color }}
            aria-label={`Select color ${color}`}
          />
        ))}
      </div>
    </div>
  );

  const renderIconPicker = () => {
    const getIconComponent = (iconName: string) => {
      const IconComponent = Icons[iconName as keyof typeof Icons] as React.ComponentType<{
        className?: string;
      }>;
      return IconComponent || Icons.Folder;
    };

    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Icon
        </label>
        <div className="flex flex-wrap gap-2">
          {PROJECT_ICONS.map((iconName) => {
            const IconComponent = getIconComponent(iconName);
            return (
              <button
                key={iconName}
                type="button"
                data-testid={`icon-option-${iconName}`}
                data-selected={formData.icon === iconName}
                onClick={() => handleFieldChange('icon', iconName)}
                className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center transition-all ${
                  formData.icon === iconName
                    ? 'border-primary-600 bg-primary-50 scale-110'
                    : 'border-gray-300 hover:bg-gray-50 hover:scale-105'
                }`}
                aria-label={`Select icon ${iconName}`}
              >
                <IconComponent className="w-5 h-5" />
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>{isEditMode ? 'Edit Project' : 'Create New Project'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div
              className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded-lg"
              role="alert"
            >
              {error}
            </div>
          )}

          <Input
            label="Project Name"
            id="project-name"
            value={formData.name}
            onChange={(e) => handleFieldChange('name', e.target.value)}
            onBlur={() => handleBlur('name')}
            error={touched.name ? errors.name : undefined}
            placeholder="Enter project name"
            required
            maxLength={100}
            disabled={loading}
          />

          <div>
            <label
              htmlFor="project-description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Description
            </label>
            <textarea
              id="project-description"
              value={formData.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              onBlur={() => handleBlur('description')}
              placeholder="Enter project description (optional)"
              maxLength={500}
              disabled={loading}
              rows={4}
              className="flex w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50"
              aria-invalid={touched.description && errors.description ? 'true' : 'false'}
            />
            {touched.description && errors.description && (
              <p className="mt-1 text-sm text-danger-600" role="alert">
                {errors.description}
              </p>
            )}
          </div>

          {renderColorPicker()}

          {renderIconPicker()}

          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              disabled={loading}
            >
              {isEditMode ? 'Update Project' : 'Create Project'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
