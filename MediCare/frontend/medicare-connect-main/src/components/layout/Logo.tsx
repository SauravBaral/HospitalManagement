import { Heart } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  variant?: 'default' | 'white';
}

export function Logo({ size = 'md', showText = true, variant = 'default' }: LogoProps) {
  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-3xl',
  };

  const iconColor = variant === 'white' ? 'text-white' : 'text-primary';
  const textColor = variant === 'white' ? 'text-white' : 'text-foreground';

  return (
    <div className="flex items-center gap-2">
      <div className={`${iconColor} relative`}>
        <Heart className={`${sizeClasses[size]} fill-current`} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${size === 'lg' ? 'text-xs' : 'text-[8px]'} ${variant === 'white' ? 'text-primary' : 'text-white'}`}>
            +
          </span>
        </div>
      </div>
      {showText && (
        <span className={`font-display font-bold ${textSizeClasses[size]} ${textColor}`}>
          Medicare
        </span>
      )}
    </div>
  );
}
