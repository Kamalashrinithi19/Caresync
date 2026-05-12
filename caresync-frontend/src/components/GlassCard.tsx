import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

const GlassCard: React.FC<GlassCardProps> = ({ children, className, hoverable = true }) => {
  return (
    <div className={cn(
      "glass-card p-6",
      hoverable && "glass-card-hover",
      className
    )}>
      {children}
    </div>
  );
};

export default GlassCard;
