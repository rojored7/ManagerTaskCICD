import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import api from '@/services/api';
import { CheckCircle, XCircle } from 'lucide-react';
import { toast } from '@/components/ui/Toast';

type VerificationStatus = 'loading' | 'success' | 'error';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<VerificationStatus>('loading');
  const [resending, setResending] = useState(false);
  const [email, setEmail] = useState('');
  const token = searchParams.get('token');

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus('error');
        return;
      }

      try {
        await api.post('/auth/verify-email', { token });
        setStatus('success');
        toast.success('Email verified successfully!');
      } catch (error) {
        setStatus('error');
        const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Verification failed';
        toast.error(message);
      }
    };

    verifyEmail();
  }, [token]);

  const handleResend = async () => {
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setResending(true);
    try {
      await api.post('/auth/resend-verification', { email });
      toast.success('Verification email sent! Please check your inbox.');
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to resend email';
      toast.error(message);
    } finally {
      setResending(false);
    }
  };

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <>
            <Spinner size="lg" />
            <p className="text-gray-600">Verifying your email...</p>
          </>
        );

      case 'success':
        return (
          <>
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            <h2 className="text-2xl font-bold text-gray-900">
              Email Verified!
            </h2>
            <p className="text-gray-600">
              Your email has been successfully verified. You can now access all features.
            </p>
            <Button asChild className="w-full">
              <Link to="/login">Continue to Login</Link>
            </Button>
          </>
        );

      case 'error':
        return (
          <>
            <XCircle className="h-16 w-16 text-red-500 mx-auto" />
            <h2 className="text-2xl font-bold text-gray-900">
              Verification Failed
            </h2>
            <p className="text-gray-600">
              The verification link is invalid or has expired.
            </p>
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                />
                <Button 
                  onClick={handleResend} 
                  loading={resending}
                  variant="primary"
                  size="sm"
                >
                  Resend
                </Button>
              </div>
              <Button asChild variant="secondary" className="w-full">
                <Link to="/login">Back to Login</Link>
              </Button>
            </div>
          </>
        );
    }
  };

  return (
    <AuthLayout title="Email Verification">
      <div className="text-center space-y-4">
        {renderContent()}
      </div>
    </AuthLayout>
  );
}
