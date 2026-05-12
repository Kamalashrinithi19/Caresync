import React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'critical' | 'moderate' | 'low' | 'outline';
  pulseDot?: boolean;
}

export const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'default', pulseDot = false, children, ...props }, ref) => {
    const variants = {
      default: "bg-primary-light text-primary-dark",
      critical: "bg-red-50 text-critical border border-red-100",
      moderate: "bg-yellow-50 text-yellow-700 border border-yellow-100",
      low: "bg-green-50 text-green-700 border border-green-100",
      outline: "border border-gray-200 text-gray-800",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          variants[variant],
          className
        )}
        {...props}
      >
        {pulseDot && (
          <span className="mr-1.5 flex h-2 w-2">
            <span className={cn(
              "animate-pulse-dot absolute inline-flex h-2 w-2 rounded-full opacity-75",
              variant === 'critical' ? 'bg-critical' : variant === 'low' ? 'bg-green-500' : 'bg-primary'
            )}></span>
            <span className={cn(
              "relative inline-flex rounded-full h-2 w-2",
              variant === 'critical' ? 'bg-critical' : variant === 'low' ? 'bg-green-500' : 'bg-primary'
            )}></span>
          </span>
        )}
        {children}
      </div>
    );
  }
);
Badge.displayName = 'Badge';
