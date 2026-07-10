# Hot-Monitor 热点聚合监控 - 实施方案

## Context

用户需要从零构建一个**多平台热点聚合监控**项目（`e:\AI\hot-monitor`）。核心诉求：
1. 聚合微博、知乎、B站、抖音、掘金、HackerNews 等平台的热点话题
2. 利用 OpenRouter AI 识别热点趋势、生成摘要、分析情感
3. 前端必须**独特**，不做千篇一律的卡片网格
4. 先完成网页版确保可用，再开发 Agent Skills
5. Node.js + 爬虫方式获取数据

当前项目目录为空（仅有 `.agents` 和 `.trae` 文件夹），需要从零搭建。

---

## 技术栈

| 层级 | 技术 | 理由 |
|------|------|------|
| 前端框架 | Next.js 14 (App Router) + TypeScript | 全栈一体，SSR + API Routes |
| 样式动画 | Tailwind CSS + Framer Motion | 原子化 CSS + 声明式动画 |
| 数据获取 | SWR (客户端轮询) | 自动重新验证，适合热点刷新 |
| 数据库 | better-sqlite3 | 零配置，文件级，单机部署 |
| AI | OpenAI SDK (指向 OpenRouter) | OpenAI 兼容 API，换 baseURL 即可 |
| 爬虫 | Axios + Cheerio | HTTP + HTML 解析 |

**核心 npm 包**：`next@14 react@18 framer-motion swr better-sqlite3 openai axios cheerio zod pino clsx tailwind-merge`

---

## 独特 UI 概念：「热度星座」(Heat Constellation)

不做卡片网格，而是一个**会呼吸的热度生态系统**：

- **主视图**：暗色宇宙背景，热点话题化为发光「星辰」，大小=热度，颜色=平台
- **脉冲呼吸**：每颗星按热度脉冲，热度越高频率越快（Framer Motion）
- **雷达扫描**：旋转的青色扇形扫描线，突出「实时监控」感
- **平台扇区**：6 个平台各占 60° 扇区，按热度从中心向外螺旋排列
- **AI 洞察面板**：右侧面板，三 Tab 切换（摘要/趋势/对话），对话流式逐字输出
- **底部时间轴**：24h 热度变化迷你折线，可拖拽看历史

技术实现：**SVG + Framer Motion**（50-100 节点性能足够，事件绑定方便，glow 滤镜效果好）

---

## 实施阶段（7 阶段）

### 阶段一：项目初始化

**目标**：搭建可运行的 Next.js 骨架

**步骤**：
1. `npx create-next-app@14 . --typescript --tailwind --app --eslint --src-dir --import-alias "@/*"`
2. 安装依赖：`npm install framer-motion swr better-sqlite3 openai axios cheerio zod pino clsx tailwind-merge && npm install -D @types/better-sqlite3`
3. 配置 `tailwind.config.ts`：定义平台色（weibo=#ff6b35, zhihu=#0084ff, bilibili=#fb7299, douyin=#25f4ee, juejin=#1e80ff, hackernews=#ff6600）+ 霓虹色 + 自定义动画
4. 配置 `next.config.mjs`：`serverExternalPackages: ['better-sqlite3']`
5. 创建 `.env.example`：`OPENROUTER_API_KEY / OPENROUTER_MODEL / OPENROUTER_BASE_URL`

**验证**：`npm run dev` 启动成功，`localhost:3000` 可访问

---

### 阶段二：爬虫层（适配器模式）

**目标**：实现多平台热点抓取，统一输出格式

**核心接口** `src/lib/crawlers/types.ts`：

```typescript
export interface HotTopic {
  id: string; title: string; desc?: string;
  hot: number;  // 归一化 0-100
  rawHot?: number; url: string; mobileUrl?: string;
  pic?: string; category?: string; timestamp: string;
}
export interface PlatformMeta { name: string; title: string; type: string; color: string; link: string; }
export interface CrawlerAdapter { meta: PlatformMeta; fetch(noCache?: boolean): Promise<HotTopic[]>; }
export interface HotResponse { platform: string; meta: PlatformMeta; data: HotTopic[]; fromCache: boolean; updateTime: string; error?: string; }
```

**6 个平台爬虫**（每个一个文件，实现 `CrawlerAdapter`）：

| 平台 | 文件 | 数据源 | 备注 |
|------|------|--------|------|
| 微博 | `weibo.ts` | `weibo.com/ajax/side/hotSearch` | 官方 API |
| 知乎 | `zhihu.ts` | `api.zhihu.com/topstory/hot-lists/total` | 霐藏 Cookie |
| B站 | `bilibili.ts` | `api.bilibili.com/x/web-interface/search/square` | 官方 API |
| 抖音 | `douyin.ts` | `iesdouyin.com/web/api/v2/hotsearch/billboard/word` | 可能需 Cookie |
| 掘金 | `juejin.ts` | POST `api.juejin.cn/recommend_api/v1/article/recommend_all_feed` | POST 请求 |
| HackerNews | `hackernews.ts` | `hacker-news.firebaseio.com/v0/topstories.json` | 官方 API，需并发批量获取 |

**注册表** `src/lib/crawlers/index.ts`：
- `fetchAll(platforms?)` 用 `Promise.allSettled` 并发抓取，单平台失败不影响其他
- `normalizeHot(rank, total, rawHot?)` 归一化函数：有原始值用对数归一化，无值按排名线性衰减

**API 路由** `src/app/api/hot/route.ts`：
- `GET /api/hot?platforms=weibo,zhihu&refresh=true`
- 调用 `fetchAll()`，异步存库，返回 `{ data: HotResponse[], updateTime }`

**验证**：`curl localhost:3000/api/hot` 返回所有平台数据，单平台失败时其他正常

---

### 阶段三：数据库与历史数据

**目标**：持久化热点快照，支持趋势分析

**Schema** `src/lib/db/schema.ts`：

```sql
-- 热点快照表
CREATE TABLE hot_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL, topic_id TEXT NOT NULL,
  title TEXT NOT NULL, desc TEXT, hot INTEGER, raw_hot INTEGER,
  url TEXT, pic TEXT, category TEXT, fetched_at TEXT NOT NULL,
  UNIQUE(platform, topic_id, fetched_at)
);

-- AI 分析结果表
CREATE TABLE ai_analyses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,  -- 'summary' | 'trend' | 'sentiment'
  content TEXT NOT NULL, metadata TEXT,
  topics_snapshot TEXT, created_at TEXT NOT NULL
);

-- 话题跟踪表（跨时间热度变化）
CREATE TABLE topic_tracking (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL, topic_id TEXT NOT NULL, title TEXT NOT NULL,
  first_seen TEXT NOT NULL, last_seen TEXT NOT NULL,
  peak_hot INTEGER DEFAULT 0, appearances INTEGER DEFAULT 1,
  UNIQUE(platform, topic_id)
);
```

**数据访问层** `src/lib/db/repository.ts`：
- `saveSnapshot(platform, topics)` / `getSnapshotsByDate(date, platform?)`
- `getTopicTrend(platform, topicId, hours)` / `getEmergingTopics()`
- `saveAnalysis(type, content, metadata)` / `getLatestSummary()`

**定时抓取**：初期用前端 SWR 每 5 分钟轮询触发 `/api/hot?refresh=true`；进阶可加 `node-cron` 脚本

**验证**：调用 `/api/hot` 后数据库有记录，`/api/history?date=2026-07-10` 可查

---

### 阶段四：AI 集成（OpenRouter）

**目标**：实现每日摘要、趋势分析、对话式 AI

**OpenRouter 客户端** `src/lib/ai/openrouter.ts`：
```typescript
import OpenAI from 'openai';
const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
  defaultHeaders: { 'HTTP-Referer': 'http://localhost:3000', 'X-OpenRouter-Title': 'Hot-Monitor' },
});
// chat() 非流式 + chatStream() 流式（yield delta.content）
```

**Prompt 模板** `src/lib/ai/prompts.ts`：
- `SUMMARY_SYSTEM`：热点分析师角色，识别跨平台重复主题，输出 JSON（highlights/keywords/sentiment）
- `TREND_SYSTEM`：趋势分析，输出 rising/emerging/declining/spreading 四类
- `CHAT_SYSTEM`：「热哨」助手角色，解释背景、对比平台讨论、分析情感

**结构化输出** `src/lib/ai/schemas.ts`：用 `response_format: { type: 'json_schema' }` 约束输出

**3 个 API 路由**：
- `POST /api/ai/summary` → 获取热点 → 调 AI → 存库 → 返回结构化 JSON
- `POST /api/ai/trend` → 对比当前+上一时段 → 返回趋势分析
- `POST /api/ai/chat` → SSE 流式响应，`ReadableStream` + `text/event-stream`

**错误处理**：API Key 缺失返回 503；429 指数退避重试 1 次；超时返回缓存结果

**验证**：配置 Key 后 `/api/ai/summary` 返回 JSON；`/api/ai/chat` 返回 SSE 流

---

### 阶段五：「热度星座」前端可视化

**目标**：实现独特的呼吸感可视化界面

**布局**：左侧主可视化（SVG 星座）+ 右侧 AI 面板 + 底部时间轴

**布局算法**（`HeatConstellation.tsx`）：
- 画布中心 (600, 400)，6 平台各占 60° 扇区
- 平台内按热度螺旋排列：`r = baseRadius + (1 - hot/100) * spread`（热度高靠中心）
- 热度映射：`hotToRadius(hot) = 8 + hot/100 * 32`，`hotToPulseDuration(hot) = 5 - hot/100 * 3.5`

**5 个核心组件**：

| 组件 | 文件 | 功能 |
|------|------|------|
| HeatConstellation | `components/HeatConstellation.tsx` | SVG 容器，布局算法，渲染所有星星 |
| TopicStar | `components/TopicStar.tsx` | 单个话题节点：光晕层（脉冲动画）+ 核心圆点 + 标题 |
| RadarSweep | `components/RadarSweep.tsx` | 旋转扇形渐变扫描线，8s 一圈 |
| AIInsights | `components/AIInsights.tsx` | 右侧面板，三 Tab：摘要/趋势/对话（SSE 逐字接收） |
| TrendTimeline | `components/TrendTimeline.tsx` | 底部 24h 迷你折线，可拖拽选时间 |

**SVG 特效**：
- `radialGradient` 太空背景
- `feGaussianBlur + feMerge` glow 光晕滤镜
- Framer Motion `animate` 实现脉冲（r 和 opacity 循环变化）

**客户端数据流**（`page.tsx`）：
```typescript
const { data, mutate } = useSWR('/api/hot', fetcher, { refreshInterval: 300000 });
```

**验证**：星星展开动画、hover 放大显示标题、点击弹详情、雷达旋转、AI 对话流式显示

---

### 阶段六：测试与打磨

**测试方式**：
1. **爬虫测试**：`scripts/test-crawler.ts`，`npx tsx scripts/test-crawler.ts weibo` 验证每平台返回 >0 条
2. **AI 测试**：`curl -X POST /api/ai/summary` 验证 JSON schema；`curl -N /api/ai/chat` 验证 SSE
3. **数据库测试**：`/api/hot` 后检查 SQLite 文件增长，`/api/history` 可查
4. **前端测试**：50+ 星星流畅（>30fps）、断网优雅降级、长时运行无内存泄漏

**打磨清单**：加载骨架屏、错误状态 UI、空状态引导、键盘导航、性能优化

---

### 阶段七：Agent Skills

**前提**：Web 版本核心功能完整可用后再开始

**4 个 Skills**（放 `.agents/skills/` 目录）：

| Skill | 触发场景 | 调用 API |
|-------|---------|---------|
| `hot-monitor-summary` | "今天有什么热点"、"热点速报" | `/api/ai/summary` |
| `hot-monitor-trend` | "什么话题在涨"、"趋势分析" | `/api/ai/trend` |
| `hot-monitor-chat` | 深入了解某个热点 | `/api/ai/chat` |
| `hot-monitor-platform` | "微博热搜"、"知乎热榜" | `/api/hot?platforms=xxx` |

每个 Skill 文件遵循 `find-skills.md` 格式：frontmatter + 触发条件 + API 说明 + 示例

---

## 实施依赖关系

```
阶段一 (初始化)
  ├──> 阶段二 (爬虫) ──┐
  │                     v
  └──> 阶段三 (数据库) ──> 阶段四 (AI) ──> 阶段五 (前端) ──> 阶段六 (测试)
                                                                       │
                                                                       v
                                                                 阶段七 (Skills)
```

- 阶段二、三可并行
- 阶段四依赖阶段二（AI 需热点数据输入）
- 阶段五依赖二、四（展示数据 + AI 结果）
- 阶段七依赖六（Web 稳定后再做）

---

## 关键风险与对策

| 风险 | 对策 |
|------|------|
| 平台 API 变动 | 适配器模式隔离；失败返回 error 不影响其他 |
| OpenRouter 限流 | 指数退避重试；AI 结果缓存 1 小时 |
| better-sqlite3 构建问题 | `next.config.mjs` 配置 `serverExternalPackages` |
| SVG 性能（>100 星星） | 热度 <30 不显示光晕；超 100 降级为简单圆点 |
| 国内平台需 Cookie | `.env.local` 可选配置各平台 Cookie |

---

## 验证方式（端到端）

1. `npm run dev` 启动，访问 `localhost:3000`
2. 页面加载后星星展开，每颗星按热度脉冲
3. `curl localhost:3000/api/hot` 返回 6 平台数据
4. 配置 `.env.local` 的 `OPENROUTER_API_KEY` 后，AI 面板可生成摘要
5. AI 对话流式逐字显示
6. 点击星星弹出话题详情
7. 拖拽底部时间轴可查看历史热度
