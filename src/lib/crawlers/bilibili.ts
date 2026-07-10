import type { CrawlerAdapter, HotTopic } from './types';
import { createTopic, normalizeHot } from './types';
import { createHttpClient, fetchWithRetry } from './base';

const BILIBILI_API = 'https://app.bilibili.com/x/v2/search/trending/ranking?limit=50';

export class BilibiliCrawler implements CrawlerAdapter {
  meta = {
    name: 'bilibili',
    title: '哔哩哔哩',
    type: '热搜榜',
    color: '#fb7299',
    link: 'https://www.bilibili.com/v/popular/rank/all',
  };

  private client = createHttpClient({
    Referer: 'https://www.bilibili.com/',
  });

  async fetch(): Promise<HotTopic[]> {
    const res = await fetchWithRetry(() => this.client.get(BILIBILI_API));

    const list = res.data?.data?.list || [];
    const topics: HotTopic[] = list.map((item: any, index: number) => {
      const hot = item.score || item.pts || 0;
      return createTopic({
        id: `bilibili-${item.keyword || index}`,
        title: item.keyword || item.name || '',
        desc: item.description || '',
        hot: normalizeHot(index, list.length, hot || undefined),
        rawHot: hot || undefined,
        url: `https://search.bilibili.com/all?keyword=${encodeURIComponent(item.keyword || '')}`,
        pic: item.icon || undefined,
        category: '热搜',
      });
    });

    return topics.filter((t) => t.title);
  }
}
