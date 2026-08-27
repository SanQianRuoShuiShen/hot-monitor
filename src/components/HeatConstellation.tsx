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
const BASE_RADIUS = 60;
const RING_GAP = 75;
const MAX_PER_PLATFORM = 8;

export function HeatConstellation({ responses, onSelectTopic }: HeatConstellationProps) {
  const { stars, sectorLines, platformLabels, sectorArcs } = useMemo(() => {
    const validPlatforms = responses.filter((r) => r.data.length > 0 && !r.error);
    const platformCount = validPlatforms.length || 1;
    const sectorAngle = (2 * Math.PI) / platformCount;

    const stars: (StarPosition & { showLabel: boolean })[] = [];
    const sectorLines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const platformLabels: Array<{ x: number; y: number; label: string; color: string; count: number }> = [];
    const sectorArcs: Array<{ path: string; color: string }> = [];

    validPlatforms.forEach((resp, pIndex) => {
      const startAngle = pIndex * sectorAngle - Math.PI / 2;
      const midAngle = startAngle + sectorAngle / 2;
      const endAngle = startAngle + sectorAngle;
      const color = resp.meta.color;

      // Sector boundary lines
      const lineX = CENTER_X + (BASE_RADIUS + RING_GAP * 3 + 40) * Math.cos(startAngle);
      const lineY = CENTER_Y + (BASE_RADIUS + RING_GAP * 3 + 40) * Math.sin(startAngle);
      sectorLines.push({ x1: CENTER_X, y1: CENTER_Y, x2: lineX, y2: lineY });

      // Sector arc background (subtle)
      const arcRadius = BASE_RADIUS + RING_GAP * 3 + 10;
      const x1 = CENTER_X + arcRadius * Math.cos(startAngle);
      const y1 = CENTER_Y + arcRadius * Math.sin(startAngle);
      const x2 = CENTER_X + arcRadius * Math.cos(endAngle);
      const y2 = CENTER_Y + arcRadius * Math.sin(endAngle);
      sectorArcs.push({
        path: `M ${CENTER_X + BASE_RADIUS * Math.cos(startAngle)} ${CENTER_Y + BASE_RADIUS * Math.sin(startAngle)} L ${x1} ${y1} A ${arcRadius} ${arcRadius} 0 0 1 ${x2} ${y2} L ${CENTER_X + BASE_RADIUS * Math.cos(endAngle)} ${CENTER_Y + BASE_RADIUS * Math.sin(endAngle)} Z`,
        color,
      });

      // Platform label
      const labelX = CENTER_X + (BASE_RADIUS + RING_GAP * 3 + 55) * Math.cos(midAngle);
      const labelY = CENTER_Y + (BASE_RADIUS + RING_GAP * 3 + 55) * Math.sin(midAngle);
      platformLabels.push({
        x: labelX,
        y: labelY,
        label: resp.meta.title,
        color,
        count: resp.data.length,
      });

      // Place stars in concentric rings within the sector
      const maxItems = Math.min(resp.data.length, MAX_PER_PLATFORM);
      const sortedTopics = resp.data.slice(0, maxItems);

      sortedTopics.forEach((topic, tIndex) => {
        const ring = Math.floor(tIndex / 3);
        const posInRing = tIndex % 3;
        const itemsInThisRing = Math.min(3, maxItems - ring * 3);
        const ringRadius = BASE_RADIUS + 30 + ring * RING_GAP;
        const ringSpread = sectorAngle * 0.55;
        const angleOffset = itemsInThisRing === 1
          ? 0
          : (posInRing - (itemsInThisRing - 1) / 2) * (ringSpread / (itemsInThisRing - 1));
        const angle = midAngle + angleOffset;

        stars.push({
          x: CENTER_X + ringRadius * Math.cos(angle),
          y: CENTER_Y + ringRadius * Math.sin(angle),
          topic,
          platform: resp.platform,
          showLabel: tIndex < 3,
        });
      });
    });

    return { stars, sectorLines, platformLabels, sectorArcs };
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

        {/* Sector backgrounds */}
        {sectorArcs.map((arc, i) => (
          <path
            key={`arc-${i}`}
            d={arc.path}
            fill={arc.color}
            opacity={0.03}
          />
        ))}

        <RadarSweep cx={CENTER_X} cy={CENTER_Y} radius={BASE_RADIUS + RING_GAP * 3 + 20} />

        {/* Sector boundary lines */}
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
            opacity={0.1}
          />
        ))}

        {/* Platform labels */}
        {platformLabels.map((label, i) => (
          <g key={`label-${i}`}>
            <text
              x={label.x}
              y={label.y}
              textAnchor="middle"
              style={{ fontSize: '14px', fontWeight: 700, fill: label.color, opacity: 0.9 }}
            >
              {label.label}
            </text>
            <text
              x={label.x}
              y={label.y + 14}
              textAnchor="middle"
              style={{ fontSize: '10px', fontWeight: 400, fill: label.color, opacity: 0.5 }}
            >
              {label.count} 条
            </text>
          </g>
        ))}

        {/* Center core */}
        <motion.circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={5}
          fill="#ffffff"
          opacity={0.7}
          animate={{ opacity: [0.5, 0.9, 0.5], r: [4, 6, 4] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden="true"
        />
        <circle cx={CENTER_X} cy={CENTER_Y} r={BASE_RADIUS} fill="none" stroke="#ffffff" strokeWidth={0.5} opacity={0.06} />

        {/* Stars */}
        {stars.map((star, i) => (
          <TopicStar
            key={`${star.platform}-${star.topic.id}`}
            topic={star.topic}
            platform={star.platform}
            x={star.x}
            y={star.y}
            index={i}
            showLabel={star.showLabel}
            onSelect={onSelectTopic}
          />
        ))}
      </svg>
    </div>
  );
}
