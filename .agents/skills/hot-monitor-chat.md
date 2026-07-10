---
name: hot-monitor-chat
description: |
  与 AI 助手"热哨"讨论热点话题。当用户想深入了解某个热点、分析事件背景、对比平台讨论角度时触发。调用 /api/ai/chat 接口，支持流式响应。

---

# Hot Monitor Chat

与 AI 助手"热哨"(HeatSentinel) 对话，深入分析热点话题。

## When to Use

Use this skill when the user:

- 想深入了解某个热点话题的背景
- 问"这个热点是怎么回事"
- 想对比不同平台对同一事件的讨论角度
- 问"大家怎么看这个话题"
- 想分析话题的情感倾向
- 想预测话题的发展趋势

## How to Use

### API Endpoint

```
POST http://localhost:3000/api/ai/chat
Content-Type: application/json

Body: {
  "message": "今天微博热搜第一是什么情况？",
  "context": { "topics": [...] }  // optional, auto-fetched if omitted
}
```

### Response Format

Server-Sent Events (SSE) 流式响应：

```
data: {"content":"今"}
data: {"content":"天"}
data: {"content":"的"}
data: [DONE]
```

### Example Usage

```bash
curl -N http://localhost:3000/api/ai/chat \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"message":"分析一下今天的科技热点"}'
```

## Notes

- 响应是 SSE 流式格式，需要逐行解析 `data:` 前缀
- 如果没有提供 context，会自动获取当前热点数据作为上下文
- 需要 OpenRouter API Key
- 助手角色是"资深新闻编辑"，回答简洁有洞察力
