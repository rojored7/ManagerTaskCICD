import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button } from '@/components/ui/Button';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { PasswordStrength } from '@/components/forms/PasswordStrength';
import api from '@/services/api';
import { toast } from '@/components/ui/Toast';
import { CheckCircle, XCircle } from 'lucide-react';

const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[0-9]/, 'Password must contain a number')
    .regex(/[@$!%*?&]/, 'Password must contain a special character'),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
});

type ResetPasswordData = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [validToken, setValidToken] = useState<boolean | null>(null);
  const [success, setSuccess] = useState(false);
  const token = searchParams.get('token');

  const form = useForm<ResetPasswordData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: ''
    }
  });

  const password = form.watch('password');

  useEffect(() => {
    // Validate token on mount
    const validateToken = async () => {
      if (!token) {
        setValidToken(false);
        return;
      }

      try {
        await api.post('/auth/validate-reset-token', { token });
        setValidToken(true);
      } catch {
        setValidToken(false);
        toast.error('This reset link is invalid or has expired');
      }
    };

    validateToken();
  }, [token]);

  const onSubmit = async (data: ResetPasswordData) => {
    if (!token) return;

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        token,
        password: data.password
      });
      setSuccess(true);
      toast.success('Password reset successful!');
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to reset password';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (validToken === null) {
    return (
      <AuthLayout title="Validating...">
        <div className="text-center">
          <div className="inline-flex items-center space-x-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
            <span>Validating reset link...</span>
          </div>
        </div>
      </AuthLayout>
    );
  }

  if (!validToken) {
    return (
      <AuthLayout title="Invalid Link">
        <div className="text-center space-y-4">
          <XCircle className="h-16 w-16 text-red-500 mx-auto" />
          <p className="text-gray-600">
            This password reset link is invalid or has expired.
          </p>
          <Button asChild variant="primary" className="w-full">
            <Link to="/forgot-password">Request New Link</Link>
          </Button>
          <Button asChild variant="secondary" className="w-full">
            <Link to="/login">Back to Login</Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (success) {
    return (
      <AuthLayout title="Password Reset">
        <div className="text-center space-y-4">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
          <h2 className="text-xl font-bold text-gray-900">
            Password reset successful!
          </h2>
          <p className="text-gray-600">
            Your password has been updated. Redirecting to login...
          </p>
          <Button asChild className="w-full">
            <Link to="/login">Go to Login</Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout 
      title="Reset your password" 
      subtitle="Enter a new password for your account"
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <PasswordInput
            label="New password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            required
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />
          <PasswordStrength password={password} />
        </div>

        <PasswordInput
          label="Confirm new password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          required
          error={form.formState.errors.confirmPassword?.message}
          {...form.register('confirmPassword')}
        />

        <Button 
          type="submit" 
          className="w-full" 
          loading={loading}
          disabled={loading}
        >
          Reset password
        </Button>

        <div className="text-center">
          <Link 
            to="/login" 
            className="text-sm text-primary-600 hover:text-primary-500"
          >
            ← Back to login
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
