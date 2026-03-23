import { cn } from '@/utils/cn';

interface PasswordStrengthProps {
  password: string;
}

interface StrengthResult {
  level: number;
  label: string;
  color: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const getStrength = (pwd: string): StrengthResult => {
    if (!pwd) return { level: 0, label: '', color: '' };
    
    let strength = 0;
    
    // Length checks
    if (pwd.length >= 8) strength++;
    if (pwd.length >= 12) strength++;
    
    // Character type checks
    if (/[A-Z]/.test(pwd)) strength++; // Uppercase
    if (/[a-z]/.test(pwd)) strength++; // Lowercase
    if (/[0-9]/.test(pwd)) strength++; // Numbers
    if (/[@$!%*?&]/.test(pwd)) strength++; // Special characters

    // Determine strength level
    if (strength <= 2) return { level: 1, label: 'Weak', color: 'bg-red-500' };
    if (strength <= 4) return { level: 2, label: 'Fair', color: 'bg-yellow-500' };
    if (strength <= 5) return { level: 3, label: 'Good', color: 'bg-blue-500' };
    return { level: 4, label: 'Strong', color: 'bg-green-500' };
  };

  const { level, label, color } = getStrength(password);

  if (!password) return null;

  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1 h-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              'flex-1 rounded transition-all duration-300',
              i <= level ? color : 'bg-gray-200'
            )}
          />
        ))}
      </div>
      <p className="text-xs text-gray-600">
        Password strength: <span className="font-medium">{label}</span>
        {level < 3 && (
          <span className="text-gray-500 ml-1">
            (use uppercase, lowercase, numbers, and symbols)
          </span>
        )}
      </p>
    </div>
  );
}
