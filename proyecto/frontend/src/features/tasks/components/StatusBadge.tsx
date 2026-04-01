/**
 * StatusBadge Component
 * Displays task status with appropriate styling
 */
import {
  Clock,
  PlayCircle,
  XCircle,
  CheckCircle,
  Ban,
  Archive
} from 'lucide-react';
import { TaskStatus, STATUS_CONFIG } from '../types/task.types';
import { cn } from '@/utils/cn';

interface StatusBadgeProps {
  status: TaskStatus;
  className?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const iconMap = {
  Clock,
  PlayCircle,
  XCircle,
  CheckCircle,
  Ban,
  Archive,
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
};

export function StatusBadge({
  status,
  className,
  showIcon = false,
  size = 'sm'
}: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = showIcon && config.icon ? iconMap[config.icon as keyof typeof iconMap] : null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium rounded-full',
        sizeClasses[size],
        config.bgClass,
        config.textClass,
        className
      )}
    >
      {Icon && <Icon className={cn('w-3 h-3', size === 'lg' && 'w-4 h-4')} />}
      <span>{config.label}</span>
    </span>
  );
}