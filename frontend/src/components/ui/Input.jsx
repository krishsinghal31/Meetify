import React from 'react';
import { cn } from '@/utils/cn';

const Input = React.forwardRef(({ 
  className = '', 
  type = 'text', 
  label, 
  error, 
  helperText, 
  placeholder, 
  ...props 
}, ref) => {
  const baseClasses = 'input';
  
  const labelClasses = 'block text-sm font-medium text-gray-700 mb-1';
  
  const errorClasses = 'text-red-600 text-sm mt-1';

  return (
    <div>
      {label && (
        <label className={labelClasses}>
          {label}
        </label>
      )}
      <input
        type={type}
        className={cn(
          baseClasses,
          error && 'border-red-300',
          className
        )}
        placeholder={placeholder}
        ref={ref}
        {...props}
      />
      {error && (
        <p className={errorClasses}>
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="text-gray-500 text-sm mt-1">
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
