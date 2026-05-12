import React from 'react';

type RiskLevel = 'CRITICAL' | 'MODERATE' | 'LOW';

interface BadgeProps {
  level: string | undefined | null;
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({ level, className = '' }) => {
  const configs = {
    CRITICAL: {
      bg: 'bg-[#FFF0EE]',
      text: 'text-[#CC3A2A]',
      dot: 'bg-coral pulse-dot',
    },
    MODERATE: {
      bg: 'bg-[#FFF8EE]',
      text: 'text-[#CC7A00]',
      dot: 'bg-amber',
    },
    LOW: {
      bg: 'bg-[#EEFBF0]',
      text: 'text-[#1A7A30]',
      dot: 'bg-green',
    },
  };

  const { bg, text, dot } = configs[level as RiskLevel] ?? configs['LOW'];

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-pill text-xs font-bold ${bg} ${text} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {level}
    </span>
  );
};

export default Badge;
