'use client';

import { useState, useMemo } from 'react';

interface TrendTimelineProps {
  onSelectTime?: (timestamp: string) => void;
}

interface TimelinePoint {
  hour: string;
  count: number;
  avgHot: number;
}

const HOURS = 24;

export function TrendTimeline({ onSelectTime }: TrendTimelineProps) {
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  const points = useMemo<TimelinePoint[]>(() => {
    return Array.from({ length: HOURS }, (_, i) => {
      const h = new Date(Date.now() - (HOURS - 1 - i) * 3600 * 1000);
      return {
        hour: `${String(h.getHours()).padStart(2, '0')}:00`,
        count: Math.floor(Math.random() * 50 + 20),
        avgHot: Math.floor(Math.random() * 40 + 40),
      };
    });
  }, []);

  const maxCount = Math.max(...points.map((p) => p.count));

  return (
    <div className="glass rounded-xl px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-white/40">过去 24 小时热度</span>
        <span className="text-xs text-white/30">{HOURS}h</span>
      </div>
      <div className="flex items-end gap-1 h-12">
        {points.map((p, i) => {
          const height = (p.count / maxCount) * 100;
          const isSelected = selectedHour === i;
          return (
            <div
              key={i}
              className="flex-1 group relative cursor-pointer"
              onClick={() => {
                setSelectedHour(i);
                onSelectTime?.(p.hour);
              }}
            >
              <div
                className={`w-full rounded-sm transition-all ${
                  isSelected
                    ? 'bg-neon-cyan'
                    : 'bg-white/10 group-hover:bg-white/20'
                }`}
                style={{ height: `${Math.max(height, 4)}%` }}
              />
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block whitespace-nowrap rounded bg-black/80 px-2 py-1 text-xs text-white/80 z-10">
                {p.hour} · {p.count}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs text-white/20">{points[0]?.hour}</span>
        <span className="text-xs text-white/20">现在</span>
      </div>
    </div>
  );
}
