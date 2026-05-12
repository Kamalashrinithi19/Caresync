import React, { useRef, useEffect, useCallback } from 'react';

interface ClickSparkProps {
  sparkColor?: string;
  sparkSize?: number;
  sparkRadius?: number;
  sparkCount?: number;
  duration?: number;
  easing?: string;
  extraScale?: number;
  children: React.ReactNode;
}

const ClickSpark: React.FC<ClickSparkProps> = ({
  sparkColor = '#8B93FF',
  sparkSize = 10,
  sparkRadius = 15,
  sparkCount = 8,
  duration = 400,
  children
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparks = useRef<any[]>([]);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    sparks.current = sparks.current.filter((s) => s.life > 0);
    
    sparks.current.forEach((s) => {
      ctx.beginPath();
      ctx.strokeStyle = sparkColor;
      ctx.lineWidth = 2;
      const angle = s.angle;
      const distance = s.radius * (1 - s.life / duration);
      const x = s.x + Math.cos(angle) * distance;
      const y = s.y + Math.sin(angle) * distance;
      
      const xEnd = x + Math.cos(angle) * sparkSize * (s.life / duration);
      const yEnd = y + Math.sin(angle) * sparkSize * (s.life / duration);
      
      ctx.moveTo(x, y);
      ctx.lineTo(xEnd, yEnd);
      ctx.stroke();
      s.life -= 16;
    });
    
    if (sparks.current.length > 0) {
      requestAnimationFrame(() => draw(ctx));
    }
  }, [sparkColor, sparkSize, duration]);

  const handleClick = (e: React.MouseEvent) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    for (let i = 0; i < sparkCount; i++) {
      sparks.current.push({
        x, y,
        angle: (i / sparkCount) * Math.PI * 2,
        radius: sparkRadius + Math.random() * 20,
        life: duration
      });
    }
    
    draw(ctx);
  };

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div onClick={handleClick} className="relative w-full h-full overflow-hidden">
      <canvas 
        ref={canvasRef} 
        className="fixed inset-0 pointer-events-none z-[9999]"
      />
      {children}
    </div>
  );
};

export default ClickSpark;
