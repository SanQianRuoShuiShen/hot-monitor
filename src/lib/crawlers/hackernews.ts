import type { CrawlerAdapter, HotTopic } from './types';
import { createTopic, normalizeHot } from './types';
import { createHttpClient, fetchWithRetry, sleep } from './base';

const HN_TOPSTORIES = 'https://hacker-news.firebaseio.com/v0/topstories.json';
const HN_ITEM = (id: number) => `https://hacker-news.firebaseio.com/v0/item/${id}.json`;

export class HackerNewsCrawler implements CrawlerAdapter {
  meta = {
    name: 'hackernews',
    title: 'HackerNews',
    type: 'Top Stories',
    color: '#ff6600',
    link: 'https://news.ycombinator.com/',
  };

  private client = createHttpClient();

  async fetch(): Promise<HotTopic[]> {
    const res = await fetchWithRetry(() => this.client.get(HN_TOPSTORIES));
    const ids: number[] = res.data || [];
    const topIds = ids.slice(0, 30);

    const items: any[] = [];
    const batchSize = 5;
    for (let i = 0; i < topIds.length; i += batchSize) {
      const batch = topIds.slice(i, i + batchSize);
      const results = await Promise.all(
        batch.map((id) =>
          fetchWithRetry(() => this.client.get(HN_ITEM(id)), 1, 500).catch(() => null)
        )
      );
      items.push(...results.filter((r): r is NonNullable<typeof r> => r !== null && r.data).map((r) => r.data));
      if (i + batchSize < topIds.length) await sleep(200);
    }

    const topics: HotTopic[] = items.map((item, index) => {
      const score = item.score || 0;
      return createTopic({
        id: `hn-${item.id}`,
        title: item.title || '',
        desc: item.url ? '' : item.text?.slice(0, 200) || '',
        hot: normalizeHot(index, items.length, score || undefined),
        rawHot: score || undefined,
        url: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
        category: 'Tech',
      });
    });

    return topics.filter((t) => t.title);
  }
}
