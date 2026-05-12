import React from 'react';

type AvatarStyle = 'adventurer' | 'personas' | 'lorelei-neutral' | 'lorelei' | 'micah' | 'bottts-neutral';

interface AvatarProps {
  name: string;
  age?: number;
  gender?: 'male' | 'female';
  role?: 'patient' | 'doctor' | 'admin';
  riskLevel?: 'CRITICAL' | 'MODERATE' | 'LOW';
  size?: number;
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ 
  name, 
  age, 
  gender, 
  role, 
  riskLevel, 
  size = 40,
  className = ''
}) => {
  let style: AvatarStyle = 'personas';

  if (role === 'admin') {
    style = 'bottts-neutral';
  } else if (role === 'doctor') {
    style = 'micah';
  } else if (role === 'patient') {
    if (gender === 'female') {
      style = 'lorelei';
    } else {
      if (age && age < 40) style = 'adventurer';
      else if (age && age > 60) style = 'lorelei-neutral';
      else style = 'personas';
    }
  }

  const riskColors = {
    CRITICAL: '#FF8C7A',
    MODERATE: '#FFB347',
    LOW: '#6BCB77',
  };

  const borderColor = riskLevel ? riskColors[riskLevel] : 'transparent';

  return (
    <div 
      className={`rounded-full flex items-center justify-center ${className}`}
      style={{ 
        width: size, 
        height: size, 
        border: riskLevel ? `2px solid ${borderColor}` : 'none',
        padding: riskLevel ? '2px' : '0'
      }}
    >
      <img
        src={`https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(name)}`}
        alt={name}
        className="w-full h-full rounded-full bg-sidebar"
      />
    </div>
  );
};

export default Avatar;
