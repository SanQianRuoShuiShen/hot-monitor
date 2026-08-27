'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { HotTopic } from '@/types';
import { getPlatformColor, getPlatformLabel } from '@/lib/utils/colors';
import { formatHot } from '@/lib/utils/format';

interface TopicDetailProps {
  topic: HotTopic | null;
  platform: string;
  onClose: () => void;
}

export function TopicDetail({ topic, platform, onClose }: TopicDetailProps) {
  const color = getPlatformColor(platform);

  useEffect(() => {
    if (!topic) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [topic, onClose]);

  return (
    <AnimatePresence>
      {topic && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${getPlatformLabel(platform)}热点详情：${topic.title}`}
            className="fixed left-1/2 top-[20%] -translate-x-1/2 -translate-y-1/2 z-50 w-[90%] max-w-md"
          >
            <div
              className="glass rounded-2xl overflow-hidden border"
              style={{ borderColor: `${color}40` }}
            >
              <div
                className="h-1.5"
                style={{ background: `linear-gradient(90deg, ${color}, ${color}40)` }}
              />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2 py-0.5 rounded text-xs font-medium"
                      style={{ backgroundColor: `${color}25`, color }}
                    >
                      {getPlatformLabel(platform)}
                    </span>
                    {topic.category && (
                      <span className="text-xs text-white/60">{topic.category}</span>
                    )}
                  </div>
                  <button
                    onClick={onClose}
                    aria-label="关闭详情"
                    className="text-white/50 hover:text-white/90 transition-colors text-lg leading-none cursor-pointer w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10"
                  >
                    ×
                  </button>
                </div>

                <h3 className="text-lg font-semibold text-white mb-2 leading-snug">
                  {topic.title}
                </h3>

                {topic.desc && (
                  <p className="text-sm text-white/70 mb-4 leading-relaxed">{topic.desc}</p>
                )}

                <div className="flex items-center gap-4 mb-4">
                  <div>
                    <div className="text-xs text-white/50">热度</div>
                    <div className="text-lg font-bold" style={{ color }}>
                      {topic.hot}
                      {topic.rawHot && (
                        <span className="text-xs text-white/60 ml-1">
                          ({formatHot(topic.rawHot)})
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${topic.hot}%`, backgroundColor: color }}
                    />
                  </div>
                </div>

                {topic.pic && (
                  <div className="mb-4 rounded-lg overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={topic.pic}
                      alt={topic.title}
                      className="w-full h-32 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}

                <a
                  href={topic.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center rounded-lg py-2.5 text-sm font-medium transition-all cursor-pointer hover:opacity-90"
                  style={{
                    backgroundColor: `${color}20`,
                    color,
                    border: `1px solid ${color}40`,
                  }}
                >
                  查看原文 →
                </a>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
