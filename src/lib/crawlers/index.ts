import type { CrawlerAdapter, HotResponse } from './types';
import { WeiboCrawler } from './weibo';
import { ZhihuCrawler } from './zhihu';
import { BilibiliCrawler } from './bilibili';
import { DouyinCrawler } from './douyin';
import { JuejinCrawler } from './juejin';
import { HackerNewsCrawler } from './hackernews';

const crawlers: Record<string, CrawlerAdapter> = {
  weibo: new WeiboCrawler(),
  zhihu: new ZhihuCrawler(),
  bilibili: new BilibiliCrawler(),
  douyin: new DouyinCrawler(),
  juejin: new JuejinCrawler(),
  hackernews: new HackerNewsCrawler(),
};

export const PLATFORM_LIST = Object.keys(crawlers);

export function getCrawler(name: string): CrawlerAdapter | undefined {
  return crawlers[name];
}

export async function fetchAll(platforms?: string[]): Promise<HotResponse[]> {
  const targets = platforms && platforms.length > 0
    ? Object.entries(crawlers).filter(([key]) => platforms.includes(key))
    : Object.entries(crawlers);

  const results = await Promise.allSettled(
    targets.map(async ([key, crawler]) => {
      try {
        const data = await crawler.fetch();
        return {
          platform: key,
          meta: crawler.meta,
          data,
          fromCache: false,
          updateTime: new Date().toISOString(),
        } as HotResponse;
      } catch (error) {
        return {
          platform: key,
          meta: crawler.meta,
          data: [],
          fromCache: false,
          updateTime: new Date().toISOString(),
          error: error instanceof Error ? error.message : String(error),
        } as HotResponse;
      }
    })
  );

  return results.map((r, i) => {
    if (r.status === 'fulfilled') return r.value;
    const [key, crawler] = targets[i];
    return {
      platform: key,
      meta: crawler.meta,
      data: [],
      fromCache: false,
      updateTime: new Date().toISOString(),
      error: r.reason instanceof Error ? r.reason.message : String(r.reason),
    } as HotResponse;
  });
}

export { crawlers };
