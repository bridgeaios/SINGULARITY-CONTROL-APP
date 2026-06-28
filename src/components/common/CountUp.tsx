import React, { useState, useEffect } from 'react';
import { animate } from 'motion/react';

interface CountUpProps {
  value: number;
  isCurrency?: boolean;
  isPercent?: boolean;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

export default function CountUp({ 
  value, 
  isCurrency = false, 
  isPercent = false, 
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 2
}: CountUpProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(displayValue, value, {
      duration,
      onUpdate: (latest) => setDisplayValue(latest),
      ease: "easeOut"
    });
    return () => controls.stop();
  }, [value, duration]);

  const formattedValue = displayValue.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

  return (
    <span>
      {prefix}
      {isCurrency && "$"}
      {formattedValue}
      {isPercent && "%"}
      {suffix}
    </span>
  );
}
