---
name: hot-monitor-platform
description: |
  查询指定平台的热搜榜。当用户问"微博热搜"、"知乎热榜"、"B站热搜"、"抖音热搜"、"掘金热榜"、"HackerNews"时触发。调用 /api/hot 接口获取原始热点数据。

---

# Hot Monitor Platform

查询指定平台或所有平台的热搜榜数据。

## When to Use

Use this skill when the user:

- 问"微博热搜是什么"
- 说"知乎热榜"
- 问"B站热搜"、"抖音热搜"
- 说"掘金热榜"、"HackerNews top"
- 想看某个特定平台的热点列表
- 想获取所有平台的原始热点数据

## How to Use

### API Endpoint

```
GET http://localhost:3000/api/hot?platforms=weibo,zhihu
```

参数：
- `platforms` (可选)：逗号分隔的平台名，不传则返回所有平台
- `refresh` (可选)：设为 `true` 强制刷新缓存

### 支持的平台

| 平台名 | 显示名 |
|--------|--------|
| weibo | 微博 |
| zhihu | 知乎 |
| bilibili | 哔哩哔哩 |
| douyin | 抖音 |
| juejin | 掘金 |
| hackernews | HackerNews |

### Response Format

```json
{
  "data": [
    {
      "platform": "weibo",
      "meta": { "title": "微博", "color": "#ff6b35" },
      "data": [
        {
          "id": "weibo-123",
          "title": "热搜标题",
          "hot": 95,
          "url": "https://...",
          "category": "热搜"
        }
      ],
      "error": null
    }
  ],
  "updateTime": "2026-07-10T..."
}
```

### Example Usage

```bash
# 获取所有平台
curl http://localhost:3000/api/hot

# 只获取微博和知乎
curl http://localhost:3000/api/hot?platforms=weibo,zhihu

# 强制刷新
curl http://localhost:3000/api/hot?refresh=true
```

## Notes

- 单个平台抓取失败时，其他平台数据仍正常返回（error 字段会有错误信息）
- 热度值已归一化到 0-100 范围
- 每次请求会自动存入数据库做历史记录
