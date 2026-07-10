import type { CrawlerAdapter, HotTopic } from './types';
import { createTopic, normalizeHot } from './types';
import { createHttpClient, fetchWithRetry } from './base';

const DOUYIN_API = 'https://www.iesdouyin.com/web/api/v2/hotsearch/billboard/word/';

export class DouyinCrawler implements CrawlerAdapter {
  meta = {
    name: 'douyin',
    title: '抖音',
    type: '热搜榜',
    color: '#25f4ee',
    link: 'https://www.douyin.com/hot',
  };

  private client = createHttpClient({
    Referer: 'https://www.douyin.com/',
  });

  async fetch(): Promise<HotTopic[]> {
    const res = await fetchWithRetry(() =>
      this.client.get(DOUYIN_API, {
        headers: {
          Cookie: process.env.DOUYIN_COOKIE || '',
        },
      })
    );

    const list = res.data?.word_list || res.data?.data?.word_list || [];
    const topics: HotTopic[] = list.map((item: any, index: number) => {
      const hot = item.hot_value || 0;
      return createTopic({
        id: `douyin-${item.sentence_id || index}`,
        title: item.word || '',
        desc: item.label || '',
        hot: normalizeHot(index, list.length, hot || undefined),
        rawHot: hot || undefined,
        url: `https://www.douyin.com/search/${encodeURIComponent(item.word || '')}`,
        category: item.label || '热搜',
      });
    });

    return topics.filter((t) => t.title);
  }
}
