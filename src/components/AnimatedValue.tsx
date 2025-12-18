'use client';

import { useEffect, useState } from 'react';

interface AnimatedValueProps {
  value: number;
  formatValue?: (val: number) => string;
  showTrend?: boolean;
  className?: string;
}

export default function AnimatedValue({ 
  value, 
  formatValue = (val) => val.toString(), 
  showTrend = true,
  className = '' 
}: AnimatedValueProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const [previousValue, setPreviousValue] = useState(value);
  const [trend, setTrend] = useState<'up' | 'down' | 'neutral'>('neutral');
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (value !== previousValue) {
      setIsAnimating(true);
      
      // Determine trend
      if (value > previousValue) {
        setTrend('up');
      } else if (value < previousValue) {
        setTrend('down');
      } else {
        setTrend('neutral');
      }

      // Animate value change
      const startValue = displayValue;
      const endValue = value;
      const duration = 800; // 800ms animation
      const steps = 30;
      const increment = (endValue - startValue) / steps;
      let currentStep = 0;

      const timer = setInterval(() => {
        currentStep++;
        if (currentStep >= steps) {
          setDisplayValue(endValue);
          setPreviousValue(endValue);
          clearInterval(timer);
          
          // Reset animation after a delay
          setTimeout(() => {
            setIsAnimating(false);
            setTrend('neutral');
          }, 1500);
        } else {
          setDisplayValue(startValue + (increment * currentStep));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [value, previousValue, displayValue]);

  return (
    <div className="relative inline-flex items-center gap-2">
      <span className={`transition-all duration-300 ${className} ${
        isAnimating 
          ? trend === 'up' 
            ? 'text-green-600' 
            : trend === 'down' 
            ? 'text-red-600' 
            : ''
          : ''
      }`}>
        {formatValue(displayValue)}
      </span>
      
      {/* Highlight effect on change */}
      {isAnimating && (
        <span className={`absolute -inset-2 -z-10 rounded-lg transition-opacity duration-500 ${
          trend === 'up' 
            ? 'bg-green-200/50 animate-ping' 
            : trend === 'down'
            ? 'bg-red-200/50 animate-ping'
            : ''
        }`}></span>
      )}
    </div>
  );
}
