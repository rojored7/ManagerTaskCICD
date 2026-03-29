/**
 * PriorityBadge Component
 * Displays task priority with appropriate styling
 */
import { AlertCircle, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { Priority, PRIORITY_CONFIG } from '../types/task.types';
import { cn } from '@/utils/cn';

interface PriorityBadgeProps {
  priority: Priority;
  className?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const iconMap = {
  URGENT: AlertCircle,
  HIGH: ArrowUp,
  MEDIUM: Minus,
  LOW: ArrowDown,
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
};

export function PriorityBadge({
  priority,
  className,
  showIcon = false,
  size = 'sm'
}: PriorityBadgeProps) {
  const config = PRIORITY_CONFIG[priority];
  const Icon = showIcon ? iconMap[priority] : null;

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