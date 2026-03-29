import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/forms/FormField';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { PasswordStrength } from '@/components/forms/PasswordStrength';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import { Mail, User } from 'lucide-react';

// Validation schema
const registerSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[0-9]/, 'Password must contain a number')
    .regex(/[@$!%*?&]/, 'Password must contain a special character'),
  confirmPassword: z.string(),
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  acceptTerms: z.boolean().refine(val => val === true, {
    message: 'You must accept the terms and conditions'
  })
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
});

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const { register: registerUser } = useAuth();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
      acceptTerms: false
    }
  });

  const password = form.watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    setLoading(true);
    try {
      await registerUser({
        email: data.email,
        password: data.password,
        name: `${data.firstName} ${data.lastName}`.trim()
      });
    } catch (error) {
      // Error is handled by AuthContext
      console.error('Registration error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Create your account" 
      subtitle="Start managing your tasks efficiently"
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="First name"
            placeholder="John"
            autoComplete="given-name"
            required
            icon={User}
            error={form.formState.errors.firstName?.message}
            {...form.register('firstName')}
          />

          <FormField
            label="Last name"
            placeholder="Doe"
            autoComplete="family-name"
            required
            error={form.formState.errors.lastName?.message}
            {...form.register('lastName')}
          />
        </div>

        <FormField
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          icon={Mail}
          error={form.formState.errors.email?.message}
          {...form.register('email')}
        />

        <div>
          <PasswordInput
            label="Password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            required
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />
          <PasswordStrength password={password} />
        </div>

        <PasswordInput
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          required
          error={form.formState.errors.confirmPassword?.message}
          {...form.register('confirmPassword')}
        />

        <div className="flex items-start">
          <input
            type="checkbox"
            id="acceptTerms"
            className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 mt-0.5"
            {...form.register('acceptTerms')}
          />
          <label htmlFor="acceptTerms" className="ml-2 text-sm text-gray-700">
            I agree to the{' '}
            <Link to="/terms" className="text-primary-600 hover:text-primary-500">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-primary-600 hover:text-primary-500">
              Privacy Policy
            </Link>
          </label>
        </div>
        {form.formState.errors.acceptTerms && (
          <p className="text-sm text-danger-600">
            {form.formState.errors.acceptTerms.message}
          </p>
        )}

        <Button 
          type="submit" 
          className="w-full" 
          loading={loading}
          disabled={loading}
        >
          Create account
        </Button>

        <div className="text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 hover:text-primary-500 font-medium">
            Sign in
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
