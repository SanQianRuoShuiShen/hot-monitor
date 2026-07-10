import type { HotTopic, PlatformMeta } from '@/types';

export type { HotTopic, PlatformMeta, CrawlerAdapter, HotResponse } from '@/types';

export function normalizeHot(rank: number, total: number, rawHot?: number): number {
  if (rawHot && rawHot > 0) {
    const normalized = 50 + 50 * (Math.log10(rawHot) / Math.log10(1000000));
    return Math.min(100, Math.max(0, Math.round(normalized)));
  }
  if (total <= 1) return 100;
  return Math.round(100 * (1 - rank / total));
}

export const COMMON_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
};

export function createTopic(partial: Partial<HotTopic> & { id: string; title: string; url: string }): HotTopic {
  return {
    hot: 50,
    timestamp: new Date().toISOString(),
    ...partial,
  };
}
