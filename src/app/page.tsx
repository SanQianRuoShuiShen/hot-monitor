'use client';

import { useState, useMemo } from 'react';
import useSWR from 'swr';
import { motion } from 'framer-motion';
import { HeatConstellation } from '@/components/HeatConstellation';
import { AIInsights } from '@/components/AIInsights';
import { TrendTimeline } from '@/components/TrendTimeline';
import { PlatformFilter } from '@/components/PlatformFilter';
import { TopicDetail } from '@/components/TopicDetail';
import { StatsView } from '@/components/StatsView';
import { PLATFORM_LIST } from '@/lib/crawlers';
import type { HotResponse, HotTopic } from '@/types';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

type ViewMode = 'constellation' | 'stats';

export default function HomePage() {
  const { data, error, isLoading, mutate } = useSWR<{ data: HotResponse[]; updateTime: string }>(
    '/api/hot',
    fetcher,
    { refreshInterval: 5 * 60 * 1000, revalidateOnFocus: true }
  );

  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<HotTopic | null>(null);
  const [selectedTopicPlatform, setSelectedTopicPlatform] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('constellation');

  const filteredResponses = useMemo(() => {
    if (!data?.data) return [];
    if (selectedPlatforms.length === 0) return data.data;
    return data.data.filter((r) => selectedPlatforms.includes(r.platform));
  }, [data, selectedPlatforms]);

  const totalTopics = useMemo(
    () => filteredResponses.reduce((sum, r) => sum + r.data.length, 0),
    [filteredResponses]
  );

  const platformsWithData = useMemo(
    () => data?.data?.filter((r) => r.data.length > 0).map((r) => r.platform) || PLATFORM_LIST,
    [data]
  );

  const handleSelectTopic = (topic: HotTopic) => {
    const resp = data?.data?.find((r) => r.data.some((t) => t.id === topic.id));
    setSelectedTopicPlatform(resp?.platform || '');
    setSelectedTopic(topic);
  };

  const errorCount = data?.data?.filter((r) => r.error).length || 0;

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <header className="flex items-center justify-between px-6 py-3 border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-neon-cyan glow-cyan"
            />
            <h1 className="text-lg font-bold text-gradient">Hot Monitor</h1>
          </div>
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/5 border border-white/10" role="group" aria-label="视图切换">
            <button
              onClick={() => setViewMode('constellation')}
              aria-pressed={viewMode === 'constellation'}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                viewMode === 'constellation'
                  ? 'bg-white/10 text-neon-cyan'
                  : 'text-white/50 hover:text-white/80'
              }`}
            >
              星座
            </button>
            <button
              onClick={() => setViewMode('stats')}
              aria-pressed={viewMode === 'stats'}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                viewMode === 'stats'
                  ? 'bg-white/10 text-neon-cyan'
                  : 'text-white/50 hover:text-white/80'
              }`}
            >
              统计
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-white/60">
            {isLoading ? '加载中…' : `${totalTopics} 条热点`}
            {errorCount > 0 && (
              <span className="text-red-400/80 ml-2">({errorCount} 个平台失败)</span>
            )}
          </span>
          {data?.updateTime && (
            <time className="text-xs text-white/40" dateTime={data.updateTime}>
              {new Date(data.updateTime).toLocaleTimeString('zh-CN')}
            </time>
          )}
          <button
            onClick={() => mutate()}
            className="text-xs text-white/60 hover:text-neon-cyan transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-wait"
            disabled={isLoading}
            aria-label={isLoading ? '正在刷新热点数据' : '刷新热点数据'}
          >
            {isLoading ? '刷新中…' : '刷新'}
          </button>
        </div>
      </header>

      <div className="px-6 py-2 border-b border-white/5">
        <PlatformFilter
          platforms={platformsWithData}
          selected={selectedPlatforms}
          onChange={setSelectedPlatforms}
        />
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 relative">
          {error && !data && (
            <div className="flex items-center justify-center h-full" role="alert">
              <div className="text-center">
                <p className="text-red-400 mb-2">加载失败</p>
                <p className="text-xs text-white/60">{error.message}</p>
                <button
                  onClick={() => mutate()}
                  className="mt-4 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white/80 hover:bg-white/10 cursor-pointer"
                >
                  重试
                </button>
              </div>
            </div>
          )}

          {isLoading && !data && (
            <div className="flex items-center justify-center h-full" role="status" aria-label="正在加载热点数据">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-12 h-12 rounded-full border-2 border-neon-cyan/20 border-t-neon-cyan"
              />
            </div>
          )}

          {data && viewMode === 'constellation' && (
            <HeatConstellation responses={filteredResponses} onSelectTopic={handleSelectTopic} />
          )}

          {data && viewMode === 'stats' && (
            <StatsView responses={filteredResponses} onSelectTopic={handleSelectTopic} />
          )}
        </div>

        {viewMode === 'constellation' && (
          <aside className="w-[380px] border-l border-white/5 p-4 flex flex-col gap-4">
            <div className="flex-1 min-h-0">
              <AIInsights responses={filteredResponses} />
            </div>
          </aside>
        )}
      </div>

      <footer className="px-6 py-2 border-t border-white/5">
        <TrendTimeline />
      </footer>

      <TopicDetail
        topic={selectedTopic}
        platform={selectedTopicPlatform}
        onClose={() => setSelectedTopic(null)}
      />
    </div>
  );
}
