import logoImg from '@/assets/logo.png';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  variant?: 'default' | 'white';
}

export function Logo({ size = 'md', showText = true, variant = 'default' }: LogoProps) {
  const sizeClasses = {
    sm: 'h-6',
    md: 'h-8',
    lg: 'h-12',
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-3xl',
  };

  const textColor = variant === 'white' ? 'text-white' : 'text-foreground';

  return (
    <div className="flex items-center gap-2">
      <img src={logoImg} alt="Medicare" className={`${sizeClasses[size]} w-auto rounded-lg`} />
      {showText && (
        <span className={`font-display font-bold ${textSizeClasses[size]} ${textColor}`}>
          Medicare
        </span>
      )}
    </div>
  );
}
