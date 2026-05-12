import React from 'react';
import { motion } from 'framer-motion';

interface RiskGaugeProps {
  score: number; // 0 to 1
}

const RiskGauge: React.FC<RiskGaugeProps> = ({ score }) => {
  // Convert 0-1 score to -90 to 90 degrees rotation
  const rotation = (score * 180) - 90;

  return (
    <div className="relative w-full max-w-[300px] aspect-[2/1] mx-auto overflow-hidden flex items-end justify-center">
      {/* Gauge Semicircle */}
      <svg viewBox="0 0 100 50" className="w-full h-full">
        <path
          d="M 5 50 A 45 45 0 0 1 95 50"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Active Gradient Path */}
        <motion.path
          d="M 5 50 A 45 45 0 0 1 95 50"
          fill="none"
          stroke="url(#gauge-gradient)"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: score }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="gauge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B93FF" />
            <stop offset="50%" stopColor="#E0C3FC" />
            <stop offset="100%" stopColor="#FF6B6B" />
          </linearGradient>
        </defs>
      </svg>

      {/* Needle */}
      <motion.div
        className="absolute bottom-0 w-1 h-[80%] bg-slate-800 rounded-full"
        style={{ originY: "100%" }}
        initial={{ rotate: -90 }}
        animate={{ rotate: rotation }}
        transition={{ type: "spring", stiffness: 60, damping: 12 }}
      />
      
      {/* Pivot Point */}
      <div className="absolute bottom-[-10px] w-5 h-5 bg-slate-800 rounded-full border-4 border-white shadow-lg" />
      
      <div className="absolute bottom-4 text-2xl font-bold text-slate-700">
        {(score * 100).toFixed(1)}%
      </div>
    </div>
  );
};

export default RiskGauge;
