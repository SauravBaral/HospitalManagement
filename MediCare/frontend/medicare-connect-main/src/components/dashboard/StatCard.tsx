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
    primary: 'bg-gradient-to-br from-primary to-medicare-teal text-white',
    success: 'bg-gradient-to-br from-medicare-green to-emerald-600 text-white',
    warning: 'bg-gradient-to-br from-medicare-orange to-amber-600 text-white',
    danger: 'bg-gradient-to-br from-medicare-red to-rose-600 text-white',
  };

  const iconBgStyles = {
    default: 'bg-primary/10 text-primary',
    primary: 'bg-white/20 text-white',
    success: 'bg-white/20 text-white',
    warning: 'bg-white/20 text-white',
    danger: 'bg-white/20 text-white',
  };

  const textStyles = {
    default: 'text-muted-foreground',
    primary: 'text-white/80',
    success: 'text-white/80',
    warning: 'text-white/80',
    danger: 'text-white/80',
  };

  const valueStyles = {
    default: 'text-foreground',
    primary: 'text-white',
    success: 'text-white',
    warning: 'text-white',
    danger: 'text-white',
  };

  return (
    <div className={cn(
      'medicare-stat-card transition-transform duration-200 hover:scale-[1.02]',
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
