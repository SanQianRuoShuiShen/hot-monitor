---
name: hot-monitor-summary
description: |
  获取当前互联网热点话题的 AI 摘要。当用户问"今天有什么热点"、"热点速报"、"热搜摘要"、"发生了什么"时触发。调用 hot-monitor 的 /api/ai/summary 接口，AI 会分析多平台热点并生成结构化摘要。

---

# Hot Monitor Summary

获取多平台热点的 AI 摘要，包括核心话题、关键词和情感分析。

## When to Use

Use this skill when the user:

- 问"今天有什么热点"、"有什么新闻"
- 说"热点速报"、"今日热搜"
- 问"发生了什么"、"大家都在讨论什么"
- 想快速了解当前互联网热点概况

## How to Use

### API Endpoint

```
POST http://localhost:3000/api/ai/summary
Content-Type: application/json

Body: { "platforms": ["weibo", "zhihu"] }  // optional, defaults to all
```

### Response Format

```json
{
  "summary": {
    "date": "2026-07-10",
    "highlights": [
      {
        "title": "话题标题",
        "summary": "一句话概述",
        "platforms": ["微博", "知乎"],
        "heatLevel": "high"
      }
    ],
    "keywords": ["关键词1", "关键词2"],
    "overallSentiment": "neutral"
  },
  "updateTime": "2026-07-10T..."
}
```

### Example Usage

```bash
curl -X POST http://localhost:3000/api/ai/summary \
  -H "Content-Type: application/json" \
  -d '{}'
```

## Notes

- 需要 OpenRouter API Key 配置在 `.env.local` 中
- 如果 AI 不可用，会返回 503 状态码
- 热度等级：low / medium / high / explosive
- 情感倾向：positive / neutral / negative / mixed
