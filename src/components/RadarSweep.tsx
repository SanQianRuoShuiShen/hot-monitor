'use client';

import { motion } from 'framer-motion';

interface RadarSweepProps {
  cx: number;
  cy: number;
  radius: number;
}

export function RadarSweep({ cx, cy, radius }: RadarSweepProps) {
  const sweepAngle = 60;
  const startAngle = -sweepAngle / 2;
  const endAngle = sweepAngle / 2;

  const startX = cx + radius * Math.cos((startAngle * Math.PI) / 180);
  const startY = cy + radius * Math.sin((startAngle * Math.PI) / 180);
  const endX = cx + radius * Math.cos((endAngle * Math.PI) / 180);
  const endY = cy + radius * Math.sin((endAngle * Math.PI) / 180);

  const pathD = `M ${cx} ${cy} L ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY} Z`;

  return (
    <motion.g
      style={{ transformOrigin: `${cx}px ${cy}px` }}
      animate={{ rotate: 360 }}
      transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
    >
      <defs>
        <linearGradient id="radar-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#00ffff" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#00ffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={pathD} fill="url(#radar-gradient)" />
      <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#00ffff" strokeWidth={0.5} opacity={0.08} />
      <circle cx={cx} cy={cy} r={radius * 0.66} fill="none" stroke="#00ffff" strokeWidth={0.5} opacity={0.06} />
      <circle cx={cx} cy={cy} r={radius * 0.33} fill="none" stroke="#00ffff" strokeWidth={0.5} opacity={0.04} />
    </motion.g>
  );
}
