import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const Card: React.FC<CardProps> = ({ children, className = '', delay = 0 }) => {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, delay }}
      whileHover={{ scale: 1.01 }}
      className={`bg-card border border-border-ui rounded-lg p-6 shadow-sm hover:shadow-md transition-all duration-200 ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default Card;
