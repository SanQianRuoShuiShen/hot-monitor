---
name: hot-monitor-trend
description: |
  分析热点话题的上升/下降趋势。当用户问"什么话题在涨"、"趋势分析"、"热点趋势"、"上升话题"时触发。调用 /api/ai/trend 接口，AI 会识别上升、新兴、衰退和跨平台传播的话题。

---

# Hot Monitor Trend

分析热点话题的变化趋势，识别上升、新兴、衰退和跨平台传播的话题。

## When to Use

Use this skill when the user:

- 问"什么话题在涨"、"趋势分析"
- 说"上升话题"、"新兴话题"
- 问"哪些热点在降温"
- 想了解话题的跨平台传播情况

## How to Use

### API Endpoint

```
POST http://localhost:3000/api/ai/trend
Content-Type: application/json

Body: { "platforms": ["weibo", "zhihu"] }  // optional
```

### Response Format

```json
{
  "trend": {
    "rising": [
      { "title": "话题", "platform": "微博", "change": 30 }
    ],
    "emerging": [
      { "title": "新话题", "platform": "知乎", "firstSeen": "刚刚出现" }
    ],
    "declining": [
      { "title": "话题", "platform": "微博", "change": -20 }
    ],
    "spreading": [
      { "title": "话题", "platforms": ["微博", "知乎", "B站"] }
    ]
  }
}
```

### Example Usage

```bash
curl -X POST http://localhost:3000/api/ai/trend \
  -H "Content-Type: application/json" \
  -d '{}'
```

## Notes

- `change` 是百分比变化值，正数表示上升，负数表示下降
- 需要 OpenRouter API Key
