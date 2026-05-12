import React from 'react';
import { cn } from '../../lib/utils';
import { type LucideIcon } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: LucideIcon;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon: Icon, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <div className="relative">
          {Icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <Icon size={20} strokeWidth={1.75} />
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              "flex h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm transition-colors",
              "file:border-0 file:bg-transparent file:text-sm file:font-medium",
              "placeholder:text-gray-400",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
              "disabled:cursor-not-allowed disabled:opacity-50",
              Icon && "pl-10",
              error ? "border-critical focus-visible:ring-critical" : "border-gray-200",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="mt-1 text-xs text-critical font-medium">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';
