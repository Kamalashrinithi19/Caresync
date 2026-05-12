import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, className = '', ...props }, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label className="uppercase text-[11px] text-text-muted tracking-[0.08em] font-semibold mb-1.5 block">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={`w-full bg-background border-[1.5px] border-border-ui rounded-md py-2.5 px-4 
                   outline-none transition-all duration-200 focus:border-primary focus:ring-[3px] focus:ring-primary-light
                   ${error ? 'border-coral' : ''} ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-[12px] text-coral font-medium">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
