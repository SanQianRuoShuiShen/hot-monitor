export interface HotTopic {
  id: string;
  title: string;
  desc?: string;
  hot: number;
  rawHot?: number;
  url: string;
  mobileUrl?: string;
  pic?: string;
  category?: string;
  timestamp: string;
}

export interface PlatformMeta {
  name: string;
  title: string;
  type: string;
  color: string;
  link: string;
}

export interface CrawlerAdapter {
  meta: PlatformMeta;
  fetch(noCache?: boolean): Promise<HotTopic[]>;
}

export interface HotResponse {
  platform: string;
  meta: PlatformMeta;
  data: HotTopic[];
  fromCache: boolean;
  updateTime: string;
  error?: string;
}

export interface DailySummary {
  date: string;
  highlights: Array<{
    title: string;
    summary: string;
    platforms: string[];
    heatLevel: 'low' | 'medium' | 'high' | 'explosive';
  }>;
  keywords: string[];
  overallSentiment: 'positive' | 'neutral' | 'negative' | 'mixed';
}

export interface TrendAnalysis {
  rising: Array<{ title: string; platform: string; change: number }>;
  emerging: Array<{ title: string; platform: string; firstSeen: string }>;
  declining: Array<{ title: string; platform: string; change: number }>;
  spreading: Array<{ title: string; platforms: string[] }>;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface StarPosition {
  x: number;
  y: number;
  topic: HotTopic;
  platform: string;
}
