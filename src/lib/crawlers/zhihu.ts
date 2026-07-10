import type { CrawlerAdapter, HotTopic } from './types';
import { createTopic, normalizeHot } from './types';
import { createHttpClient, fetchWithRetry } from './base';

const ZHIHU_API = 'https://api.zhihu.com/topstory/hot-lists/total?limit=50';

export class ZhihuCrawler implements CrawlerAdapter {
  meta = {
    name: 'zhihu',
    title: '知乎',
    type: '热榜',
    color: '#0084ff',
    link: 'https://www.zhihu.com/hot',
  };

  private client = createHttpClient({
    Referer: 'https://www.zhihu.com/',
  });

  async fetch(): Promise<HotTopic[]> {
    const res = await fetchWithRetry(() =>
      this.client.get(ZHIHU_API, {
        headers: {
          Cookie: process.env.ZHIHU_COOKIE || '',
        },
      })
    );

    const list = res.data?.data || [];
    const topics: HotTopic[] = list.map((item: any, index: number) => {
      const target = item.target || {};
      const detailText = item.detail_text || '';
      const rawHot = parseHot(detailText);
      return createTopic({
        id: `zhihu-${target.id || index}`,
        title: target.title || '',
        desc: target.excerpt || '',
        hot: normalizeHot(index, list.length, rawHot),
        rawHot: rawHot || undefined,
        url: target.url ? `https://www.zhihu.com/question/${target.id}` : '',
        pic: target.thumbnail || undefined,
        category: item.detail_text ? '热榜' : '其他',
      });
    });

    return topics.filter((t) => t.title && t.url);
  }
}

function parseHot(text: string): number {
  const match = text.match(/(\d+(?:\.\d+)?)\s*万?/);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  return text.includes('万') ? num * 10000 : num;
}
