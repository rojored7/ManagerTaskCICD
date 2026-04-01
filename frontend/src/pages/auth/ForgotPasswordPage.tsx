import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/forms/FormField';
import api from '@/services/api';
import { toast } from '@/components/ui/Toast';
import { Mail, CheckCircle } from 'lucide-react';

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address')
});

type ForgotPasswordData = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const form = useForm<ForgotPasswordData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: ''
    }
  });

  const onSubmit = async (data: ForgotPasswordData) => {
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', data);
      setSent(true);
      toast.success('Password reset instructions sent!');
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to send reset email';
      toast.error(message);
    } finally{
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <AuthLayout title="Check your email">
        <div className="text-center space-y-4">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
          <p className="text-gray-600">
            We've sent password reset instructions to{' '}
            <strong>{form.getValues('email')}</strong>
          </p>
          <p className="text-sm text-gray-500">
            Didn't receive the email? Check your spam folder or{' '}
            <button 
              onClick={() => setSent(false)} 
              className="text-primary-600 hover:text-primary-500"
            >
              try again
            </button>
          </p>
          <Button asChild variant="secondary" className="w-full">
            <Link to="/login">Back to Login</Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout 
      title="Forgot password?" 
      subtitle="Enter your email and we'll send you reset instructions"
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

        <Button 
          type="submit" 
          className="w-full" 
          loading={loading}
        >
          Send reset instructions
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
