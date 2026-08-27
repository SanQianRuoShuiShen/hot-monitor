'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import type { HotTopic } from '@/types';
import { getPlatformColor } from '@/lib/utils/colors';
import { truncate } from '@/lib/utils/format';

interface TopicStarProps {
  topic: HotTopic;
  platform: string;
  x: number;
  y: number;
  index: number;
  showLabel?: boolean;
  onSelect: (topic: HotTopic) => void;
}

function hotToRadius(hot: number): number {
  return 5 + (hot / 100) * 16;
}

function hotToPulseDuration(hot: number): number {
  return 5 - (hot / 100) * 3.5;
}

function hotToGlowOpacity(hot: number): number {
  return 0.12 + (hot / 100) * 0.28;
}

export function TopicStar({ topic, platform, x, y, index, showLabel = false, onSelect }: TopicStarProps) {
  const [isHovered, setIsHovered] = useState(false);
  const color = getPlatformColor(platform);
  const radius = hotToRadius(topic.hot);
  const pulseDuration = hotToPulseDuration(topic.hot);
  const glowOpacity = hotToGlowOpacity(topic.hot);
  const displayLabel = showLabel || isHovered;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(topic);
    }
  };

  return (
    <motion.g
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: index * 0.015, type: 'spring', stiffness: 100, damping: 15 }}
      style={{ cursor: 'pointer' }}
      role="button"
      tabIndex={0}
      aria-label={`${platform}热点：${topic.title}，热度${topic.hot}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onSelect(topic)}
      onKeyDown={handleKeyDown}
    >
      {topic.hot >= 30 && (
        <motion.circle
          cx={x}
          cy={y}
          r={radius}
          fill={color}
          opacity={glowOpacity}
          animate={{
            r: [radius, radius * 1.4, radius],
            opacity: [glowOpacity, glowOpacity * 1.8, glowOpacity],
          }}
          transition={{
            duration: pulseDuration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      <motion.circle
        cx={x}
        cy={y}
        r={radius * 0.4}
        fill={color}
        whileHover={{ scale: 1.6 }}
        transition={{ type: 'spring', stiffness: 300 }}
      />

      <circle
        cx={x}
        cy={y}
        r={radius * 0.4 + 2}
        fill="none"
        stroke={color}
        strokeWidth={isHovered ? 2 : 1}
        opacity={isHovered ? 1 : 0.4}
      />

      {displayLabel && (
        <motion.text
          x={x}
          y={y - radius - 6}
          textAnchor="middle"
          className="pointer-events-none"
          style={{
            fontSize: '10px',
            fontWeight: 600,
            fill: '#ffffff',
            paintOrder: 'stroke',
            stroke: '#000005',
            strokeWidth: 3,
            strokeLinejoin: 'round',
          }}
          initial={{ opacity: 0, y: y - radius - 2 }}
          animate={{ opacity: 1, y: y - radius - 6 }}
        >
          {truncate(topic.title, 8)}
        </motion.text>
      )}

      {isHovered && topic.hot >= 50 && (
        <text
          x={x}
          y={y + radius + 14}
          textAnchor="middle"
          className="pointer-events-none"
          style={{ fontSize: '9px', fill: color, opacity: 0.8 }}
        >
          {topic.hot}
        </text>
      )}
    </motion.g>
  );
}
