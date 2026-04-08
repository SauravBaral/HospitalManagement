import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}

export function StatCard({ title, value, icon: Icon, trend, variant = 'default' }: StatCardProps) {
  const variantStyles = {
    default: 'bg-card',
    primary: 'bg-blue-50 text-blue-900',
    success: 'bg-green-50 text-green-900',
    warning: 'bg-orange-50 text-orange-900',
    danger: 'bg-red-50 text-red-900',
  };

  const iconBgStyles = {
    default: 'bg-primary/10 text-primary',
    primary: 'bg-blue-100 text-blue-600',
    success: 'bg-green-100 text-green-600',
    warning: 'bg-orange-100 text-orange-600',
    danger: 'bg-red-100 text-red-600',
  };

  const textStyles = {
    default: 'text-muted-foreground',
    primary: 'text-blue-700',
    success: 'text-green-700',
    warning: 'text-orange-700',
    danger: 'text-red-700',
  };

  const valueStyles = {
    default: 'text-foreground',
    primary: 'text-blue-900',
    success: 'text-green-900',
    warning: 'text-orange-900',
    danger: 'text-red-900',
  };

  return (
    <div className={cn(
      'medicare-stat-card',
      variantStyles[variant]
    )}>
      <div className="flex items-start justify-between">
        <div className={cn('rounded-lg p-3', iconBgStyles[variant])}>
          <Icon className="h-6 w-6" />
        </div>
        {trend && (
          <div className={cn(
            'flex items-center gap-1 text-sm font-medium',
            trend.isPositive ? 'text-medicare-green' : 'text-medicare-red'
          )}>
            <span>{trend.isPositive ? '↑' : '↓'}</span>
            <span>{Math.abs(trend.value)}%</span>
          </div>
        )}
      </div>
      <div className="mt-4">
        <p className={cn('text-sm font-medium', textStyles[variant])}>{title}</p>
        <p className={cn('text-3xl font-display font-bold mt-1', valueStyles[variant])}>
          {value}
        </p>
      </div>
    </div>
  );
}
