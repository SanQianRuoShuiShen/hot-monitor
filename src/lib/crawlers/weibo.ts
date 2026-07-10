import type { CrawlerAdapter, HotTopic } from './types';
import { createTopic, normalizeHot } from './types';
import { createHttpClient, fetchWithRetry } from './base';

const WEIBO_API = 'https://weibo.com/ajax/side/hotSearch';

export class WeiboCrawler implements CrawlerAdapter {
  meta = {
    name: 'weibo',
    title: '微博',
    type: '热搜榜',
    color: '#ff6b35',
    link: 'https://s.weibo.com/top/summary',
  };

  private client = createHttpClient({
    Referer: 'https://weibo.com/',
  });

  async fetch(): Promise<HotTopic[]> {
    const res = await fetchWithRetry(() =>
      this.client.get(WEIBO_API, {
        headers: {
          Cookie: process.env.WEIBO_COOKIE || '',
        },
      })
    );

    const realtime = res.data?.data?.realtime || [];
    const topics: HotTopic[] = realtime.map((item: any, index: number) => {
      const rawHot = item.num || 0;
      return createTopic({
        id: `weibo-${item.mid || index}`,
        title: item.word || '',
        desc: item.word_scheme || '',
        hot: normalizeHot(index, realtime.length, rawHot || undefined),
        rawHot: rawHot || undefined,
        url: `https://s.weibo.com/weibo?q=${encodeURIComponent(item.word || '')}`,
        pic: itempic(item),
        category: item.category || '热搜',
      });
    });

    return topics.filter((t) => t.title);
  }
}

function itempic(item: any): string | undefined {
  return item.pic || item.pic_large || undefined;
}
