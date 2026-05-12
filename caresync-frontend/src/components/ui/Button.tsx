import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: LucideIcon;
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  icon: Icon, 
  isLoading, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "flex items-center justify-center gap-2 font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-primary text-white rounded-pill px-6 py-2.5",
    secondary: "bg-primary-light text-primary rounded-pill px-6 py-2.5",
    danger: "bg-[#FFF0EE] text-[#CC3A2A] rounded-pill px-6 py-2.5",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${className} hover:scale-[1.03] active:scale-[0.97]`}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          {Icon && <Icon size={18} strokeWidth={1.75} />}
          {children}
        </>
      )}
    </button>
  );
};

export default Button;
