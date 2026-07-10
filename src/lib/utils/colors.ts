export const PLATFORM_COLORS: Record<string, string> = {
  weibo: '#ff6b35',
  zhihu: '#0084ff',
  bilibili: '#fb7299',
  douyin: '#25f4ee',
  juejin: '#1e80ff',
  hackernews: '#ff6600',
};

export const PLATFORM_LABELS: Record<string, string> = {
  weibo: '微博',
  zhihu: '知乎',
  bilibili: '哔哩哔哩',
  douyin: '抖音',
  juejin: '掘金',
  hackernews: 'HackerNews',
};

export function getPlatformColor(platform: string): string {
  return PLATFORM_COLORS[platform] || '#888888';
}

export function getPlatformLabel(platform: string): string {
  return PLATFORM_LABELS[platform] || platform;
}
