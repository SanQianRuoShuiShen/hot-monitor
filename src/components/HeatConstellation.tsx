'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { HotResponse, StarPosition } from '@/types';
import { TopicStar } from './TopicStar';
import { RadarSweep } from './RadarSweep';
import { getPlatformColor } from '@/lib/utils/colors';

interface HeatConstellationProps {
  responses: HotResponse[];
  onSelectTopic: (topic: StarPosition['topic']) => void;
}

const VIEW_WIDTH = 1200;
const VIEW_HEIGHT = 800;
const CENTER_X = VIEW_WIDTH / 2;
const CENTER_Y = VIEW_HEIGHT / 2;
const BASE_RADIUS = 80;
const SPREAD = 280;

export function HeatConstellation({ responses, onSelectTopic }: HeatConstellationProps) {
  const { stars, sectorLines, platformLabels } = useMemo(() => {
    const validPlatforms = responses.filter((r) => r.data.length > 0 && !r.error);
    const platformCount = validPlatforms.length || 1;
    const sectorAngle = (2 * Math.PI) / platformCount;

    const stars: StarPosition[] = [];
    const sectorLines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const platformLabels: Array<{ x: number; y: number; label: string; color: string }> = [];

    validPlatforms.forEach((resp, pIndex) => {
      const startAngle = pIndex * sectorAngle - Math.PI / 2;
      const midAngle = startAngle + sectorAngle / 2;

      const lineX = CENTER_X + (BASE_RADIUS + SPREAD + 40) * Math.cos(startAngle);
      const lineY = CENTER_Y + (BASE_RADIUS + SPREAD + 40) * Math.sin(startAngle);
      sectorLines.push({ x1: CENTER_X, y1: CENTER_Y, x2: lineX, y2: lineY });

      const labelX = CENTER_X + (BASE_RADIUS + SPREAD + 60) * Math.cos(midAngle);
      const labelY = CENTER_Y + (BASE_RADIUS + SPREAD + 60) * Math.sin(midAngle);
      platformLabels.push({
        x: labelX,
        y: labelY,
        label: resp.meta.title,
        color: resp.meta.color,
      });

      const maxItems = Math.min(resp.data.length, 15);
      resp.data.slice(0, maxItems).forEach((topic, tIndex) => {
        const r = BASE_RADIUS + (1 - topic.hot / 100) * SPREAD + tIndex * 3;
        const angleOffset = (tIndex / maxItems - 0.5) * sectorAngle * 0.8;
        const angle = midAngle + angleOffset;

        stars.push({
          x: CENTER_X + r * Math.cos(angle),
          y: CENTER_Y + r * Math.sin(angle),
          topic,
          platform: resp.platform,
        });
      });
    });

    return { stars, sectorLines, platformLabels };
  }, [responses]);

  return (
    <div className="relative w-full h-full">
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="space-bg" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#0a0a1a" />
            <stop offset="60%" stopColor="#050510" />
            <stop offset="100%" stopColor="#000005" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="url(#space-bg)" />

        <RadarSweep cx={CENTER_X} cy={CENTER_Y} radius={BASE_RADIUS + SPREAD + 20} />

        {sectorLines.map((line, i) => (
          <line
            key={`sector-${i}`}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke="#ffffff"
            strokeWidth={0.5}
            strokeDasharray="4 6"
            opacity={0.08}
          />
        ))}

        {platformLabels.map((label, i) => (
          <text
            key={`label-${i}`}
            x={label.x}
            y={label.y}
            textAnchor="middle"
            style={{ fontSize: '13px', fontWeight: 600, fill: label.color, opacity: 0.7 }}
          >
            {label.label}
          </text>
        ))}

        <motion.circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={4}
          fill="#ffffff"
          opacity={0.6}
          animate={{ opacity: [0.4, 0.8, 0.4], r: [3, 5, 3] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />

        {stars.map((star, i) => (
          <TopicStar
            key={`${star.platform}-${star.topic.id}`}
            topic={star.topic}
            platform={star.platform}
            x={star.x}
            y={star.y}
            index={i}
            onSelect={onSelectTopic}
          />
        ))}
      </svg>
    </div>
  );
}
