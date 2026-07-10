import type { CrawlerAdapter, HotTopic } from './types';
import { createTopic, normalizeHot } from './types';
import { createHttpClient, fetchWithRetry } from './base';

const JUEJIN_API = 'https://api.juejin.cn/recommend_api/v1/article/recommend_all_feed';

export class JuejinCrawler implements CrawlerAdapter {
  meta = {
    name: 'juejin',
    title: '掘金',
    type: '热榜',
    color: '#1e80ff',
    link: 'https://juejin.cn/hot/articles',
  };

  private client = createHttpClient({
    Referer: 'https://juejin.cn/',
    'Content-Type': 'application/json',
  });

  async fetch(): Promise<HotTopic[]> {
    const res = await fetchWithRetry(() =>
      this.client.post(JUEJIN_API, {
        id_type: 2,
        client_type: 2608,
        sort_type: 3,
        cursor: '0',
        limit: 50,
      })
    );

    const list = res.data?.data || [];
    const topics: HotTopic[] = list
      .filter((item: any) => item.item_info?.article_info)
      .map((item: any, index: number) => {
        const info = item.item_info || {};
        const article = info.article_info || {};
        const hot = article.digg_count || 0;
        return createTopic({
          id: `juejin-${article.article_id || index}`,
          title: article.title || '',
          desc: article.brief_content || '',
          hot: normalizeHot(index, list.length, hot || undefined),
          rawHot: hot || undefined,
          url: `https://juejin.cn/post/${article.article_id}`,
          pic: article.cover_image || undefined,
          category: info.category?.category_name || '技术',
        });
      });

    return topics.filter((t) => t.title && t.url);
  }
}
