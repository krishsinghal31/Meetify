import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

const Button = React.forwardRef(({ 
  className = '', 
  variant = 'primary', 
  size = 'md', 
  loading = false, 
  disabled = false, 
  children, 
  ...props 
}, ref) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary', 
    outline: 'btn-outline',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const classes = cn(
    baseClasses,
    variants[variant],
    sizes[size],
    className
  );

  return (
    <button
      className={classes}
      disabled={disabled || loading}
      ref={ref}
      {...props}
    >
      {loading && (
        <Loader2
          className={cn(
            '-ml-1 mr-2 h-4 w-4 shrink-0 animate-spin',
            variant === 'primary' || variant === 'danger' ? 'text-white' : 'text-slate-700'
          )}
          aria-hidden
        />
      )}
      {children}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;
