'use client';

import { PLATFORM_COLORS } from '@/lib/utils/colors';

interface PlatformFilterProps {
  platforms: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

const PLATFORM_LABELS: Record<string, string> = {
  weibo: '微博',
  zhihu: '知乎',
  bilibili: '哔哩哔哩',
  douyin: '抖音',
  juejin: '掘金',
  hackernews: 'HN',
};

export function PlatformFilter({ platforms, selected, onChange }: PlatformFilterProps) {
  const allSelected = selected.length === 0 || selected.length === platforms.length;

  const toggle = (platform: string) => {
    if (selected.length === 0) {
      onChange(platforms.filter((p) => p !== platform));
    } else if (selected.includes(platform)) {
      const next = selected.filter((p) => p !== platform);
      onChange(next.length === 0 ? platforms : next);
    } else {
      onChange([...selected, platform]);
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="平台筛选">
      <button
        onClick={() => onChange([])}
        aria-pressed={allSelected}
        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
          allSelected
            ? 'bg-white/15 text-white border border-white/20'
            : 'bg-white/5 text-white/60 border border-transparent hover:bg-white/10'
        }`}
      >
        全部
      </button>
      {platforms.map((p) => {
        const isSelected = selected.length === 0 || selected.includes(p);
        const color = PLATFORM_COLORS[p] || '#888';
        const label = PLATFORM_LABELS[p] || p;
        return (
          <button
            key={p}
            onClick={() => toggle(p)}
            aria-pressed={isSelected}
            aria-label={`筛选${label}热点`}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border cursor-pointer ${
              isSelected
                ? 'text-white'
                : 'text-white/50 border-transparent bg-white/3 hover:bg-white/8'
            }`}
            style={
              isSelected
                ? { backgroundColor: `${color}25`, borderColor: `${color}60`, color }
                : {}
            }
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
